from sqlalchemy.orm import Session

from app.models.social import SocialAssessment
from app.schemas.social import SocialCreate


def calculate_social_score(data: SocialCreate):
    score = (
        data.social_interactions * 2 +
        data.satisfaction * 5 +
        (11 - data.loneliness_level) * 5
    )

    return min(score, 100)


def get_recommendation(score: int):
    if score >= 80:
        return "Excellent social well-being. Maintain your healthy relationships."
    elif score >= 60:
        return "Continue staying connected with friends and family."
    elif score >= 40:
        return "Try increasing meaningful social interactions each week."
    else:
        return "High loneliness detected. Consider reaching out to trusted people or joining community activities."


def save_social(db: Session, user_id: int, data: SocialCreate):
    score = calculate_social_score(data)

    assessment = SocialAssessment(
        user_id=user_id,
        social_interactions=data.social_interactions,
        satisfaction=data.satisfaction,
        loneliness_level=data.loneliness_level,
        social_score=score,
        recommendation=get_recommendation(score),
    )

    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return assessment


def get_social_history(db: Session, user_id: int):
    return (
        db.query(SocialAssessment)
        .filter(SocialAssessment.user_id == user_id)
        .order_by(SocialAssessment.id.desc())
        .all()
    )