from sqlalchemy import Column, Integer, String, ForeignKey
from app.database.connection import Base


class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"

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

    name = Column(
        String(100),
        nullable=False,
    )

    phone = Column(
        String(30),
        nullable=False,
    )

    relationship = Column(
        String(50),
        nullable=True,
    )