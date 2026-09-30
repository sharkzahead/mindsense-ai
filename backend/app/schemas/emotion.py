from datetime import datetime

from pydantic import BaseModel


class EmotionResponse(BaseModel):
    emotion: str
    confidence: float | None
    all_emotions: dict[str, float]


class EmotionHistoryItem(BaseModel):
    id: int
    emotion: str
    confidence: float | None
    created_at: datetime

    class Config:
        from_attributes = True