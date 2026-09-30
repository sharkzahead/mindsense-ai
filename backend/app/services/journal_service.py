from sqlalchemy.orm import Session

from app.models.journal import JournalEntry
from app.schemas.journal import JournalCreate

from app.ai.gemini import client


import json

from app.ai.gemini import client


def analyze_journal(content: str):
    prompt = f"""
You are MindSense AI.

Analyze the following journal entry.

Return ONLY valid JSON in this format:

{{
  "mood": "Happy",
  "summary": "Short summary in 2-3 sentences."
}}

Journal Entry:
{content}
"""

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
    )

    text = response.text or ""

    try:
        data = json.loads(text)
        mood = data.get("mood", "Unknown")
        summary = data.get("summary", "No summary generated.")
    except Exception:
        mood = "Unknown"
        summary = text

    return mood, summary


def create_journal(
    db: Session,
    user_id: int,
    data: JournalCreate,
):

    mood, summary = analyze_journal(data.content)

    journal = JournalEntry(
        user_id=user_id,
        content=data.content,
        mood=mood,
        ai_summary=summary,
    )

    db.add(journal)
    db.commit()
    db.refresh(journal)

    return journal


def get_history(
    db: Session,
    user_id: int,
):
    return (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == user_id)
        .order_by(JournalEntry.id.desc())
        .all()
    )

def get_mood_summary(db: Session, user_id: int):

    journals = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == user_id)
        .all()
    )

    mood_count = {}

    for journal in journals:

        mood = journal.mood

        mood_count[mood] = mood_count.get(mood, 0) + 1

    return mood_count