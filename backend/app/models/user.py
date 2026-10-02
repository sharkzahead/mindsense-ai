from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
)

from sqlalchemy.sql import func

from app.database.connection import Base


class User(Base):

    __tablename__ = "users"

    # ---------------------------------------------------------
    # Primary key
    # ---------------------------------------------------------

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    # ---------------------------------------------------------
    # User name
    # ---------------------------------------------------------

    full_name = Column(
        String(100),
        nullable=False,
    )

    # ---------------------------------------------------------
    # Email
    # ---------------------------------------------------------

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )

    # ---------------------------------------------------------
    # Password
    # ---------------------------------------------------------

    hashed_password = Column(
        String(255),
        nullable=False,
    )

    # ---------------------------------------------------------
    # Account status
    # ---------------------------------------------------------

    is_active = Column(
        Boolean,
        default=True,
    )

    # ---------------------------------------------------------
    # Account creation time
    # ---------------------------------------------------------

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )