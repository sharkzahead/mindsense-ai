from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class StressAssessment(Base):
    __tablename__ = "stress_assessments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    stress_level = Column(Integer, nullable=False)
    stress_source = Column(String(100), nullable=False)
    coping_strategy = Column(String(255), nullable=True)

    stress_category = Column(String(50), nullable=False)
    recommendation = Column(String(255), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())