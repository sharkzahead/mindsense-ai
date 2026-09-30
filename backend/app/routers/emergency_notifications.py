from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.models.emergency_notification import (
    EmergencyNotification,
)

from app.schemas.emergency_notification import (
    EmergencyNotificationResponse,
)


router = APIRouter(
    prefix="/emergency-notifications",
    tags=["Emergency Notifications"],
)


@router.get(
    "",
    response_model=list[EmergencyNotificationResponse],
)
def get_emergency_notifications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_id = current_user["user_id"]

    notifications = (
        db.query(EmergencyNotification)
        .filter(
            EmergencyNotification.user_id == user_id
        )
        .order_by(
            EmergencyNotification.id.desc()
        )
        .all()
    )

    return notifications