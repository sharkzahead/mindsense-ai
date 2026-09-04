from pydantic import BaseModel


class AssessmentSummary(BaseModel):
    score: int
    severity: str


class DashboardSummary(BaseModel):
    latest_phq9: AssessmentSummary | None = None
    latest_gad7: AssessmentSummary | None = None
    risk_level: str