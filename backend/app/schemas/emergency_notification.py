from datetime import datetime

from pydantic import BaseModel, ConfigDict


class EmergencyNotificationResponse(BaseModel):
    id: int
    contact_id: int
    notification_type: str
    status: str
    provider_sid: str | None = None
    error_message: str | None = None
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True,
    )