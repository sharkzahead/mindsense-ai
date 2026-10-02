from datetime import datetime, timedelta, timezone
import secrets

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.config.settings import settings

from app.models.emergency_tracking import EmergencyTrackingSession

from app.services.emergency_notification_service import (
    notify_emergency_contacts,
)


# ============================================================
# ROUTER
# ============================================================

router = APIRouter(
    prefix="/emergency-location",
    tags=["Emergency Location"],
)


# ============================================================
# CONFIGURATION
# ============================================================

TRACKING_MINUTES = 15

FRONTEND_BASE_URL = getattr(
    settings,
    "FRONTEND_BASE_URL",
    "http://localhost:5173",
).rstrip("/")


# ============================================================
# REQUEST SCHEMAS
# ============================================================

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


# ============================================================
# RESPONSE SCHEMAS
# ============================================================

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


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def get_user_id(current_user) -> int:
    if current_user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid authenticated user.",
        )

    try:
        return int(current_user.id)

    except (TypeError, ValueError, AttributeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid user ID.",
        )


def make_tracking_url(token: str) -> str:
    """
    Build the temporary public tracking URL.
    """

    return f"{FRONTEND_BASE_URL}/emergency/{token}"


def is_tracking_expired(
    tracking_session: EmergencyTrackingSession,
) -> bool:
    """
    Check whether a tracking session has expired.
    """

    now = datetime.now(timezone.utc)

    expires_at = tracking_session.expires_at

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(
            tzinfo=timezone.utc
        )

    return expires_at <= now


# ============================================================
# START TRACKING
# ============================================================

