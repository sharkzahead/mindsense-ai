import os
from datetime import datetime, timedelta, timezone

from jose import jwt, JWTError


# ============================================================
# JWT CONFIGURATION
# ============================================================

SECRET_KEY = os.getenv(
    "JWT_SECRET_KEY",
    "mindsense-ai-dev-secret",
)

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 60


# ============================================================
# CREATE ACCESS TOKEN
# ============================================================

def create_access_token(data: dict):
    """
    Create a JWT access token.

    Example:

        create_access_token({
            "user_id": user.id,
            "email": user.email
        })
    """

    to_encode = data.copy()

    expire = (
        datetime.now(timezone.utc)
        + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    to_encode.update({
        "exp": expire
    })

    encoded_jwt = jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

    return encoded_jwt


# ============================================================
# VERIFY ACCESS TOKEN
# ============================================================

def verify_token(token: str):
    """
    Decode and verify JWT token.

    Raises JWTError when:
    - token is invalid
    - token is expired
    - signature is invalid
    """

    payload = jwt.decode(
        token,
        SECRET_KEY,
        algorithms=[ALGORITHM],
    )

    return payload