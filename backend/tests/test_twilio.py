from twilio.rest import Client
from app.config.settings import settings


TO_PHONE = "+919663094111"
FROM_PHONE = "+17372212163"


client = Client(
    settings.TWILIO_ACCOUNT_SID,
    settings.TWILIO_AUTH_TOKEN,
)

print("Testing Twilio trial phone call...")

call = client.calls.create(
    to=TO_PHONE,
    from_=FROM_PHONE,
    url="https://webhooks.twilio.com/v1/Voice/Template/voice_text_to_speech",
)

print("Call SID:", call.sid)
print("Call status:", call.status)