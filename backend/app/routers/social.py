from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db
from app.schemas.social import SocialCreate, SocialResponse
from app.services.social_service import (
    save_social,
    get_social_history,
)

router = APIRouter(
    prefix="/questionnaire",
    tags=["Social Assessment"],
)


@router.post("/social", response_model=SocialResponse)
def submit_social(
    data: SocialCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return save_social(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get(
    "/social/history",
    response_model=List[SocialResponse],
)
def social_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_social_history(
        db=db,
        user_id=current_user["user_id"],
    )