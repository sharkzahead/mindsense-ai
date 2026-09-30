from sqlalchemy.orm import Session

from app.models.questionnaire import PHQ9Assessment
from app.models.gad7 import GAD7Assessment
from app.models.sleep import SleepAssessment
from app.models.stress import StressAssessment
from app.models.exercise import ExerciseAssessment
from app.models.social import SocialAssessment
from app.services.journal_service import get_mood_summary


def latest(db, model, user_id):
    return (
        db.query(model)
        .filter(model.user_id == user_id)
        .order_by(model.id.desc())
        .first()
    )


def dashboard(db: Session, user_id: int):

    phq = latest(db, PHQ9Assessment, user_id)
    gad = latest(db, GAD7Assessment, user_id)
    sleep = latest(db, SleepAssessment, user_id)
    stress = latest(db, StressAssessment, user_id)
    exercise = latest(db, ExerciseAssessment, user_id)
    social = latest(db, SocialAssessment, user_id)

    return {
        "latest_phq9": phq.total_score if phq else None,
        "latest_gad7": gad.total_score if gad else None,
        "latest_sleep_score": sleep.sleep_score if sleep else None,
        "latest_stress_level": stress.stress_level if stress else None,
        "latest_exercise_score": exercise.fitness_score if exercise else None,
        "latest_social_score": social.social_score if social else None,
        "mood_summary": get_mood_summary(db, user_id),
    }

from sqlalchemy.orm import Session

from app.models.questionnaire import PHQ9Assessment
from app.models.gad7 import GAD7Assessment
from app.models.sleep import SleepAssessment
from app.models.stress import StressAssessment
from app.models.exercise import ExerciseAssessment
from app.models.social import SocialAssessment


def get_dashboard_history(db: Session, user_id: int):
    phq_records = (
        db.query(PHQ9Assessment)
        .filter(PHQ9Assessment.user_id == user_id)
        .order_by(PHQ9Assessment.id.asc())
        .all()
    )

    gad_records = (
        db.query(GAD7Assessment)
        .filter(GAD7Assessment.user_id == user_id)
        .order_by(GAD7Assessment.id.asc())
        .all()
    )

    sleep_records = (
        db.query(SleepAssessment)
        .filter(SleepAssessment.user_id == user_id)
        .order_by(SleepAssessment.id.asc())
        .all()
    )

    stress_records = (
        db.query(StressAssessment)
        .filter(StressAssessment.user_id == user_id)
        .order_by(StressAssessment.id.asc())
        .all()
    )

    exercise_records = (
        db.query(ExerciseAssessment)
        .filter(ExerciseAssessment.user_id == user_id)
        .order_by(ExerciseAssessment.id.asc())
        .all()
    )

    social_records = (
        db.query(SocialAssessment)
        .filter(SocialAssessment.user_id == user_id)
        .order_by(SocialAssessment.id.asc())
        .all()
    )

    return {
        "phq9": [
            {
                "date": record.created_at.strftime("%Y-%m-%d"),
                "score": record.total_score,
            }
            for record in phq_records
        ],
        "gad7": [
            {
                "date": record.created_at.strftime("%Y-%m-%d"),
                "score": record.total_score,
            }
            for record in gad_records
        ],
        "sleep": [
            {
                "date": record.created_at.strftime("%Y-%m-%d"),
                "score": record.sleep_score,
            }
            for record in sleep_records
        ],
        "stress": [
            {
                "date": record.created_at.strftime("%Y-%m-%d"),
                "score": record.stress_level,
            }
            for record in stress_records
        ],
        "exercise": [
            {
                "date": record.created_at.strftime("%Y-%m-%d"),
                "score": record.fitness_score,
            }
            for record in exercise_records
        ],
        "social": [
            {
                "date": record.created_at.strftime("%Y-%m-%d"),
                "score": record.social_score,
            }
            for record in social_records
        ],
    }