from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.services import chat as chat_service

router = APIRouter(prefix="/conversations", tags=["Chat"])

DatabaseSession = Annotated[AsyncSession, Depends(get_db)]


@router.post(
    "/{conversation_id}/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_201_CREATED,
)
async def generate_chat_response(
    conversation_id: UUID, payload: ChatRequest, db: DatabaseSession
):
    return await chat_service.chat(db, conversation_id, payload)
