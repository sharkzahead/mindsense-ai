from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.schemas.sleep import SleepCreate, SleepResponse
from app.services.sleep_service import (
    save_sleep,
    get_sleep_history,
)

router = APIRouter(
    prefix="/questionnaire",
    tags=["Sleep Assessment"],
)


@router.post("/sleep", response_model=SleepResponse)
def submit_sleep(
    data: SleepCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return save_sleep(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get("/sleep/history", response_model=List[SleepResponse])
def sleep_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_sleep_history(
        db=db,
        user_id=current_user["user_id"],
    )