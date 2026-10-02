from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.user import User
from app.auth.jwt_handler import verify_token


# ============================================================
# OAUTH2 CONFIGURATION
# ============================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)


# ============================================================
# GET CURRENT AUTHENTICATED USER
# ============================================================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    try:
        # ----------------------------------------------------
        # VERIFY JWT TOKEN
        # ----------------------------------------------------

        payload = verify_token(token)

        print("JWT PAYLOAD:", payload)

        # ----------------------------------------------------
        # GET USER ID
        #
        # Your login creates the token using:
        #
        # {
        #     "user_id": user.id,
        #     "email": user.email
        # }
        #
        # Therefore we MUST read "user_id" here.
        # ----------------------------------------------------

        user_id = payload.get("user_id")

        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: user_id missing",
            )

        # ----------------------------------------------------
        # CONVERT USER ID TO INTEGER
        # ----------------------------------------------------

        try:
            user_id = int(user_id)

        except (TypeError, ValueError):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid user ID in token",
            )

        # ----------------------------------------------------
        # FIND USER IN DATABASE
        # ----------------------------------------------------

        user = (
            db.query(User)
            .filter(User.id == user_id)
            .first()
        )

        # ----------------------------------------------------
        # USER NOT FOUND
        # ----------------------------------------------------

        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
            )

        # ----------------------------------------------------
        # OPTIONAL: CHECK USER ACTIVE STATUS
        # ----------------------------------------------------

        if hasattr(user, "is_active") and not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User account is inactive",
            )

        # ----------------------------------------------------
        # RETURN USER OBJECT
        # ----------------------------------------------------

        return user

    except HTTPException:
        # Do NOT convert our own HTTPException
        # into "Invalid or expired token".
        raise

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    except Exception as exc:
        print(
            "get_current_user error:",
            repr(exc),
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unable to authenticate user",
        )