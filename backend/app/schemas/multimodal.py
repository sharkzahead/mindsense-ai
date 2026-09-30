from pydantic import BaseModel, Field


class MultimodalRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=5000,
    )


class MultimodalResponse(BaseModel):
    response: str
    sentiment: str
    sentiment_confidence: float | None
    facial_emotion: str | None
    facial_confidence: float | None