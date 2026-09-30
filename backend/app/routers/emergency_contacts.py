from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database.connection import get_db

from app.models.emergency_contact import (
    EmergencyContact,
)

from app.schemas.emergency_contact import (
    EmergencyContactCreate,
    EmergencyContactUpdate,
    EmergencyContactResponse,
)


router = APIRouter(
    prefix="/emergency-contacts",
    tags=["Emergency Contacts"],
)


@router.get(
    "",
    response_model=list[EmergencyContactResponse],
)
def get_contacts(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return (
        db.query(EmergencyContact)
        .filter(
            EmergencyContact.user_id
            == current_user["user_id"]
        )
        .order_by(EmergencyContact.id.asc())
        .all()
    )


@router.post(
    "",
    response_model=EmergencyContactResponse,
)
def create_contact(
    contact: EmergencyContactCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_id = current_user["user_id"]

    existing_count = (
        db.query(EmergencyContact)
        .filter(
            EmergencyContact.user_id == user_id
        )
        .count()
    )

    if existing_count >= 3:
        raise HTTPException(
            status_code=400,
            detail="You can save up to 3 emergency contacts.",
        )

    new_contact = EmergencyContact(
        user_id=user_id,
        name=contact.name.strip(),
        phone=contact.phone.strip(),
        relationship=(
            contact.relationship.strip()
            if contact.relationship
            else None
        ),
    )

    db.add(new_contact)
    db.commit()
    db.refresh(new_contact)

    return new_contact


@router.put(
    "/{contact_id}",
    response_model=EmergencyContactResponse,
)
def update_contact(
    contact_id: int,
    contact: EmergencyContactUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_id = current_user["user_id"]

    existing = (
        db.query(EmergencyContact)
        .filter(
            EmergencyContact.id == contact_id,
            EmergencyContact.user_id == user_id,
        )
        .first()
    )

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Emergency contact not found.",
        )

    existing.name = contact.name.strip()
    existing.phone = contact.phone.strip()
    existing.relationship = (
        contact.relationship.strip()
        if contact.relationship
        else None
    )

    db.commit()
    db.refresh(existing)

    return existing


@router.delete(
    "/{contact_id}",
)
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    user_id = current_user["user_id"]

    existing = (
        db.query(EmergencyContact)
        .filter(
            EmergencyContact.id == contact_id,
            EmergencyContact.user_id == user_id,
        )
        .first()
    )

    if not existing:
        raise HTTPException(
            status_code=404,
            detail="Emergency contact not found.",
        )

    db.delete(existing)
    db.commit()

    return {
        "message": "Emergency contact deleted successfully."
    }