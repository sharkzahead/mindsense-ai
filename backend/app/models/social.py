from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func

from app.database.connection import Base


class SocialAssessment(Base):
    __tablename__ = "social_assessments"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    social_interactions = Column(Integer, nullable=False)
    satisfaction = Column(Integer, nullable=False)
    loneliness_level = Column(Integer, nullable=False)

    social_score = Column(Integer, nullable=False)
    recommendation = Column(String(255), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())