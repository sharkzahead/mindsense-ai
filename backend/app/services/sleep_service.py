from sqlalchemy.orm import Session

from app.models.sleep import SleepAssessment
from app.schemas.sleep import SleepCreate


def calculate_sleep_score(hours: int) -> int:
    if 7 <= hours <= 9:
        return 100
    elif 6 <= hours < 7 or 9 < hours <= 10:
        return 80
    elif 5 <= hours < 6:
        return 60
    else:
        return 40


def get_recommendation(score: int) -> str:
    if score == 100:
        return "Excellent sleep. Keep maintaining your routine."

    elif score == 80:
        return "Good sleep. Try to maintain a consistent sleep schedule."

    elif score == 60:
        return (
            "Your sleep duration is below the recommended range. "
            "Aim for 7–9 hours."
        )

    else:
        return (
            "Poor sleep pattern detected. Consider improving your "
            "sleep routine and consult a healthcare professional "
            "if it persists."
        )


def save_sleep(
    db: Session,
    user_id: int,
    data: SleepCreate,
):
    score = calculate_sleep_score(
        data.sleep_hours
    )

    recommendation = get_recommendation(
        score
    )

    assessment = SleepAssessment(
        user_id=user_id,
        sleep_hours=data.sleep_hours,
        sleep_quality=data.sleep_quality,
        bedtime=data.bedtime,
        wakeup_time=data.wakeup_time,
        sleep_score=score,
        recommendation=recommendation,
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment


def get_sleep_history(
    db: Session,
    user_id: int,
):
    return (
        db.query(SleepAssessment)
        .filter(
            SleepAssessment.user_id == user_id
        )
        .order_by(
            SleepAssessment.id.desc()
        )
        .all()
    )