from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.schemas.multimodal import (
    MultimodalRequest,
    MultimodalResponse,
)

from app.services.multimodal_service import (
    generate_multimodal_response,
)


router = APIRouter(
    prefix="/multimodal",
    tags=["Multimodal AI"],
)


@router.post(
    "/analyze",
    response_model=MultimodalResponse,
)
def multimodal_analysis(
    request: MultimodalRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return generate_multimodal_response(
        db=db,
        user_id=current_user["user_id"],
        text=request.text,
    )