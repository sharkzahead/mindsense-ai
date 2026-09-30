from app.database.connection import SessionLocal
from app.services.emergency_notification_service import (
    has_recent_emergency_alert,
)


USER_ID = 2


db = SessionLocal()

try:
    result = has_recent_emergency_alert(
        db=db,
        user_id=USER_ID,
    )

    print("Recent emergency alert found:", result)

finally:
    db.close()