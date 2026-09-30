from sqlalchemy.orm import Session

from app.models.chat import ChatMessage


def save_message(
    db: Session,
    user_id: int,
    role: str,
    message: str,
):
    chat = ChatMessage(
        user_id=user_id,
        role=role,
        message=message,
    )

    db.add(chat)
    db.commit()
    db.refresh(chat)

    return chat


def get_recent_messages(
    db: Session,
    user_id: int,
    limit: int = 20,
):
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == user_id)
        .order_by(ChatMessage.id.desc())
        .limit(limit)
        .all()[::-1]
    )


def get_chat_history(
    db: Session,
    user_id: int,
):
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == user_id)
        .order_by(ChatMessage.id.asc())
        .all()
    )