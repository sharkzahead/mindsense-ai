from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.schemas.questionnaire import PHQ9Create, PHQ9Response
from app.services.questionnaire_service import (
    save_phq9,
    get_phq9_history,
)

router = APIRouter(
    prefix="/questionnaire",
    tags=["Questionnaire"],
)


@router.post("/phq9", response_model=PHQ9Response)
def submit_phq9(
    data: PHQ9Create,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return save_phq9(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get("/phq9/history", response_model=List[PHQ9Response])
def phq9_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_phq9_history(
        user_id=current_user["user_id"],
        db=db,
    )