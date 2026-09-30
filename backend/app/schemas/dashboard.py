from pydantic import BaseModel


class DashboardResponse(BaseModel):
    latest_phq9: int | None
    latest_gad7: int | None
    latest_sleep_score: int | None
    latest_stress_level: int | None
    latest_exercise_score: int | None
    latest_social_score: int | None

    mood_summary: dict[str, int]


class HistoryPoint(BaseModel):
    date: str
    score: int | float


class DashboardHistoryResponse(BaseModel):
    phq9: list[HistoryPoint]
    gad7: list[HistoryPoint]
    sleep: list[HistoryPoint]
    stress: list[HistoryPoint]
    exercise: list[HistoryPoint]
    social: list[HistoryPoint]