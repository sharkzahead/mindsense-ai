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


# ============================================================
# CRISIS DETECTION
# ============================================================

CRISIS_PHRASES = [
    "i want to die",
    "i want to kill myself",
    "i want to end my life",
    "i want to end it all",
    "kill myself",
    "killing myself",
    "suicide",
    "suicidal",
    "take my own life",
    "end my life",
    "don't want to live",
    "dont want to live",
    "no reason to live",
    "i should die",
    "i wish i was dead",
    "wish i were dead",
    "want to hurt myself",
    "hurt myself",
    "self harm",
    "self-harm",
]


def detect_crisis(text: str) -> bool:
    """
    Deterministic first-pass crisis detection.

    This is intentionally separate from Gemini so that
    obvious high-risk phrases are not dependent on an
    LLM response.
    """

    normalized = " ".join(
        text.lower().strip().split()
    )

    for phrase in CRISIS_PHRASES:
        if phrase in normalized:
            return True

    return False


# ============================================================
# CRISIS RESPONSE
# ============================================================

def get_crisis_response() -> str:
    return (
        "I'm really sorry you're going through this. "
        "I'm glad you told me. Your immediate safety matters.\n\n"
        "Please stay with someone you trust and tell them "
        "what you're experiencing. If you think you might "
        "hurt yourself or you're in immediate danger, "
        "contact your local emergency service or go to "
        "the nearest emergency department now.\n\n"
        "If you can, move away from anything you could use "
        "to hurt yourself and stay around other people. "
        "You don't have to handle this alone."
    )


# ============================================================
# GET LATEST ASSESSMENT
# ============================================================

def latest(
    db: Session,
    model,
    user_id: int,
):
    return (
        db.query(model)
        .filter(model.user_id == user_id)
        .order_by(model.id.desc())
        .first()
    )


# ============================================================
# BUILD WELLNESS CONTEXT
# ============================================================

def build_wellness_context(
    db: Session,
    user_id: int,
    text: str,
):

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

    # --------------------------------------------------------
    # SENTIMENT
    # --------------------------------------------------------

    try:

        sentiment_result = analyze_sentiment(text)

        sentiment = sentiment_result.get(
            "sentiment",
            "unknown",
        )

        sentiment_confidence = sentiment_result.get(
            "confidence",
            None,
        )

    except Exception as error:

        print(
            f"Sentiment analysis error: {error}"
        )

        sentiment = "unknown"
        sentiment_confidence = None

    # --------------------------------------------------------
    # FACIAL EMOTION
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # SLEEP
    # --------------------------------------------------------

    sleep_hours = (
        sleep.sleep_hours
        if sleep
        else None
    )

    sleep_score = (
        sleep.sleep_score
        if sleep
        else None
    )

    # --------------------------------------------------------
    # STRESS
    # --------------------------------------------------------

    stress_level = (
        stress.stress_level
        if stress
        else None
    )

    stress_category = (
        stress.stress_category
        if stress
        else None
    )

    # --------------------------------------------------------
    # PHQ-9
    # --------------------------------------------------------

    phq9_score = (
        phq.total_score
        if phq
        else None
    )

    phq9_severity = (
        phq.severity
        if phq
        else None
    )

    # --------------------------------------------------------
    # GAD-7
    # --------------------------------------------------------

    gad7_score = (
        gad.total_score
        if gad
        else None
    )

    gad7_severity = (
        gad.severity
        if gad
        else None
    )

    # --------------------------------------------------------
    # EXERCISE
    # --------------------------------------------------------

    exercise_score = (
        exercise.fitness_score
        if exercise
        else None
    )

    # --------------------------------------------------------
    # SOCIAL
    # --------------------------------------------------------

    social_score = (
        social.social_score
        if social
        else None
    )

    # --------------------------------------------------------
    # CONTEXT
    # --------------------------------------------------------

    context = f"""
USER WELLNESS CONTEXT

CURRENT TEXT
- Message: {text}

TEXT SENTIMENT
- Sentiment: {sentiment}
- Confidence: {
    sentiment_confidence
    if sentiment_confidence is not None
    else "N/A"
}%

RECENT FACIAL EXPRESSION
- Emotion: {
    facial_emotion
    if facial_emotion
    else "No recent facial analysis"
}
- Confidence: {
    facial_confidence
    if facial_confidence is not None
    else "N/A"
}%

PHQ-9 WELLNESS CHECK-IN
- Score: {
    phq9_score
    if phq9_score is not None
    else "N/A"
}
- Severity: {
    phq9_severity
    if phq9_severity
    else "N/A"
}

GAD-7 WELLNESS CHECK-IN
- Score: {
    gad7_score
    if gad7_score is not None
    else "N/A"
}
- Severity: {
    gad7_severity
    if gad7_severity
    else "N/A"
}

SLEEP
- Hours: {
    sleep_hours
    if sleep_hours is not None
    else "N/A"
}
- Sleep score: {
    sleep_score
    if sleep_score is not None
    else "N/A"
}

STRESS
- Level: {
    stress_level
    if stress_level is not None
    else "N/A"
}
- Category: {
    stress_category
    if stress_category
    else "N/A"
}

EXERCISE
- Fitness score: {
    exercise_score
    if exercise_score is not None
    else "N/A"
}

SOCIAL WELLNESS
- Social score: {
    social_score
    if social_score is not None
    else "N/A"
}
"""

    return {
        "context": context,

        "sentiment": sentiment,
        "sentiment_confidence": sentiment_confidence,

        "facial_emotion": facial_emotion,
        "facial_confidence": facial_confidence,

        "sleep_hours": sleep_hours,
        "sleep_score": sleep_score,

        "stress_level": stress_level,
        "stress_category": stress_category,

        "phq9_score": phq9_score,
        "phq9_severity": phq9_severity,

        "gad7_score": gad7_score,
        "gad7_severity": gad7_severity,

        "exercise_score": exercise_score,
        "social_score": social_score,
    }


