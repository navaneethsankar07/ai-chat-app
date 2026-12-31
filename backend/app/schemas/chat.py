from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints

from app.schemas.message import MessageResponse


class ChatRequest(BaseModel):
    message: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=16000)
    ]

    system_prompt: (
        Annotated[
            str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)
        ]
        | None
    ) = None

    temperature: float = Field(default=0.7, ge=0, le=2)

    top_p: float = Field(default=1.0, gt=0, le=1)

    max_tokens: int = Field(default=1024, ge=64, le=2048)

    structured: bool = False


class ChatResponse(BaseModel):
    user_message: MessageResponse
    assistant_message: MessageResponse
