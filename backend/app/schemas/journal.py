from datetime import datetime

from pydantic import BaseModel


class JournalCreate(BaseModel):
    content: str


class JournalResponse(BaseModel):
    id: int
    mood: str
    ai_summary: str
    created_at: datetime

    class Config:
        from_attributes = True