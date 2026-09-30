from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.sql import func

from app.database.connection import Base


class EmergencyNotification(Base):
    __tablename__ = "emergency_notifications"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    contact_id = Column(
        Integer,
        ForeignKey("emergency_contacts.id"),
        nullable=False,
        index=True,
    )

    notification_type = Column(
        String(30),
        nullable=False,
    )

    status = Column(
        String(30),
        nullable=False,
    )

    provider_sid = Column(
        String(100),
        nullable=True,
    )

    error_message = Column(
        Text,
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )