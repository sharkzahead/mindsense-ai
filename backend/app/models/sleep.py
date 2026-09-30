from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class SleepAssessment(Base):
    __tablename__ = "sleep_assessments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    sleep_hours = Column(Integer, nullable=False)
    sleep_quality = Column(String(50), nullable=False)
    bedtime = Column(String(20), nullable=False)
    wakeup_time = Column(String(20), nullable=False)

    sleep_score = Column(Integer, nullable=False)
    recommendation = Column(String(255), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())