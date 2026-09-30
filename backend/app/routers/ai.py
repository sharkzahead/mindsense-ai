from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.schemas.ai import (
    ChatRequest,
    ChatResponse,
)

from app.ai.chatbot import chat


router = APIRouter(
    prefix="/ai",
    tags=["AI Assistant"],
)


@router.post(
    "/chat",
    response_model=ChatResponse,
)
def chat_with_ai(
    data: ChatRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    result = chat(
        db=db,
        user_id=current_user["user_id"],
        message=data.message,
    )

    return ChatResponse(
        reply=result["reply"],
        is_crisis=result["is_crisis"],
    )