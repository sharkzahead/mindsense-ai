from typing import Optional

from sqlalchemy.orm import Session

from app.config.settings import settings

from app.models.questionnaire import PHQ9Assessment
from app.models.gad7 import GAD7Assessment
from app.models.sleep import SleepAssessment
from app.models.stress import StressAssessment
from app.models.exercise import ExerciseAssessment
from app.models.social import SocialAssessment
from app.models.emotion import EmotionAssessment

from app.services.sentiment_service import analyze_sentiment


# =========================================================
# GEMINI
# =========================================================

try:
    from google import genai
except ImportError:
    genai = None


client = None


if genai and settings.GEMINI_API_KEY:

    try:
        client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

        print(
            "Gemini client initialized successfully."
        )

    except Exception as error:

        print(
            f"Gemini client error: {error}"
        )

        client = None

else:

    if not genai:
        print(
            "google-genai package is not installed."
        )

    if not settings.GEMINI_API_KEY:
        print(
            "GEMINI_API_KEY is not configured."
        )


# =========================================================
# SYSTEM PROMPT
# =========================================================

SYSTEM_PROMPT = """
You are MindSense AI, a supportive mental wellness assistant.

Your purpose is to provide emotional support, general wellness
guidance, and educational information.

You may use the user's recent wellness information to make your
responses more personalized.

IMPORTANT RULES:

- Do not diagnose mental health conditions.
- Do not claim that questionnaire scores prove a diagnosis.
- Do not claim to replace a doctor, psychologist, psychiatrist,
  counselor, or therapist.
- Be empathetic, calm, respectful, and supportive.
- Treat sentiment as an estimate of the tone of the user's text.
- Treat facial emotion as a visible-expression estimate only.
- Do not claim facial expression proves someone's emotional state.
- Use wellness information as context, not as a diagnosis.
- Do not exaggerate confidence.
- Encourage healthy coping strategies.
- Encourage professional support when appropriate.
- If the user describes immediate danger, suicidal thoughts,
  self-harm, or an emergency, prioritize immediate safety.
- Encourage contacting local emergency services, a trusted person,
  or going to the nearest emergency department when appropriate.
- Keep responses understandable and reasonably concise.

The user's wellness information is private contextual information.
Do not mention databases, APIs, backend systems, model names,
or implementation details to the user.
"""


# =========================================================
# CRISIS DETECTION
# =========================================================

def detect_crisis(message: str) -> bool:

    text = message.lower().strip()

    crisis_words = [
        "kill myself",
        "kill me",
        "suicide",
        "suicidal",
        "want to die",
        "wanna die",
        "i want to die",
        "wish i was dead",
        "wish i were dead",
        "end my life",
        "end it all",
        "take my life",
        "self harm",
        "self-harm",
        "selfharm",
        "hurt myself",
        "harm myself",
        "cut myself",
        "overdose",
    ]

    return any(
        word in text
        for word in crisis_words
    )


# =========================================================
# FALLBACK RESPONSE
# =========================================================

def fallback_response(
    message: str,
) -> str:

    text = message.lower().strip()

    if not text:

        return (
            "I'm here to listen. "
            "Tell me what's on your mind."
        )

    if detect_crisis(text):

        return (
            "I'm really sorry you're going through this. "
            "Your safety is important. If you may hurt yourself "
            "or are in immediate danger, please contact your local "
            "emergency service or go to the nearest emergency "
            "department. If possible, stay with someone you trust "
            "and tell them what you're experiencing."
        )

    if any(
        word in text
        for word in [
            "sad",
            "depressed",
            "unhappy",
            "low",
            "lonely",
        ]
    ):

        return (
            "I'm sorry you're feeling this way. "
            "You don't have to handle everything at once. "
            "Try taking a slow breath and focusing on one small "
            "thing you can do right now. If these feelings become "
            "difficult to manage, consider talking with someone "
            "you trust or a mental health professional."
        )

    if any(
        word in text
        for word in [
            "stress",
            "stressed",
            "pressure",
            "overwhelmed",
        ]
    ):

        return (
            "It sounds like you're dealing with a lot of pressure. "
            "Try taking a short break, slowing your breathing, "
            "and breaking the situation into smaller tasks. "
            "If the stress continues or starts affecting your "
            "daily life, talking with a qualified mental health "
            "professional may help."
        )

    if any(
        word in text
        for word in [
            "anxious",
            "anxiety",
            "worried",
            "panic",
            "nervous",
        ]
    ):

        return (
            "It sounds like you may be feeling anxious. "
            "Try taking a few slow breaths and grounding yourself "
            "by noticing things around you. If anxiety is frequent "
            "or interfering with your daily life, consider speaking "
            "with a mental health professional."
        )

    if any(
        word in text.split()
        for word in [
            "hello",
            "hi",
            "hey",
        ]
    ):

        return (
            "Hello! I'm MindSense AI. "
            "I'm here to listen and support you. "
            "How are you feeling today?"
        )

    return (
        "Thank you for sharing that with me. "
        "I'm here to listen. You can tell me more about "
        "what you're experiencing, and we can work through "
        "it one step at a time."
    )


