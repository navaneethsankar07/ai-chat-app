from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.common import PaginatedResponse
from app.schemas.conversation import (
    ConversationCreate,
    ConversationUpdate,
    ConversationResponse,
)
from app.schemas.message import MessageResponse
from app.services import conversation as service

router = APIRouter(prefix="/conversations", tags=["Conversations"])

DatabaseSession = Annotated[AsyncSession, Depends(get_db)]


async def require_conversation(conversation_id: UUID, db: AsyncSession):
    conversation = await service.get_conversation(db, conversation_id)

    if conversation is None:
        raise HTTPException(status_code=404, detail="Conversation not found")

    return conversation


@router.post(
    "", response_model=ConversationResponse, status_code=status.HTTP_201_CREATED
)
async def create_conversation(payload: ConversationCreate, db: DatabaseSession):
    return await service.create_conversation(db, payload.title)


@router.get("", response_model=PaginatedResponse[ConversationResponse])
async def list_conversations(
    db: DatabaseSession,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    return await service.list_conversations(db, limit, offset)


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def retrieve_conversation(conversation_id: UUID, db: DatabaseSession):
    return await require_conversation(conversation_id, db)


@router.patch("/{conversation_id}", response_model=ConversationResponse)
async def rename_conversation(
    conversation_id: UUID, payload: ConversationUpdate, db: DatabaseSession
):
    conversation = await require_conversation(conversation_id, db)

    return await service.rename_conversation(db, conversation, payload.title)


@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_conversation(conversation_id: UUID, db: DatabaseSession):
    conversation = await require_conversation(conversation_id, db)

    await service.delete_conversation(db, conversation)

    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get(
    "/{conversation_id}/messages", response_model=PaginatedResponse[MessageResponse]
)
async def get_message_history(
    conversation_id: UUID,
    db: DatabaseSession,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    await require_conversation(conversation_id, db)

    return await service.list_messages(db, conversation_id, limit, offset)
