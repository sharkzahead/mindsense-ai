from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.schemas.stress import StressCreate, StressResponse
from app.services.stress_service import (
    save_stress,
    get_stress_history,
)

router = APIRouter(
    prefix="/questionnaire",
    tags=["Stress Assessment"],
)


@router.post("/stress", response_model=StressResponse)
def submit_stress(
    data: StressCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return save_stress(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get("/stress/history", response_model=List[StressResponse])
def stress_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_stress_history(
        db=db,
        user_id=current_user["user_id"],
    )