from pydantic import BaseModel, Field


class SocialCreate(BaseModel):
    social_interactions: int = Field(..., ge=0, le=100)
    satisfaction: int = Field(..., ge=1, le=10)
    loneliness_level: int = Field(..., ge=1, le=10)


class SocialResponse(BaseModel):
    id: int
    social_interactions: int
    satisfaction: int
    loneliness_level: int
    social_score: int
    recommendation: str

    class Config:
        from_attributes = True