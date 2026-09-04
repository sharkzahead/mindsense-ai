from sqlalchemy.orm import Session

from app.models.gad7 import GAD7Assessment
from app.schemas.gad7 import GAD7Create


def calculate_gad7_severity(score: int) -> str:
    if score <= 4:
        return "Minimal Anxiety"
    elif score <= 9:
        return "Mild Anxiety"
    elif score <= 14:
        return "Moderate Anxiety"
    else:
        return "Severe Anxiety"


def save_gad7(db: Session, user_id: int, data: GAD7Create):
    total_score = (
        data.q1 +
        data.q2 +
        data.q3 +
        data.q4 +
        data.q5 +
        data.q6 +
        data.q7
    )

    severity = calculate_gad7_severity(total_score)

    assessment = GAD7Assessment(
        user_id=user_id,
        q1=data.q1,
        q2=data.q2,
        q3=data.q3,
        q4=data.q4,
        q5=data.q5,
        q6=data.q6,
        q7=data.q7,
        total_score=total_score,
        severity=severity,
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment


def get_gad7_history(db: Session, user_id: int):
    return (
        db.query(GAD7Assessment)
        .filter(GAD7Assessment.user_id == user_id)
        .order_by(GAD7Assessment.id.desc())
        .all()
    )