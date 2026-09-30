from datetime import datetime
from pydantic import BaseModel


class ChatHistoryResponse(BaseModel):
    id: int
    role: str
    message: str
    created_at: datetime

    class Config:
        from_attributes = True