from sqlalchemy import Boolean, Column, Integer, ForeignKey
from app.database.connection import Base


class EmergencySettings(Base):
    __tablename__ = "emergency_settings"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        unique=True,
        index=True,
    )

    emergency_alerts_enabled = Column(
        Boolean,
        nullable=False,
        default=False,
    )