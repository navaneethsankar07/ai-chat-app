from datetime import datetime, timezone
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models import Conversation, Message
from app.schemas.chat import ChatRequest
from app.services.context import build_context
from app.services.llm import LLMResult, generate_response


async def load_history(db: AsyncSession, conversation_id: UUID):
    conversation = await db.get(Conversation, conversation_id)

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    result = await db.scalars(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.id.desc())
        .limit(200)
    )

    rows = list(result.all())

    last_message_id = rows[0].id if rows else None

    history = [
        {"role": message.role, "content": message.content} for message in reversed(rows)
    ]

    await db.rollback()

    return history, last_message_id


async def save_exchange(
    db: AsyncSession,
    conversation_id: UUID,
    last_message_id: int | None,
    payload: ChatRequest,
    result: LLMResult,
):
    conversation = await db.scalar(
        select(Conversation).where(Conversation.id == conversation_id).with_for_update()
    )

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    latest_id = await db.scalar(
        select(func.max(Message.id)).where(Message.conversation_id == conversation_id)
    )

    if latest_id != last_message_id:
        raise HTTPException(
            status_code=409,
            detail="Conversation changed during generation. Please retry.",
        )

    user_message = Message(
        conversation_id=conversation_id, role="user", content=payload.message
    )

    db.add(user_message)

    await db.flush()

    assistant_message = Message(
        conversation_id=conversation_id,
        role="assistant",
        content=result.content,
        model_name=result.model_name,
        prompt_tokens=result.prompt_tokens,
        completion_tokens=result.completion_tokens,
        total_tokens=result.total_tokens,
        structured_data=result.structured_data,
    )

    db.add(assistant_message)

    conversation.updated_at = datetime.now(timezone.utc)

    await db.commit()

    await db.refresh(user_message)
    await db.refresh(assistant_message)

    return {"user_message": user_message, "assistant_message": assistant_message}


async def chat(db: AsyncSession, conversation_id: UUID, payload: ChatRequest):
    history, last_message_id = await load_history(db, conversation_id)

    system_prompt = payload.system_prompt or settings.LLM_SYSTEM_PROMPT

    messages = build_context(
        history=history,
        user_message=payload.message,
        system_prompt=system_prompt,
        max_tokens=payload.max_tokens,
        structured=payload.structured,
    )

    result = await generate_response(messages, payload)

    return await save_exchange(db, conversation_id, last_message_id, payload, result)
