from sqlalchemy.orm import Session

from app.models.questionnaire import PHQ9Assessment
from app.models.gad7 import GAD7Assessment


def get_dashboard_summary(db: Session, user_id: int):
    latest_phq9 = (
        db.query(PHQ9Assessment)
        .filter(PHQ9Assessment.user_id == user_id)
        .order_by(PHQ9Assessment.id.desc())
        .first()
    )

    latest_gad7 = (
        db.query(GAD7Assessment)
        .filter(GAD7Assessment.user_id == user_id)
        .order_by(GAD7Assessment.id.desc())
        .first()
    )

    risk_level = "Low"

    if latest_phq9 and latest_phq9.total_score >= 20:
        risk_level = "High"
    elif latest_phq9 and latest_phq9.total_score >= 10:
        risk_level = "Moderate"

    return {
        "latest_phq9": (
            {
                "score": latest_phq9.total_score,
                "severity": latest_phq9.severity,
            }
            if latest_phq9
            else None
        ),
        "latest_gad7": (
            {
                "score": latest_gad7.total_score,
                "severity": latest_gad7.severity,
            }
            if latest_gad7
            else None
        ),
        "risk_level": risk_level,
    }