from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.schemas.dashboard import (
    DashboardResponse,
    DashboardHistoryResponse,
)

from app.services.dashboard_service import (
    dashboard,
    get_dashboard_history,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "",
    response_model=DashboardResponse,
)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return dashboard(
        db=db,
        user_id=current_user["user_id"],
    )


@router.get(
    "/history",
    response_model=DashboardHistoryResponse,
)
def dashboard_history(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_dashboard_history(
        db=db,
        user_id=current_user["user_id"],
    )