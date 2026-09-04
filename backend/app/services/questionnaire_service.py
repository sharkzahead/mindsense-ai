from sqlalchemy.orm import Session

from app.models.questionnaire import PHQ9Assessment
from app.schemas.questionnaire import PHQ9Create


def calculate_severity(score: int) -> str:
    if score <= 4:
        return "Minimal Depression"
    elif score <= 9:
        return "Mild Depression"
    elif score <= 14:
        return "Moderate Depression"
    elif score <= 19:
        return "Moderately Severe Depression"
    else:
        return "Severe Depression"


def save_phq9(
    db: Session,
    user_id: int,
    data: PHQ9Create,
):
    total_score = (
        data.q1 +
        data.q2 +
        data.q3 +
        data.q4 +
        data.q5 +
        data.q6 +
        data.q7 +
        data.q8 +
        data.q9
    )

    severity = calculate_severity(total_score)

    response = PHQ9Assessment(
        user_id=user_id,
        q1=data.q1,
        q2=data.q2,
        q3=data.q3,
        q4=data.q4,
        q5=data.q5,
        q6=data.q6,
        q7=data.q7,
        q8=data.q8,
        q9=data.q9,
        total_score=total_score,
        severity=severity,
    )

    db.add(response)
    db.commit()
    db.refresh(response)

    return response

def get_phq9_history(user_id: int, db: Session):
    return (
        db.query(PHQ9Assessment)
        .filter(PHQ9Assessment.user_id == user_id)
        .order_by(PHQ9Assessment.id.desc())
        .all()
    )