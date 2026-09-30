from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class ExerciseAssessment(Base):
    __tablename__ = "exercise_assessments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    exercise_minutes = Column(Integer, nullable=False)
    exercise_type = Column(String(100), nullable=False)
    days_per_week = Column(Integer, nullable=False)

    fitness_score = Column(Integer, nullable=False)
    recommendation = Column(String(255), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())