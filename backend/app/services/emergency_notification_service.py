from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.config.settings import settings

from app.models.emergency_contact import EmergencyContact
from app.models.emergency_notification import EmergencyNotification
from app.models.emergency_tracking import EmergencyTrackingSession

from app.services.twilio_service import (
    send_emergency_call,
    send_emergency_whatsapp,
)


# ==========================================================
# CHECK RECENT EMERGENCY ALERT
# ==========================================================

def has_recent_emergency_alert(
    db: Session,
    user_id: int,
) -> bool:
    """
    Check whether this user has had a successful or queued
    emergency notification within the cooldown period.

    Failed notifications do not activate the cooldown.
    """

    cooldown_minutes = (
        settings.EMERGENCY_ALERT_COOLDOWN_MINUTES
    )

    cutoff_time = (
        datetime.now(timezone.utc)
        - timedelta(minutes=cooldown_minutes)
    )

    recent_notification = (
        db.query(EmergencyNotification)
        .filter(
            EmergencyNotification.user_id == user_id,
            EmergencyNotification.created_at >= cutoff_time,
            EmergencyNotification.status != "failed",
        )
        .order_by(
            EmergencyNotification.created_at.desc()
        )
        .first()
    )

    return recent_notification is not None


# ==========================================================
# GET ACTIVE TRACKING URL
# ==========================================================

def get_active_tracking_url(
    db: Session,
    user_id: int,
) -> str | None:
    """
    Return the user's currently active temporary
    location-sharing URL.

    Returns None if there is no active session
    or the session has expired.
    """

    now = datetime.now(timezone.utc)

    tracking_session = (
        db.query(EmergencyTrackingSession)
        .filter(
            EmergencyTrackingSession.user_id == user_id,
            EmergencyTrackingSession.active.is_(True),
            EmergencyTrackingSession.expires_at > now,
        )
        .order_by(
            EmergencyTrackingSession.id.desc()
        )
        .first()
    )

    if tracking_session is None:
        return None

    frontend_base_url = getattr(
        settings,
        "FRONTEND_BASE_URL",
        "http://localhost:5173",
    ).rstrip("/")

    return (
        f"{frontend_base_url}"
        f"/emergency/{tracking_session.token}"
    )


# ==========================================================
# SEND EMERGENCY NOTIFICATIONS
# ==========================================================

def notify_emergency_contacts(
    db: Session,
    user_id: int,
):
    """
    Notify all configured emergency contacts.

    WhatsApp receives the temporary tracking URL when
    the approved location template is configured.

    A cooldown prevents repeated notifications.
    """


    # ======================================================
    # COOLDOWN CHECK
    # ======================================================

    if has_recent_emergency_alert(
        db=db,
        user_id=user_id,
    ):
        print(
            "Emergency notification skipped because of cooldown."
        )

        return {
            "skipped": True,
            "reason": "cooldown",
            "cooldown_minutes": (
                settings.EMERGENCY_ALERT_COOLDOWN_MINUTES
            ),
            "tracking_url": None,
            "results": [],
        }


    # ======================================================
    # GET EMERGENCY CONTACTS
    # ======================================================

    contacts = (
        db.query(EmergencyContact)
        .filter(
            EmergencyContact.user_id == user_id
        )
        .order_by(
            EmergencyContact.id.asc()
        )
        .all()
    )


    if not contacts:
        print(
            "Emergency notification skipped: "
            "no emergency contacts configured."
        )

        return {
            "skipped": True,
            "reason": "no_contacts",
            "cooldown_minutes": (
                settings.EMERGENCY_ALERT_COOLDOWN_MINUTES
            ),
            "tracking_url": None,
            "results": [],
        }


    # ======================================================
    # GET ACTIVE TRACKING URL
    # ======================================================

    tracking_url = get_active_tracking_url(
        db=db,
        user_id=user_id,
    )


    if tracking_url:
        print(
            "Active emergency tracking URL:",
            tracking_url,
        )
    else:
        print(
            "No active emergency location session."
        )


    results = []


    # ======================================================
    # SEND NOTIFICATIONS TO EACH CONTACT
    # ======================================================

    for contact in contacts:

        result = {
            "contact_id": contact.id,
            "contact_name": contact.name,
            "tracking_url": tracking_url,
            "whatsapp": None,
            "call": None,
        }


        # ==================================================
        # WHATSAPP
        # ==================================================

        try:

            message_sid = send_emergency_whatsapp(
                phone=contact.phone,
                contact_name=contact.name,
                tracking_url=tracking_url,
            )

            notification = EmergencyNotification(
                user_id=user_id,
                contact_id=contact.id,
                notification_type="whatsapp",
                status="queued",
                provider_sid=message_sid,
            )

            db.add(notification)

            location_template_sid = getattr(
                settings,
                "TWILIO_WHATSAPP_LOCATION_CONTENT_SID",
                "",
            )

            result["whatsapp"] = {
                "success": True,
                "sid": message_sid,
                "location_included": bool(
                    tracking_url
                    and location_template_sid
                ),
            }

            print(
                f"WhatsApp notification queued "
                f"for {contact.name}."
            )

        except Exception as exc:

            print(
                f"WhatsApp notification failed "
                f"for {contact.name}: {exc}"
            )

            notification = EmergencyNotification(
                user_id=user_id,
                contact_id=contact.id,
                notification_type="whatsapp",
                status="failed",
                error_message=str(exc),
            )

            db.add(notification)

            result["whatsapp"] = {
                "success": False,
                "error": str(exc),
            }


        # ==================================================
        # PHONE CALL
        # ==================================================

        try:

            call_sid = send_emergency_call(
                phone=contact.phone,
                contact_name=contact.name,
            )

            notification = EmergencyNotification(
                user_id=user_id,
                contact_id=contact.id,
                notification_type="call",
                status="queued",
                provider_sid=call_sid,
            )

            db.add(notification)

            result["call"] = {
                "success": True,
                "sid": call_sid,
            }

            print(
                f"Emergency call queued "
                f"for {contact.name}."
            )

        except Exception as exc:

            print(
                f"Emergency call failed "
                f"for {contact.name}: {exc}"
            )

            notification = EmergencyNotification(
                user_id=user_id,
                contact_id=contact.id,
                notification_type="call",
                status="failed",
                error_message=str(exc),
            )

            db.add(notification)

            result["call"] = {
                "success": False,
                "error": str(exc),
            }


        results.append(result)


    # ======================================================
    # SAVE DATABASE CHANGES
    # ======================================================

    db.commit()


    # ======================================================
    # RETURN RESULT
    # ======================================================

    return {
        "skipped": False,
        "cooldown_minutes": (
            settings.EMERGENCY_ALERT_COOLDOWN_MINUTES
        ),
        "tracking_url": tracking_url,
        "results": results,
    }