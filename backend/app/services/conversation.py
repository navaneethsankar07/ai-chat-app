from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Conversation, Message


async def create_conversation(db: AsyncSession, title: str):
    conversation = Conversation(title=title)

    db.add(conversation)

    await db.commit()
    await db.refresh(conversation)

    return conversation


async def list_conversations(db: AsyncSession, limit: int, offset: int):
    statement = (
        select(Conversation)
        .order_by(Conversation.updated_at.desc(), Conversation.id.desc())
        .limit(limit)
        .offset(offset)
    )

    result = await db.scalars(statement)

    total = await db.scalar(select(func.count()).select_from(Conversation))

    return {
        "items": list(result.all()),
        "total": total or 0,
        "limit": limit,
        "offset": offset,
    }


async def get_conversation(db: AsyncSession, conversation_id: UUID):
    return await db.get(Conversation, conversation_id)


async def rename_conversation(db: AsyncSession, conversation: Conversation, title: str):
    conversation.title = title

    await db.commit()
    await db.refresh(conversation)

    return conversation


async def delete_conversation(db: AsyncSession, conversation: Conversation):
    await db.delete(conversation)
    await db.commit()


async def list_messages(
    db: AsyncSession, conversation_id: UUID, limit: int, offset: int
):
    statement = (
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.id.desc())
        .limit(limit)
        .offset(offset)
    )

    result = await db.scalars(statement)

    total = await db.scalar(
        select(func.count())
        .select_from(Message)
        .where(Message.conversation_id == conversation_id)
    )

    return {
        "items": list(reversed(result.all())),
        "total": total or 0,
        "limit": limit,
        "offset": offset,
    }
