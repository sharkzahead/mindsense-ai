from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.services.journal_service import (
    create_journal,
    get_history,
    get_mood_summary,
)

from app.schemas.journal import (
    JournalCreate,
    JournalResponse,
)

from app.services.journal_service import (
    create_journal,
    get_history,
)

router = APIRouter(
    prefix="/journal",
    tags=["Mood Journal"],
)


@router.post(
    "",
    response_model=JournalResponse,
)
def create_entry(
    data: JournalCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    return create_journal(
        db=db,
        user_id=current_user["user_id"],
        data=data,
    )


@router.get(
    "",
    response_model=list[JournalResponse],
)
def history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    return get_history(
        db=db,
        user_id=current_user["user_id"],
    )

@router.get("/summary")
def mood_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    return get_mood_summary(
        db,
        current_user["user_id"],
    )