# =========================================================
# GET LATEST ASSESSMENT
# =========================================================

def latest(
    db: Session,
    model,
    user_id: int,
):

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


# =========================================================
# BUILD WELLNESS CONTEXT
# =========================================================

def build_wellness_context(
    db: Session,
    user_id: int,
    message: str,
) -> str:

    # -----------------------------------------------------
    # Latest assessments
    # -----------------------------------------------------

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

    # -----------------------------------------------------
    # Current text sentiment
    # -----------------------------------------------------

    try:

        sentiment_result = analyze_sentiment(
            message
        )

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

    # -----------------------------------------------------
    # Facial emotion
    # -----------------------------------------------------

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

    # -----------------------------------------------------
    # Build context
    # -----------------------------------------------------

    context = f"""
RECENT WELLNESS CONTEXT

Current message sentiment:
- Sentiment: {sentiment}
- Confidence: {
    sentiment_confidence
    if sentiment_confidence is not None
    else "N/A"
}%

Recent visible facial-expression estimate:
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

PHQ-9 wellness check:
- Score: {
    phq.total_score
    if phq
    else "No assessment available"
}
- Severity: {
    phq.severity
    if phq
    else "No assessment available"
}

GAD-7 wellness check:
- Score: {
    gad.total_score
    if gad
    else "No assessment available"
}
- Severity: {
    gad.severity
    if gad
    else "No assessment available"
}

Sleep:
- Hours: {
    sleep.sleep_hours
    if sleep
    else "No assessment available"
}
- Sleep score: {
    sleep.sleep_score
    if sleep
    else "No assessment available"
}
- Sleep quality: {
    sleep.sleep_quality
    if sleep
    else "No assessment available"
}

Stress:
- Stress level: {
    stress.stress_level
    if stress
    else "No assessment available"
}
- Stress category: {
    stress.stress_category
    if stress
    else "No assessment available"
}

Exercise:
- Fitness score: {
    exercise.fitness_score
    if exercise
    else "No assessment available"
}

Social wellness:
- Social score: {
    social.social_score
    if social
    else "No assessment available"
}
"""

    return context


# =========================================================
# GEMINI CHAT
# =========================================================