# ============================================================
# GENERATE MULTIMODAL RESPONSE
# ============================================================

def generate_multimodal_response(
    db: Session,
    user_id: int,
    text: str,
):

    # ========================================================
    # CRISIS CHECK FIRST
    # ========================================================

    is_crisis = detect_crisis(text)

    if is_crisis:

        print(
            f"CRISIS DETECTED for user {user_id}"
        )

        return {
            "reply": get_crisis_response(),

            "is_crisis": True,

            "sentiment": "high-risk",

            "sentiment_confidence": None,

            "facial_emotion": None,
            "facial_confidence": None,

            "sleep_hours": None,
            "sleep_score": None,

            "stress_level": None,
            "stress_category": None,

            "phq9_score": None,
            "phq9_severity": None,

            "gad7_score": None,
            "gad7_severity": None,

            "exercise_score": None,
            "social_score": None,
        }

    # ========================================================
    # GEMINI UNAVAILABLE
    # ========================================================

    if client is None:

        return {
            "reply": (
                "I'm unable to connect to the AI service "
                "right now. Please try again shortly."
            ),

            "is_crisis": False,

            "sentiment": "unknown",
            "sentiment_confidence": None,

            "facial_emotion": None,
            "facial_confidence": None,

            "sleep_hours": None,
            "sleep_score": None,

            "stress_level": None,
            "stress_category": None,

            "phq9_score": None,
            "phq9_severity": None,

            "gad7_score": None,
            "gad7_severity": None,

            "exercise_score": None,
            "social_score": None,
        }

    # ========================================================
    # BUILD WELLNESS CONTEXT
    # ========================================================

    wellness = build_wellness_context(
        db=db,
        user_id=user_id,
        text=text,
    )

    context = wellness["context"]

    # ========================================================
    # GEMINI PROMPT
    # ========================================================

    prompt = f"""
{SYSTEM_PROMPT}

You are the personalized wellness assistant inside
MindSense AI.

Your job is to respond naturally to the user's current
message while considering their available wellness signals.

IMPORTANT:

- Do not diagnose mental-health conditions.
- Do not claim that the user has depression, anxiety,
  or another medical condition.
- PHQ-9 and GAD-7 are wellness screening tools,
  not diagnoses.
- Facial expression is only an estimate of visible
  expression.
- Sentiment is only an estimate of text tone.
- Do not treat any individual signal as definitive.
- Do not mention databases, APIs, models, or code.
- Do not dump every wellness score into the response.
- Only mention information that is relevant.
- Never invent unavailable information.

PERSONALIZATION:

If the user discusses tiredness, consider sleep.

If the user discusses stress, consider stress information.

If the user discusses anxiety or worrying, consider GAD-7
when relevant.

If the user discusses low mood or emotional difficulty,
consider PHQ-9 when appropriate.

If relevant, healthy exercise or social connection may be
suggested as general wellness strategies.

If signals disagree, acknowledge that different signals may
reflect different aspects of the user's experience.

WELLNESS CONTEXT:

{context}

CURRENT USER MESSAGE:

{text}

Generate a supportive, natural response.

Do not start by listing scores.

Respond as a conversational wellness assistant.
"""

    # ========================================================
    # GEMINI REQUEST
    # ========================================================

    try:

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt,
        )

        answer = (
            response.text.strip()
            if response
            and getattr(response, "text", None)
            else ""
        )

        if not answer:

            answer = (
                "I'm here with you. Tell me a little more "
                "about what you're experiencing."
            )

    except Exception as error:

        print(
            f"Multimodal Gemini error: {error}"
        )

        answer = (
            "I'm having trouble generating a response "
            "right now. Please try again shortly."
        )

    # ========================================================
    # RETURN
    # ========================================================

    return {
        "reply": answer,

        "is_crisis": False,

        "sentiment": wellness["sentiment"],
        "sentiment_confidence":
            wellness["sentiment_confidence"],

        "facial_emotion":
            wellness["facial_emotion"],

        "facial_confidence":
            wellness["facial_confidence"],

        "sleep_hours":
            wellness["sleep_hours"],

        "sleep_score":
            wellness["sleep_score"],

        "stress_level":
            wellness["stress_level"],

        "stress_category":
            wellness["stress_category"],

        "phq9_score":
            wellness["phq9_score"],

        "phq9_severity":
            wellness["phq9_severity"],

        "gad7_score":
            wellness["gad7_score"],

        "gad7_severity":
            wellness["gad7_severity"],

        "exercise_score":
            wellness["exercise_score"],

        "social_score":
            wellness["social_score"],
    }