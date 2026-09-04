from pydantic import BaseModel, Field


class GAD7Create(BaseModel):
    q1: int = Field(..., ge=0, le=3)
    q2: int = Field(..., ge=0, le=3)
    q3: int = Field(..., ge=0, le=3)
    q4: int = Field(..., ge=0, le=3)
    q5: int = Field(..., ge=0, le=3)
    q6: int = Field(..., ge=0, le=3)
    q7: int = Field(..., ge=0, le=3)


class GAD7Response(BaseModel):
    id: int
    total_score: int
    severity: str

    class Config:
        from_attributes = True