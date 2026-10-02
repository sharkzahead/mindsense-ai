from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse

from app.config.settings import settings


def normalize_phone(
    phone: str,
) -> str:

    phone = phone.strip()

    if phone.startswith("+"):

        return "+" + "".join(
            character
            for character in phone[1:]
            if character.isdigit()
        )

    digits = "".join(
        character
        for character in phone
        if character.isdigit()
    )

    return "+" + digits


def send_emergency_call(
    to_phone: str,
    contact_name: str,
) -> dict:

    try:

        if not settings.TWILIO_ACCOUNT_SID:

            return {
                "success": False,
                "error":
                    "TWILIO_ACCOUNT_SID is not configured",
            }

        if not settings.TWILIO_AUTH_TOKEN:

            return {
                "success": False,
                "error":
                    "TWILIO_AUTH_TOKEN is not configured",
            }

        if not settings.TWILIO_PHONE_NUMBER:

            return {
                "success": False,
                "error":
                    "TWILIO_PHONE_NUMBER is not configured",
            }

        client = Client(
            settings.TWILIO_ACCOUNT_SID,
            settings.TWILIO_AUTH_TOKEN,
        )

        phone = normalize_phone(
            to_phone,
        )

        response = VoiceResponse()

        response.say(
            (
                f"Hello {contact_name}. "
                "This is an emergency notification from MindSense AI. "
                "A safety concern may have been detected for your "
                "trusted contact. "
                "Please check on them as soon as possible. "
                "Please contact them directly and help them reach "
                "appropriate human support."
            ),
            language="en-US",
        )

        response.pause(
            length=1,
        )

        response.say(
            (
                "If immediate danger is suspected, "
                "contact your local emergency service."
            ),
            language="en-US",
        )

        call = client.calls.create(
            to=phone,
            from_=settings.TWILIO_PHONE_NUMBER,
            twiml=str(response),
        )

        print(
            f"Emergency call queued successfully "
            f"for {contact_name}: {call.sid}"
        )

        return {
            "success": True,
            "sid": call.sid,
        }

    except Exception as error:

        print(
            f"Emergency call failed for "
            f"{contact_name}: {error}"
        )

        return {
            "success": False,
            "error": str(error),
        }