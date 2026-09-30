from app.services.twilio_service import send_emergency_whatsapp


PHONE = "+919663094111"


print("Testing Twilio WhatsApp...")

message_sid = send_emergency_whatsapp(
    phone=PHONE,
    contact_name="Test Contact",
)

print("Message SID:", message_sid)
