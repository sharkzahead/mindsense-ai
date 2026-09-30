from datetime import datetime

from pydantic import BaseModel, Field


class TrackingStartRequest(BaseModel):
    notify_contacts: bool = False


class LocationUpdateRequest(BaseModel):
    latitude: float = Field(
        ...,
        ge=-90,
        le=90,
    )

    longitude: float = Field(
        ...,
        ge=-180,
        le=180,
    )


class TrackingStartResponse(BaseModel):
    token: str
    tracking_url: str
    expires_at: datetime


class TrackingLocationResponse(BaseModel):
    active: bool
    latitude: float | None
    longitude: float | None
    expires_at: datetime
    updated_at: datetime | None