def chat(
    message: str,
    db: Optional[Session] = None,
    user_id: Optional[int] = None,
    conversation_history: Optional[list] = None,
) -> dict:

    """
    Generate a personalized wellness response.

    The response uses:

    - Current user message
    - Text sentiment
    - PHQ-9
    - GAD-7
    - Sleep
    - Stress
    - Exercise
    - Social wellness
    - Recent facial-expression estimate

    Returns:

    {
        "reply": str,
        "is_crisis": bool
    }
    """

    # =====================================================
    # EMPTY MESSAGE
    # =====================================================

    if not message or not message.strip():

        return {
            "reply": (
                "I'm here to listen. "
                "Tell me what's on your mind."
            ),
            "is_crisis": False,
        }

    message = message.strip()

    # =====================================================
    # CRISIS
    # =====================================================

    is_crisis = detect_crisis(
        message
    )

    # =====================================================
    # GEMINI UNAVAILABLE
    # =====================================================

    if client is None:

        return {
            "reply": fallback_response(
                message
            ),
            "is_crisis": is_crisis,
        }

    try:

        # =================================================
        # WELLNESS CONTEXT
        # =================================================

        wellness_context = ""

        if db is not None and user_id is not None:

            try:

                wellness_context = (
                    build_wellness_context(
                        db=db,
                        user_id=user_id,
                        message=message,
                    )
                )

            except Exception as error:

                print(
                    f"Wellness context error: {error}"
                )

                wellness_context = """
RECENT WELLNESS CONTEXT

No additional wellness information is available.
"""

        else:

            wellness_context = """
RECENT WELLNESS CONTEXT

No additional wellness information is available.
"""

        # =================================================
        # GEMINI PROMPT
        # =================================================

        personalized_prompt = f"""
{SYSTEM_PROMPT}

You are now responding to a user in the MindSense AI
wellness chat.

Use the available wellness information to make your response
more relevant and personalized.

{wellness_context}

CURRENT USER MESSAGE:

{message}

PERSONALIZATION RULES:

1. Respond naturally to the user's current message first.

2. If relevant, connect the message with recent wellness
   patterns such as sleep, stress, exercise, social wellness,
   PHQ-9, GAD-7, sentiment, or visible facial expression.

3. Do not mention every available score in every response.
   Only mention information that is useful for the current
   conversation.

4. If sleep appears low and the user talks about tiredness,
   mention sleep habits.

5. If stress is elevated and the user talks about pressure,
   suggest practical stress-management strategies.

6. If anxiety-related questionnaire results are available,
   do not diagnose anxiety. Instead say that the wellness
   check-in suggests the user has reported elevated anxiety
   symptoms and that professional support may be useful.

7. If PHQ-9 information is available, do not diagnose
   depression. Treat it as a self-reflection/check-in result.

8. If sleep, exercise, or social wellness are strong, you may
   use them as positive habits the user can continue.

9. If different signals disagree, acknowledge that different
   signals can reflect different aspects of someone's current
   experience.

10. Never state that facial expression proves someone's
    emotional or mental state.

11. Never expose internal implementation details.

12. Do not overwhelm the user with data.

13. Prefer practical suggestions that the user can try now.

14. If the user appears to need professional support, gently
    encourage contacting a qualified professional.

15. If the current message indicates immediate danger,
    prioritize safety rather than wellness optimization.

Keep the response supportive, conversational, and reasonably
concise.
"""

        # =================================================
        # CONVERSATION CONTENT
        # =================================================

        contents = []

        if conversation_history:

            for item in conversation_history:

                if not isinstance(
                    item,
                    dict,
                ):
                    continue

                role = item.get(
                    "role",
                    "user",
                )

                content = item.get(
                    "content",
                    "",
                )

                if not content:
                    continue

                if role == "assistant":

                    role = "model"

                else:

                    role = "user"

                contents.append(
                    {
                        "role": role,
                        "parts": [
                            {
                                "text": str(
                                    content
                                )
                            }
                        ],
                    }
                )

        # -------------------------------------------------
        # Current message
        # -------------------------------------------------

        contents.append(
            {
                "role": "user",
                "parts": [
                    {
                        "text": personalized_prompt
                    }
                ],
            }
        )

        # =================================================
        # GEMINI REQUEST
        # =================================================

        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=contents,
            config={
                "temperature": 0.7,
            },
        )

        # =================================================
        # GEMINI RESPONSE
        # =================================================

        if response and getattr(
            response,
            "text",
            None,
        ):

            reply = response.text.strip()

            if reply:

                return {
                    "reply": reply,
                    "is_crisis": is_crisis,
                }

        # =================================================
        # EMPTY RESPONSE
        # =================================================

        return {
            "reply": fallback_response(
                message
            ),
            "is_crisis": is_crisis,
        }

    except Exception as error:

        print(
        f"[GEMINI ERROR] {type(error).__name__}: {error}"
        )

    answer = (
        "The AI service is temporarily unavailable. "
        "Your wellness data was not lost. "
        "Please try again in a moment."
    )