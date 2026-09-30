from pydantic import BaseModel, Field


class EmergencyContactCreate(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
    )

    phone: str = Field(
        ...,
        min_length=5,
        max_length=30,
    )

    relationship: str | None = Field(
        default=None,
        max_length=50,
    )


class EmergencyContactUpdate(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        max_length=100,
    )

    phone: str = Field(
        ...,
        min_length=5,
        max_length=30,
    )

    relationship: str | None = Field(
        default=None,
        max_length=50,
    )


class EmergencyContactResponse(BaseModel):
    id: int
    name: str
    phone: str
    relationship: str | None

    class Config:
        from_attributes = True