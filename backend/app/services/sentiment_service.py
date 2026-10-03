
import json

from google import genai

from app.config.settings import settings


# Gemini client
client = genai.Client(
    api_key=settings.GEMINI_API_KEY
)


def analyze_sentiment(text: str):
    """
    Analyze the sentiment of user-provided text using Gemini.

    Returns:
        {
            "sentiment": "positive" | "negative" | "neutral",
            "confidence": float
        }
    """

    text = text.strip()

    if not text:
        raise ValueError("Text cannot be empty.")

    prompt = f"""
Analyze the sentiment of the following text.

Return ONLY valid JSON.
Do not include markdown, explanations, or code fences.

Use exactly this format:

{{
    "sentiment": "positive",
    "confidence": 95.0
}}

Rules:
- sentiment must be exactly one of:
  - positive
  - negative
  - neutral
- confidence must be a number between 0 and 100.

Text:
{text}
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt,
        )

        result_text = response.text.strip()

        # Remove markdown code fences if Gemini happens to return them
        if result_text.startswith("```"):
            result_text = result_text.replace("```json", "")
            result_text = result_text.replace("```", "")
            result_text = result_text.strip()

        result = json.loads(result_text)

        sentiment = str(
            result.get("sentiment", "")
        ).lower()

        confidence = float(
            result.get("confidence", 0)
        )

        if sentiment not in {
            "positive",
            "negative",
            "neutral",
        }:
            raise ValueError(
                "Invalid sentiment returned by AI."
            )

        confidence = max(
            0.0,
            min(100.0, confidence)
        )

        return {
            "sentiment": sentiment,
            "confidence": round(
                confidence,
                2,
            ),
        }

    except json.JSONDecodeError:
        raise ValueError(
            "Invalid sentiment response from AI."
        )

    except Exception as exc:
        print(
            "Gemini sentiment analysis error:",
            exc,
        )

        raise ValueError(
            "Unable to analyze sentiment."
        )