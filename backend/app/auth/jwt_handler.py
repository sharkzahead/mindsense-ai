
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


# ========================================================
