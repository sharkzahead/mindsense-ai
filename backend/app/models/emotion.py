from sqlalchemy import Column, Integer, Float, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class EmotionAssessment(Base):
    __tablename__ = "emotion_assessments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    emotion = Column(
        String(50),
        nullable=False,
    )

    confidence = Column(
        Float,
        nullable=True,
    )

    angry = Column(Float, nullable=True)
    disgust = Column(Float, nullable=True)
    fear = Column(Float, nullable=True)
    happy = Column(Float, nullable=True)
    sad = Column(Float, nullable=True)
    surprise = Column(Float, nullable=True)
    neutral = Column(Float, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )