from fastapi import FastAPI

from app.database.connection import Base, engine
from app.models import User
from app.routers.auth import router as auth_router
from app.models import questionnaire
from app.routers import questionnaire
from app.models import gad7
from app.routers import gad7
from app.routers import dashboard

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MindSense AI API",
    description="Backend API for the MindSense AI wellness assistant.",
    version="1.0.0",
)

app.include_router(auth_router)
app.include_router(questionnaire.router)  # <-- Add this
app.include_router(gad7.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {
        "message": "MindSense AI Backend Running",
        "status": "success",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }