from pydantic import BaseModel


class EmotionResponse(BaseModel):
    emotion: str
    confidence: float | None
    all_emotions: dict[str, float]