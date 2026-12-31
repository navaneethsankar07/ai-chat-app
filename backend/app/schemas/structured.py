from pydantic import BaseModel, ConfigDict


class StructuredAnswer(BaseModel):
    answer: str
    summary: str
    follow_up_questions: list[str]

    model_config = ConfigDict(extra="forbid", strict=True)
