from sqlalchemy.orm import Session

from app.models.exercise import ExerciseAssessment
from app.schemas.exercise import ExerciseCreate


def calculate_fitness_score(minutes: int, days: int) -> int:
    weekly_minutes = minutes * days

    if weekly_minutes >= 150:
        return 100
    elif weekly_minutes >= 120:
        return 80
    elif weekly_minutes >= 60:
        return 60
    else:
        return 40


def get_recommendation(score: int) -> str:
    if score == 100:
        return "Excellent! Maintain your current exercise routine."
    elif score == 80:
        return "Good job! Try reaching at least 150 minutes of exercise each week."
    elif score == 60:
        return "Increase your weekly physical activity for better health."
    else:
        return "Low activity level detected. Start with short daily walks and gradually increase exercise."


def save_exercise(db: Session, user_id: int, data: ExerciseCreate):
    score = calculate_fitness_score(
        data.exercise_minutes,
        data.days_per_week,
    )

    recommendation = get_recommendation(score)

    assessment = ExerciseAssessment(
        user_id=user_id,
        exercise_minutes=data.exercise_minutes,
        exercise_type=data.exercise_type,
        days_per_week=data.days_per_week,
        fitness_score=score,
        recommendation=recommendation,
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment


def get_exercise_history(db: Session, user_id: int):
    return (
        db.query(ExerciseAssessment)
        .filter(ExerciseAssessment.user_id == user_id)
        .order_by(ExerciseAssessment.id.desc())
        .all()
    )