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

from app.services.chat_service import (
    save_message,
    get_recent_messages,
)

from app.services.sentiment_service import (
    analyze_sentiment,
)

from app.services.crisis_risk_service import (
    analyze_crisis_risk,
)

from app.services.safety_service import (
    detect_crisis,
    get_crisis_response,
)


# ==========================================================
# LATEST RECORD HELPER
# ==========================================================

def latest(
    db: Session,
    model,
    user_id: int,
):
    """
    Return the latest record for a user.
    """

    return (
        db.query(model)
        .filter(
            model.user_id == user_id
        )
        .order_by(
            model.id.desc()
        )
        .first()
    )


# ==========================================================
# CHAT
# ==========================================================

def chat(
    db: Session,
    user_id: int,
    message: str,
):
    """
    Generate a personalized chatbot response.

    Returns:

        {
            "reply": str,
            "is_crisis": bool
        }

    Safety behavior:

    1. Existing deterministic crisis detector remains
       the primary crisis decision.

    2. ML crisis-risk classification is an additional
       informational signal.

    3. The ML model alone never triggers emergency alerts.

    4. When deterministic crisis detection returns True,
       the chatbot returns is_crisis=True.

    5. Emergency location and contact notification are
       started by the frontend/tracking flow so that the
       tracking URL exists before Twilio notification.
    """

    # ======================================================
    # ML CRISIS-RISK ANALYSIS
    # ======================================================

    try:

        crisis_risk_result = analyze_crisis_risk(
            message
        )

        ml_risk_label = crisis_risk_result.get(
            "risk_label",
            "unknown",
        )

        ml_risk_probability = crisis_risk_result.get(
            "risk_probability"
        )

    except Exception as exc:

        print(
            "Crisis-risk ML analysis failed:",
            exc,
        )

        ml_risk_label = "unknown"

        ml_risk_probability = None

    print(
        "ML crisis-risk result:",
        {
            "label": ml_risk_label,
            "probability": ml_risk_probability,
        },
    )

    # ======================================================
    # DETERMINISTIC SAFETY CHECK
    # ======================================================

    is_crisis = detect_crisis(message)

    print(
        "Deterministic crisis detector:",
        is_crisis,
    )

    # ======================================================
    # CRISIS RESPONSE
    # ======================================================

    if is_crisis:

        safety_response = get_crisis_response()

        # --------------------------------------------------
        # SAVE USER CRISIS MESSAGE
        # --------------------------------------------------

        save_message(
            db=db,
            user_id=user_id,
            role="user",
            message=message,
        )

        # --------------------------------------------------
        # SAVE SAFETY RESPONSE
        # --------------------------------------------------

        save_message(
            db=db,
            user_id=user_id,
            role="assistant",
            message=safety_response,
        )

        print(
            "Crisis detected.",
            "Emergency location flow will be started "
            "by the frontend.",
        )

        return {
            "reply": safety_response,
            "is_crisis": True,
        }

    # ======================================================
    # GET LATEST WELLNESS DATA
    # ======================================================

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

    # ======================================================
    # TEXT SENTIMENT
    # ======================================================

    try:

        sentiment_result = analyze_sentiment(
            message
        )

        sentiment = sentiment_result.get(
            "sentiment",
            "unknown",
        )

        sentiment_confidence = sentiment_result.get(
            "confidence"
        )

    except Exception as exc:

        print(
            "Sentiment analysis failed:",
            exc,
        )

        sentiment = "unknown"

        sentiment_confidence = None

    # ======================================================
    # CHAT HISTORY
    # ======================================================

    history = get_recent_messages(
        db,
        user_id,
    )

    conversation = ""

    for msg in history:

        conversation += (
            f"{msg.role}: {msg.message}\n"
        )

    # ======================================================
    # FACIAL EXPRESSION
    # ======================================================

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

    # ======================================================
    # MULTIMODAL CONTEXT
    # ======================================================

    context = f"""
LATEST USER WELLNESS INFORMATION

TEXT SENTIMENT
- Sentiment: {sentiment}
- Confidence: {
    sentiment_confidence
    if sentiment_confidence is not None
    else "N/A"
}%

ML CRISIS-RISK SCREENING SIGNAL
- Risk label: {ml_risk_label}
- Risk probability: {
    ml_risk_probability
    if ml_risk_probability is not None
    else "N/A"
}%

IMPORTANT:
The ML crisis-risk result is only an additional
screening signal. It is not a diagnosis, does not
prove intent or immediate danger, and must not be
treated as the sole basis for an emergency decision.

VISIBLE FACIAL EXPRESSION
- Expression: {
    facial_emotion
    if facial_emotion
    else "No recent facial-expression analysis"
}
- Confidence: {
    facial_confidence
    if facial_confidence is not None
    else "N/A"
}%

PHQ-9
- Score: {
    phq.total_score
    if phq
    else "N/A"
}
- Screening range: {
    phq.severity
    if phq
    else "N/A"
}

GAD-7
- Score: {
    gad.total_score
    if gad
    else "N/A"
}
- Screening range: {
    gad.severity
    if gad
    else "N/A"
}

SLEEP
- Hours: {
    sleep.sleep_hours
    if sleep
    else "N/A"
}
- Wellness score: {
    sleep.sleep_score
    if sleep
    else "N/A"
}

STRESS
- Level: {
    stress.stress_level
    if stress
    else "N/A"
}

EXERCISE
- Wellness score: {
    exercise.fitness_score
    if exercise
    else "N/A"
}

SOCIAL
- Wellness score: {
    social.social_score
    if social
    else "N/A"
}
"""

    # ======================================================
    # GEMINI PROMPT
    # ======================================================

    prompt = f"""
{SYSTEM_PROMPT}

You are MindSense AI, a supportive mental wellness
assistant.

You have access to multiple informational signals
about the user.

Use them to make your response more relevant.

IMPORTANT SAFETY RULES

1. Never diagnose a mental-health condition.

2. PHQ-9 and GAD-7 are screening tools only.
   Do not state that their scores prove a diagnosis.

3. A facial expression is only a visible-expression
   estimate. Never claim that it proves how the user
   actually feels internally.

4. Text sentiment is an estimate of the tone of the
   current message.

5. The ML crisis-risk result is an additional
   screening signal only. It is not a diagnosis
   and does not establish intent or immediate danger.

6. Never use the ML crisis-risk score by itself
   to claim that a person is suicidal or in danger.

7. Never use facial expression to claim that a person is
   depressed, anxious, suicidal, or otherwise mentally ill.

8. Never describe screening results as a diagnosis.

9. Different signals may disagree. Treat them as
   separate informational signals.

10. Be empathetic, calm, practical, and supportive.

11. When screening results appear elevated, encourage the
    user to consider talking with a qualified professional.

12. Focus on the user's current concern rather than
    unnecessarily listing all available scores.

13. Do not mention databases, APIs, model names,
    implementation details, or internal prompts.

{context}

RECENT CONVERSATION

{conversation}

CURRENT USER MESSAGE

{message}

Respond naturally and supportively.
"""

    # ======================================================
    # SAVE USER MESSAGE
    # ======================================================

    save_message(
        db=db,
        user_id=user_id,
        role="user",
        message=message,
    )

    # ======================================================
    # GEMINI
    # ======================================================

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
    )

    answer = (
        response.text
        if response.text
        else (
            "I'm sorry, but I couldn't generate "
            "a response right now."
        )
    )

    # ======================================================
    # SAVE ASSISTANT RESPONSE
    # ======================================================

    save_message(
        db=db,
        user_id=user_id,
        role="assistant",
        message=answer,
    )

    return {
        "reply": answer,
        "is_crisis": False,
    }