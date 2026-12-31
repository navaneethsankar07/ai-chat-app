import json
from functools import lru_cache

import tiktoken
from fastapi import HTTPException

from app.core.config import settings
from app.schemas.structured import StructuredAnswer


@lru_cache
def get_tokenizer():
    return tiktoken.get_encoding("cl100k_base")


def count_tokens(text: str) -> int:
    return len(get_tokenizer().encode(text, disallowed_special=()))


def count_message_tokens(message: dict[str, str]) -> int:
    return count_tokens(message["role"]) + count_tokens(message["content"]) + 4


def build_context(
    history: list[dict[str, str]],
    user_message: str,
    system_prompt: str,
    max_tokens: int,
    structured: bool = False,
) -> list[dict[str, str]]:
    system = {"role": "system", "content": system_prompt}

    current = {"role": "user", "content": user_message}

    schema_tokens = 0

    if structured:
        schema_tokens = (
            count_tokens(json.dumps(StructuredAnswer.model_json_schema())) + 32
        )

    remaining = (
        settings.LLM_CONTEXT_BUDGET
        - max_tokens
        - 256
        - schema_tokens
        - count_message_tokens(system)
        - count_message_tokens(current)
        - 3
    )

    if remaining < 0:
        raise HTTPException(
            status_code=422,
            detail="Message and system prompt exceed the context budget",
        )

    selected = []

    for end in range(len(history), 1, -2):
        pair = history[end - 2 : end]

        if pair[0]["role"] != "user" or pair[1]["role"] != "assistant":
            break

        pair_tokens = sum(count_message_tokens(message) for message in pair)

        if pair_tokens > remaining:
            break

        selected[0:0] = pair
        remaining -= pair_tokens

    return [system, *selected, current]
