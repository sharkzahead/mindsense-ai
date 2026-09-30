from sqlalchemy.orm import Session

from app.ai.gemini import client
from app.ai.prompt import SYSTEM_PROMPT

from app.models.questionnaire import PHQ9Assessment
from app.models.gad7 import GAD7Assessment
from app.models.sleep import SleepAssessment
from app.models.stress import StressAssessment
from app.models.exercise import ExerciseAssessment
from app.models.social import SocialAssessment
from app.models.emotion import EmotionAssessment

from app.services.sentiment_service import analyze_sentiment


def latest(db: Session, model, user_id: int):
    return (
        db.query(model)
        .filter(model.user_id == user_id)
        .order_by(model.id.desc())
        .first()
    )


def generate_multimodal_response(
    db: Session,
    user_id: int,
    text: str,
):
    # -----------------------------------------
    # Get latest assessments
    # -----------------------------------------

    phq = latest(
        db,
        PHQ9Assessment,
        user_id,
    )

    gad = latest(
        db,
        GAD7Assessment,
        user_id,
    )

    sleep = latest(
        db,
        SleepAssessment,
        user_id,
    )

    stress = latest(
        db,
        StressAssessment,
        user_id,
    )

    exercise = latest(
        db,
        ExerciseAssessment,
        user_id,
    )

    social = latest(
        db,
        SocialAssessment,
        user_id,
    )

    emotion = latest(
        db,
        EmotionAssessment,
        user_id,
    )

    # -----------------------------------------
    # Analyze current text
    # -----------------------------------------

    sentiment_result = analyze_sentiment(text)

    sentiment = sentiment_result["sentiment"]
    sentiment_confidence = sentiment_result["confidence"]

    # -----------------------------------------
    # Facial emotion
    # -----------------------------------------

    facial_emotion = (
        emotion.emotion
        if emotion
        else None
    )

    facial_confidence = (
        emotion.confidence
        if emotion
        else None
    )

    # -----------------------------------------
    # Build multimodal context
    # -----------------------------------------

    context = f"""
USER WELLNESS CONTEXT

Text sentiment:
- Sentiment: {sentiment}
- Confidence: {sentiment_confidence}%

Facial expression:
- Emotion: {facial_emotion or "No recent facial analysis"}
- Confidence: {
    facial_confidence
    if facial_confidence is not None
    else "N/A"
}%

PHQ-9:
- Score: {phq.total_score if phq else "N/A"}
- Severity: {phq.severity if phq else "N/A"}

GAD-7:
- Score: {gad.total_score if gad else "N/A"}
- Severity: {gad.severity if gad else "N/A"}

Sleep:
- Hours: {sleep.sleep_hours if sleep else "N/A"}
- Score: {sleep.sleep_score if sleep else "N/A"}

Stress:
- Level: {stress.stress_level if stress else "N/A"}

Exercise:
- Score: {exercise.fitness_score if exercise else "N/A"}

Social:
- Score: {social.social_score if social else "N/A"}
"""

    # -----------------------------------------
    # Gemini prompt
    # -----------------------------------------

    prompt = f"""
{SYSTEM_PROMPT}

You are generating a personalized wellness-support response
using multiple available signals.

The signals are:
1. User-provided text
2. Text sentiment
3. Visible facial-expression estimate
4. PHQ-9
5. GAD-7
6. Sleep
7. Stress
8. Exercise
9. Social wellness

IMPORTANT RULES:

- Do not diagnose any mental-health condition.
- Do not claim that facial expression proves a person's
  emotional or mental state.
- Treat facial expression as a visible-expression estimate only.
- Treat sentiment as an estimate of the tone of the text.
- Do not exaggerate confidence.
- Be supportive, practical, and empathetic.
- Mention useful patterns when several signals point in a
  similar direction.
- If signals disagree, acknowledge that they may reflect
  different aspects of the user's current state.
- Encourage professional support when appropriate.
- Do not present questionnaire scores as a medical diagnosis.

{context}

CURRENT USER MESSAGE:

{text}

Generate a clear and supportive response for the user.

Do not mention internal model names, APIs, databases,
or implementation details.
"""

    # -----------------------------------------
    # Call Gemini
    # -----------------------------------------

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
    )

    answer = response.text or (
        "I couldn't generate a wellness response right now."
    )

    return {
        "response": answer,
        "sentiment": sentiment,
        "sentiment_confidence": sentiment_confidence,
        "facial_emotion": facial_emotion,
        "facial_confidence": facial_confidence,
    }