from app.database.connection import SessionLocal
from app.services.emergency_notification_service import (
    notify_emergency_contacts,
)


USER_ID = 2


db = SessionLocal()

try:
    print("Testing emergency notification system...")
    print(f"User ID: {USER_ID}")

    results = notify_emergency_contacts(
        db=db,
        user_id=USER_ID,
    )

    print("\nNotification results:")

    for result in results:
        print(result)

finally:
    db.close()