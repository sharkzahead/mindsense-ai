from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import Base, engine

# Import models so SQLAlchemy creates the tables
from app.models import User
from app.models import questionnaire
from app.models import gad7
from app.models import sleep
from app.models import stress
from app.models import exercise
from app.models import social
from app.models import chat
from app.models import journal
from app.models.emergency_contact import EmergencyContact
from app.routers.emergency_settings import router as emergency_settings_router
from app.models.emergency_notification import EmergencyNotification


# Import routers
from app.routers.auth import router as auth_router
from app.routers import questionnaire
from app.routers import gad7
from app.routers import dashboard
from app.routers import sleep as sleep_router
from app.routers import stress as stress_router
from app.routers import exercise as exercise_router
from app.routers import social as social_router
from app.routers import ai as ai_router
from app.routers import journal
from app.routers import chat
from app.routers.sentiment import router as sentiment_router
from app.routers.multimodal import router as multimodal_router
from app.routers.emotion import router as emotion_router
from app.routers.emergency_contacts import (
    router as emergency_contacts_router,
)
from app.routers.emergency_notifications import (
    router as emergency_notifications_router,
)

from app.routers.emergency_tracking import router as emergency_tracking_router
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MindSense AI API",
    description="Backend API for the MindSense AI wellness assistant.",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://mindsense-ai-sigma.vercel.app",
        "https://mindsense-ez3dxdiuy-sharkkk1.vercel.app",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(questionnaire.router)
app.include_router(gad7.router)
app.include_router(dashboard.router)
app.include_router(sleep_router.router)
app.include_router(stress_router.router)
app.include_router(exercise_router.router)
app.include_router(social_router.router)
app.include_router(ai_router.router)
app.include_router(journal.router)
app.include_router(chat.router)
app.include_router(sentiment_router)
app.include_router(multimodal_router)
app.include_router(emergency_contacts_router)
app.include_router(emergency_settings_router)
app.include_router(emergency_notifications_router)
app.include_router(emergency_tracking_router)
app.include_router(emotion_router)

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