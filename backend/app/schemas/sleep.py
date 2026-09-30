from pydantic import BaseModel, Field


class SleepCreate(BaseModel):
    sleep_hours: int = Field(..., ge=0, le=24)
    sleep_quality: str
    bedtime: str
    wakeup_time: str


class SleepResponse(BaseModel):
    id: int
    sleep_hours: int
    sleep_quality: str
    bedtime: str
    wakeup_time: str
    sleep_score: int
    recommendation: str

    class Config:
        from_attributes = True