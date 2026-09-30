from fastapi import APIRouter, HTTPException

from app.schemas.sentiment import (
    SentimentRequest,
    SentimentResponse,
)
from app.services.sentiment_service import analyze_sentiment


router = APIRouter(
    prefix="/sentiment",
    tags=["Text Sentiment"],
)


@router.post(
    "/analyze",
    response_model=SentimentResponse,
)
def analyze_text_sentiment(
    request: SentimentRequest,
):
    try:
        result = analyze_sentiment(
            request.text
        )

        return result

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception as exc:
        print(
            "Sentiment analysis error:",
            exc,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to analyze the text.",
        )