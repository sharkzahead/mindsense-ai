from twilio.rest import Client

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


def send_sms(
    to_phone: str,
    message: str,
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

        sms = client.messages.create(
            body=message,
            from_=settings.TWILIO_PHONE_NUMBER,
            to=phone,
        )

        print(
            f"Emergency SMS created for "
            f"{phone}: {sms.sid}"
        )

        print(
            f"Initial Twilio SMS status: "
            f"{sms.status}"
        )

        return {
            "success": True,
            "sid": sms.sid,
            "status": sms.status,
        }

    except Exception as error:

        print(
            f"Emergency SMS failed for "
            f"{to_phone}: {error}"
        )

        return {
            "success": False,
            "error": str(error),
        }