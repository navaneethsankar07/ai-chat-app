from datetime import datetime
from uuid import UUID
from sqlalchemy.dialects.postgresql import JSONB

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Message(Base):
    __tablename__ = "messages"

    __table_args__ = (
        CheckConstraint("role IN ('user', 'assistant')", name="ck_messages_role"),
        Index("ix_messages_conversation_id_id", "conversation_id", "id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    conversation_id: Mapped[UUID] = mapped_column(
        Uuid, ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False
    )

    role: Mapped[str] = mapped_column(String(20), nullable=False)

    content: Mapped[str] = mapped_column(Text, nullable=False)

    model_name: Mapped[str | None] = mapped_column(String(255), nullable=True)

    prompt_tokens: Mapped[int | None] = mapped_column(Integer, nullable=True)

    completion_tokens: Mapped[int | None] = mapped_column(Integer, nullable=True)

    total_tokens: Mapped[int | None] = mapped_column(Integer, nullable=True)

    structured_data: Mapped[dict | None] = mapped_column(
        JSONB(none_as_null=True), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
