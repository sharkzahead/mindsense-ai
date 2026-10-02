from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User

from app.services.multimodal_service import (
    generate_multimodal_response
)


router = APIRouter(
    prefix="/ai",
    tags=["AI"]
)


# ============================================================
# REQUEST MODEL
# ============================================================

class ChatRequest(BaseModel):
    message: str


# ============================================================
# CHAT WITH AI
# ============================================================

@router.post("/chat")
def chat_with_ai(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # Make sure user is active
    if not current_user.is_active:
        raise HTTPException(
            status_code=403,
            detail="User account is inactive",
        )

    # Get logged-in user's database ID
    user_id = current_user.id

    # Generate personalized response
    result = generate_multimodal_response(
        db=db,
        user_id=user_id,
        text=request.message,
    )

    return result