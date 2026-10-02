from sqlalchemy.orm import Session

from app.models.stress import StressAssessment
from app.schemas.stress import StressCreate


def calculate_category(level: int) -> str:
    if level <= 3:
        return "Low"

    elif level <= 6:
        return "Moderate"

    else:
        return "High"


def get_recommendation(category: str) -> str:

    if category == "Low":
        return (
            "Keep maintaining healthy stress "
            "management habits."
        )

    elif category == "Moderate":
        return (
            "Practice relaxation techniques and "
            "maintain a healthy work-life balance."
        )

    else:
        return (
            "Consider taking regular breaks, practicing "
            "mindfulness, and seeking professional support "
            "if stress persists."
        )


def save_stress(
    db: Session,
    user_id: int,
    data: StressCreate,
):
    category = calculate_category(
        data.stress_level
    )

    recommendation = get_recommendation(
        category
    )

    assessment = StressAssessment(
        user_id=user_id,
        stress_level=data.stress_level,
        stress_source=data.stress_source,
        coping_strategy=data.coping_strategy,
        stress_category=category,
        recommendation=recommendation,
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment


def get_stress_history(
    db: Session,
    user_id: int,
):
    return (
        db.query(StressAssessment)
        .filter(
            StressAssessment.user_id == user_id
        )
        .order_by(
            StressAssessment.id.desc()
        )
        .all()
    )