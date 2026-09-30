from pathlib import Path

import joblib


BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_DIR = BASE_DIR / "models" / "crisis_risk"

MODEL_PATH = MODEL_DIR / "crisis_risk_model.joblib"
VECTORIZER_PATH = MODEL_DIR / "crisis_risk_vectorizer.joblib"


_model = None
_vectorizer = None


def load_crisis_model():
    global _model
    global _vectorizer

    if _model is None or _vectorizer is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Crisis model not found: {MODEL_PATH}"
            )

        if not VECTORIZER_PATH.exists():
            raise FileNotFoundError(
                f"Crisis vectorizer not found: {VECTORIZER_PATH}"
            )

        _model = joblib.load(MODEL_PATH)
        _vectorizer = joblib.load(VECTORIZER_PATH)


def analyze_crisis_risk(text: str) -> dict:
    """
    Predict crisis-related text risk.

    This is an additional screening signal.
    It is not a diagnosis and should not be used
    as the only basis for emergency intervention.
    """

    load_crisis_model()

    cleaned_text = text.strip()

    if not cleaned_text:
        return {
            "risk_label": "low",
            "risk_probability": 0.0,
        }

    features = _vectorizer.transform(
        [cleaned_text]
    )

    probability = float(
        _model.predict_proba(features)[0][1]
    )

    if probability >= 0.80:
        label = "high"

    elif probability >= 0.50:
        label = "moderate"

    else:
        label = "low"

    return {
        "risk_label": label,
        "risk_probability": round(
            probability * 100,
            2,
        ),
    }