from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.schemas.chat import ChatHistoryResponse
from app.services.chat_service import get_chat_history


router = APIRouter(
    prefix="/ai",
    tags=["AI Assistant"],
)


@router.get(
    "/history",
    response_model=list[ChatHistoryResponse],
)
def history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_chat_history(
        db=db,
        user_id=current_user["user_id"],
    )