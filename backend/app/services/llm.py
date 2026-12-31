from dataclasses import dataclass

from fastapi import HTTPException
from openai import (
    APIConnectionError,
    APIError,
    APITimeoutError,
    AsyncOpenAI,
    AuthenticationError,
    RateLimitError,
)
from pydantic import ValidationError

from app.core.config import settings
from app.schemas.chat import ChatRequest
from app.schemas.structured import StructuredAnswer


@dataclass
class LLMResult:
    content: str
    model_name: str
    prompt_tokens: int | None
    completion_tokens: int | None
    total_tokens: int | None
    structured_data: dict | None


def create_client() -> AsyncOpenAI:
    api_key = settings.OPENROUTER_API_KEY.get_secret_value()

    if not api_key:
        raise HTTPException(status_code=503, detail="LLM API key is not configured")

    return AsyncOpenAI(
        api_key=api_key,
        base_url=settings.OPENROUTER_BASE_URL,
        timeout=60.0,
        max_retries=0,
    )


async def generate_response(
    messages: list[dict[str, str]], payload: ChatRequest
) -> LLMResult:
    options = {
        "model": settings.OPENROUTER_MODEL,
        "messages": messages,
        "temperature": payload.temperature,
        "top_p": payload.top_p,
        "max_tokens": payload.max_tokens,
        "extra_body": {"provider": {"require_parameters": True}},
    }

    if payload.structured:
        options["response_format"] = {
            "type": "json_schema",
            "json_schema": {
                "name": "structured_answer",
                "strict": True,
                "schema": StructuredAnswer.model_json_schema(),
            },
        }

    try:
        async with create_client() as client:
            response = await client.chat.completions.create(**options)

    except RateLimitError:
        raise HTTPException(
            status_code=429, detail="Free model rate limit reached. Try again later."
        )

    except AuthenticationError:
        raise HTTPException(
            status_code=503, detail="LLM provider authentication failed"
        )

    except APITimeoutError:
        raise HTTPException(status_code=504, detail="LLM provider timed out")

    except APIConnectionError:
        raise HTTPException(
            status_code=502, detail="Could not connect to the LLM provider"
        )

    except APIError:
        raise HTTPException(
            status_code=502, detail="LLM provider could not complete the request"
        )

    if not response.choices:
        raise HTTPException(status_code=502, detail="LLM returned no response")

    choice = response.choices[0]

    if choice.finish_reason != "stop":
        raise HTTPException(status_code=502, detail="LLM response was incomplete")

    content = choice.message.content

    if not content or not content.strip():
        raise HTTPException(status_code=502, detail="LLM returned empty content")

    structured_data = None

    if payload.structured:
        try:
            parsed = StructuredAnswer.model_validate_json(content)

        except ValidationError:
            raise HTTPException(
                status_code=502, detail="LLM returned an invalid structured response"
            )

        content = parsed.answer
        structured_data = parsed.model_dump()

    usage = response.usage

    return LLMResult(
        content=content,
        model_name=response.model,
        prompt_tokens=usage.prompt_tokens if usage else None,
        completion_tokens=usage.completion_tokens if usage else None,
        total_tokens=usage.total_tokens if usage else None,
        structured_data=structured_data,
    )
