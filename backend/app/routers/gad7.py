from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.schemas.gad7 import GAD7Create, GAD7Response
from app.services.gad7_service import save_gad7, get_gad7_history

router = APIRouter(
    prefix="/questionnaire",
    tags=["Questionnaire"],
)


@router.post("/gad7", response_model=GAD7Response)
def submit_gad7(
    data: GAD7Create,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return save_gad7(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get("/gad7/history", response_model=List[GAD7Response])
def gad7_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_gad7_history(
        db=db,
        user_id=current_user["user_id"],
    )