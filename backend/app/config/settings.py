from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int

    GEMINI_API_KEY: str

    TWILIO_ACCOUNT_SID: str=""
    TWILIO_AUTH_TOKEN: str=""
    TWILIO_PHONE_NUMBER: str=""
    TWILIO_WHATSAPP_FROM: str=""
    TWILIO_WHATSAPP_CONTENT_SID: str=""

    EMERGENCY_AUTO_ALERTS: bool = False
    EMERGENCY_ALERT_COOLDOWN_MINUTES: int = 30

    FRONTEND_BASE_URL: str = "https://mindsense-ai-sigma.vercel.app"
    TWILIO_WHATSAPP_LOCATION_CONTENT_SID: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()