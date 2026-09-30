from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.models.emergency_settings import EmergencySettings

from app.schemas.emergency_settings import (
    EmergencySettingsResponse,
    EmergencySettingsUpdate,
)


router = APIRouter(
    prefix="/emergency-settings",
    tags=["Emergency Settings"],
)


@router.get(
    "",
    response_model=EmergencySettingsResponse,
)
def get_emergency_settings(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_id = current_user["user_id"]

    settings = (
        db.query(EmergencySettings)
        .filter(
            EmergencySettings.user_id == user_id
        )
        .first()
    )

    if not settings:
        settings = EmergencySettings(
            user_id=user_id,
            emergency_alerts_enabled=False,
        )

        db.add(settings)
        db.commit()
        db.refresh(settings)

    return settings


@router.put(
    "",
    response_model=EmergencySettingsResponse,
)
def update_emergency_settings(
    data: EmergencySettingsUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_id = current_user["user_id"]

    settings = (
        db.query(EmergencySettings)
        .filter(
            EmergencySettings.user_id == user_id
        )
        .first()
    )

    if not settings:
        settings = EmergencySettings(
            user_id=user_id,
            emergency_alerts_enabled=(
                data.emergency_alerts_enabled
            ),
        )

        db.add(settings)

    else:
        settings.emergency_alerts_enabled = (
            data.emergency_alerts_enabled
        )

    db.commit()
    db.refresh(settings)

    return settings