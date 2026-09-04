from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate

from app.auth.hash import hash_password, verify_password
from app.auth.jwt_handler import create_access_token


def create_user(db: Session, user: UserCreate):

    existing = db.query(User).filter(User.email == user.email).first()

    if existing:
        return None

    new_user = User(
        full_name=user.full_name,
        email=user.email,
        hashed_password=hash_password(user.password),
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


def authenticate_user(email: str, password: str, db: Session):

    user = db.query(User).filter(User.email == email).first()

    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    access_token = create_access_token(
        data={
            "user_id": user.id,
            "email": user.email,
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }