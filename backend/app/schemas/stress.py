from pydantic import BaseModel, Field


class StressCreate(BaseModel):
    stress_level: int = Field(..., ge=1, le=10)
    stress_source: str
    coping_strategy: str | None = None


class StressResponse(BaseModel):
    id: int
    stress_level: int
    stress_source: str
    coping_strategy: str | None = None
    stress_category: str
    recommendation: str

    class Config:
        from_attributes = True