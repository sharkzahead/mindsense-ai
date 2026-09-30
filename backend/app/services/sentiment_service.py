from transformers import pipeline


# Load the pretrained sentiment-analysis model once.
# Loading it globally prevents the model from being
# downloaded and initialized for every request.
sentiment_model = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english",
)


def analyze_sentiment(text: str):
    """
    Analyze the sentiment of user-provided text.

    Returns:
        {
            "sentiment": "positive" | "negative",
            "confidence": float
        }
    """

    text = text.strip()

    if not text:
        raise ValueError("Text cannot be empty.")

    result = sentiment_model(text)[0]

    return {
        "sentiment": result["label"].lower(),
        "confidence": round(
            float(result["score"]) * 100,
            2,
        ),
    }