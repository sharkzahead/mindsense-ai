from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.models.emotion import EmotionAssessment
from app.schemas.emotion import (
    EmotionHistoryItem,
    EmotionResponse,
)
from app.services.facial_emotion import analyze_facial_emotion


router = APIRouter(
    prefix="/emotion",
    tags=["Facial Emotion"],
)


@router.post(
    "/analyze",
    response_model=EmotionResponse,
)
async def analyze_emotion(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    allowed_types = {
        "image/jpeg",
        "image/png",
        "image/webp",
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG, PNG, and WEBP images are allowed.",
        )

    try:
        image_bytes = await file.read()

        if not image_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty.",
            )

        result = analyze_facial_emotion(image_bytes)

        emotions = result["all_emotions"]

        record = EmotionAssessment(
            user_id=current_user["user_id"],
            emotion=result["emotion"],
            confidence=result["confidence"],
            angry=emotions.get("angry"),
            disgust=emotions.get("disgust"),
            fear=emotions.get("fear"),
            happy=emotions.get("happy"),
            sad=emotions.get("sad"),
            surprise=emotions.get("surprise"),
            neutral=emotions.get("neutral"),
        )

        db.add(record)
        db.commit()

        return result

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except HTTPException:
        raise

    except Exception as exc:
        db.rollback()

        print("Facial emotion analysis error:", exc)

        raise HTTPException(
            status_code=500,
            detail="Unable to analyze the facial expression.",
        )


@router.get(
    "/history",
    response_model=list[EmotionHistoryItem],
)
def emotion_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return (
        db.query(EmotionAssessment)
        .filter(
            EmotionAssessment.user_id
            == current_user["user_id"]
        )
        .order_by(EmotionAssessment.id.desc())
        .all()
    )