@router.post(
    "/start",
    response_model=TrackingStartResponse,
)
def start_tracking(
    request: TrackingStartRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    Start a new emergency location tracking session.

    Any previous active session for the user is stopped.

    If notification is requested and both the global and
    user-level emergency settings are enabled, emergency
    contacts are notified.
    """

    user_id = get_user_id(current_user)

    print(
        "START TRACKING REQUEST:",
        {
            "user_id": user_id,
            "notify_contacts": request.notify_contacts,
        },
    )

    # ========================================================
    # DEACTIVATE OLD SESSIONS
    # ========================================================

    old_sessions = (
        db.query(EmergencyTrackingSession)
        .filter(
            EmergencyTrackingSession.user_id == user_id,
            EmergencyTrackingSession.active.is_(True),
        )
        .all()
    )

    for old_session in old_sessions:
        old_session.active = False

    if old_sessions:
        print(
            "Deactivated old tracking sessions:",
            len(old_sessions),
        )

    # ========================================================
    # CREATE NEW TRACKING SESSION
    # ========================================================

    token = secrets.token_urlsafe(32)

    now = datetime.now(timezone.utc)

    expires_at = now + timedelta(
        minutes=TRACKING_MINUTES
    )

    tracking_session = EmergencyTrackingSession(
        user_id=user_id,
        token=token,
        latitude=None,
        longitude=None,
        active=True,
        expires_at=expires_at,
        created_at=now,
        updated_at=now,
    )

    db.add(tracking_session)

    db.commit()

    db.refresh(tracking_session)

    tracking_url = make_tracking_url(
        tracking_session.token
    )

    print(
        "Emergency tracking session created:",
        {
            "session_id": tracking_session.id,
            "user_id": user_id,
            "tracking_url": tracking_url,
            "expires_at": tracking_session.expires_at,
        },
    )

    # ========================================================
    # LOAD USER EMERGENCY SETTINGS
    # ========================================================

    try:

        from app.models.emergency_settings import (
            EmergencySettings,
        )

        emergency_settings = (
            db.query(EmergencySettings)
            .filter(
                EmergencySettings.user_id == user_id
            )
            .first()
        )

    except Exception as exc:

        print(
            "Unable to load emergency settings:",
            exc,
        )

        emergency_settings = None

    user_alerts_enabled = (
        emergency_settings.emergency_alerts_enabled
        if emergency_settings
        else False
    )

    global_alerts_enabled = bool(
        getattr(
            settings,
            "EMERGENCY_AUTO_ALERTS",
            False,
        )
    )

    print(
        "EMERGENCY NOTIFICATION SETTINGS:",
        {
            "notify_contacts_request":
                request.notify_contacts,
            "global_alerts_enabled":
                global_alerts_enabled,
            "user_alerts_enabled":
                user_alerts_enabled,
        },
    )

    # ========================================================
    # NOTIFY EMERGENCY CONTACTS
    # ========================================================

    if (
        request.notify_contacts
        and global_alerts_enabled
        and user_alerts_enabled
    ):

        print(
            "Emergency notification trigger accepted."
        )

        try:

            notification_results = (
                notify_emergency_contacts(
                    db=db,
                    user_id=user_id,
                )
            )

            print(
                "Emergency notification results:",
                notification_results,
            )

        except Exception as exc:

            print(
                "Emergency notification system error:",
                exc,
            )

    else:

        print(
            "Emergency notification not triggered:",
            {
                "notify_contacts":
                    request.notify_contacts,
                "global_alerts_enabled":
                    global_alerts_enabled,
                "user_alerts_enabled":
                    user_alerts_enabled,
            },
        )

    # ========================================================
    # RESPONSE
    # ========================================================

    return TrackingStartResponse(
        token=tracking_session.token,
        tracking_url=tracking_url,
        expires_at=tracking_session.expires_at,
    )


# ============================================================
# UPDATE LOCATION
# ============================================================

@router.post("/update")
def update_location(
    request: LocationUpdateRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    Update the latest active emergency tracking session.
    """

    user_id = get_user_id(current_user)

    # ========================================================
    # FIND ACTIVE SESSION
    # ========================================================

    tracking_session = (
        db.query(EmergencyTrackingSession)
        .filter(
            EmergencyTrackingSession.user_id == user_id,
            EmergencyTrackingSession.active.is_(True),
        )
        .order_by(
            EmergencyTrackingSession.id.desc()
        )
        .first()
    )

    # ========================================================
    # NO ACTIVE SESSION
    # ========================================================

    if not tracking_session:

        raise HTTPException(
            status_code=404,
            detail=(
                "No active emergency "
                "tracking session."
            ),
        )

    # ========================================================
    # CHECK EXPIRATION
    # ========================================================

    if is_tracking_expired(
        tracking_session
    ):

        tracking_session.active = False

        db.commit()

        print(
            "Emergency tracking session expired:",
            tracking_session.id,
        )

        raise HTTPException(
            status_code=410,
            detail=(
                "Emergency tracking "
                "session has expired."
            ),
        )

    # ========================================================
    # SAVE LOCATION
    # ========================================================

    tracking_session.latitude = request.latitude
    tracking_session.longitude = request.longitude

    tracking_session.updated_at = (
        datetime.now(timezone.utc)
    )

    db.commit()

    db.refresh(tracking_session)

    print(
        "Emergency location updated:",
        {
            "session_id":
                tracking_session.id,
            "latitude":
                tracking_session.latitude,
            "longitude":
                tracking_session.longitude,
            "updated_at":
                tracking_session.updated_at,
        },
    )

    return {
        "message":
            "Emergency location updated successfully.",
        "session_id":
            tracking_session.id,
        "latitude":
            tracking_session.latitude,
        "longitude":
            tracking_session.longitude,
        "updated_at":
            tracking_session.updated_at,
    }


# ============================================================
# STOP TRACKING
# ============================================================

@router.post("/stop")
def stop_tracking(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """
    Stop the latest active emergency tracking session.
    """

    user_id = get_user_id(current_user)

    tracking_session = (
        db.query(EmergencyTrackingSession)
        .filter(
            EmergencyTrackingSession.user_id == user_id,
            EmergencyTrackingSession.active.is_(True),
        )
        .order_by(
            EmergencyTrackingSession.id.desc()
        )
        .first()
    )

    # ========================================================
    # NO ACTIVE SESSION
    # ========================================================

    if not tracking_session:

        return {
            "message":
                "No active emergency tracking session."
        }

    # ========================================================
    # STOP SESSION
    # ========================================================

    tracking_session.active = False

    db.commit()

    print(
        "Emergency tracking stopped:",
        {
            "session_id":
                tracking_session.id,
            "user_id":
                user_id,
        },
    )

    return {
        "message":
            "Emergency tracking stopped.",
        "session_id":
            tracking_session.id,
    }


# ============================================================
# PUBLIC TRACKING LOCATION
# ============================================================

@router.get(
    "/{token}",
    response_model=TrackingLocationResponse,
)
def get_tracking_location(
    token: str,
    db: Session = Depends(get_db),
):
    """
    Public endpoint used by a trusted emergency contact.

    The temporary tracking token provides access to the
    latest emergency location.
    """

    # ========================================================
    # FIND SESSION BY TOKEN
    # ========================================================

    tracking_session = (
        db.query(EmergencyTrackingSession)
        .filter(
            EmergencyTrackingSession.token == token
        )
        .first()
    )

    # ========================================================
    # TOKEN NOT FOUND
    # ========================================================

    if not tracking_session:

        raise HTTPException(
            status_code=404,
            detail="Tracking session not found.",
        )

    # ========================================================
    # CHECK EXPIRATION
    # ========================================================

    if is_tracking_expired(
        tracking_session
    ):

        if tracking_session.active:

            tracking_session.active = False

            db.commit()

        return TrackingLocationResponse(
            active=False,
            latitude=tracking_session.latitude,
            longitude=tracking_session.longitude,
            expires_at=tracking_session.expires_at,
            updated_at=tracking_session.updated_at,
        )

    # ========================================================
    # RETURN CURRENT LOCATION
    # ========================================================

    return TrackingLocationResponse(
        active=tracking_session.active,
        latitude=tracking_session.latitude,
        longitude=tracking_session.longitude,
        expires_at=tracking_session.expires_at,
        updated_at=tracking_session.updated_at,
    )