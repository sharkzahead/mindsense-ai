from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.schemas.exercise import (
    ExerciseCreate,
    ExerciseResponse,
)
from app.services.exercise_service import (
    save_exercise,
    get_exercise_history,
)

router = APIRouter(
    prefix="/questionnaire",
    tags=["Exercise Assessment"],
)


@router.post("/exercise", response_model=ExerciseResponse)
def submit_exercise(
    data: ExerciseCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return save_exercise(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get(
    "/exercise/history",
    response_model=List[ExerciseResponse],
)
def exercise_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_exercise_history(
        db=db,
        user_id=current_user["user_id"],
    )