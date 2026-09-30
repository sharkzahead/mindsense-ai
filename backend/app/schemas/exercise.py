from pydantic import BaseModel, Field


class ExerciseCreate(BaseModel):
    exercise_minutes: int = Field(..., ge=0, le=300)
    exercise_type: str
    days_per_week: int = Field(..., ge=0, le=7)


class ExerciseResponse(BaseModel):
    id: int
    exercise_minutes: int
    exercise_type: str
    days_per_week: int
    fitness_score: int
    recommendation: str

    class Config:
        from_attributes = True