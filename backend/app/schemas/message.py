from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.structured import StructuredAnswer


class MessageResponse(BaseModel):
    id: int
    conversation_id: UUID
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime

    model_name: str | None = None
    prompt_tokens: int | None = None
    completion_tokens: int | None = None
    total_tokens: int | None = None

    structured_data: StructuredAnswer | None = None

    model_config = ConfigDict(from_attributes=True)
