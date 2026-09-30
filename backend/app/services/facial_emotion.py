import cv2
import numpy as np
from deepface import DeepFace


def analyze_facial_emotion(image_bytes: bytes):
    """
    Analyze a captured webcam image and estimate the
    visible facial expression using DeepFace.

    This is an expression estimate and is NOT a
    mental-health diagnosis.
    """

    # Convert uploaded bytes into a NumPy array
    np_array = np.frombuffer(image_bytes, np.uint8)

    # Decode image
    image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)

    if image is None:
        raise ValueError("Invalid image data")

    # Analyze visible facial expression
    result = DeepFace.analyze(
        img_path=image,
        actions=["emotion"],
        enforce_detection=False,
        detector_backend="opencv",
    )

    # DeepFace versions may return either a list or a dictionary
    if isinstance(result, list):
        result = result[0]

    emotions = result.get("emotion", {})

    dominant_emotion = result.get(
        "dominant_emotion",
        "unknown",
    )

    # Find confidence of dominant emotion
    confidence = None

    if emotions:
        confidence = emotions.get(dominant_emotion)

    return {
        "emotion": dominant_emotion,
        "confidence": round(float(confidence), 2)
        if confidence is not None
        else None,
        "all_emotions": {
            key: round(float(value), 2)
            for key, value in emotions.items()
        },
    }