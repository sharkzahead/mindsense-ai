from pydantic import BaseModel


class EmergencySettingsResponse(BaseModel):
    emergency_alerts_enabled: bool


class EmergencySettingsUpdate(BaseModel):
    emergency_alerts_enabled: bool