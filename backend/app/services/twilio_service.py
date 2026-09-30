import json

from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse

from app.config.settings import settings


def get_twilio_client() -> Client:
    return Client(
        settings.TWILIO_ACCOUNT_SID,
        settings.TWILIO_AUTH_TOKEN,
    )


def normalize_phone(phone: str) -> str:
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

    return digits


def send_emergency_call(
    phone: str,
    contact_name: str,
) -> str:

    """
    Place an emergency phone call using custom TwiML.
    """

    client = get_twilio_client()

    phone = normalize_phone(phone)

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
            "This automated message is provided for emergency "
            "notification purposes. "
            "If immediate danger is suspected, contact your "
            "local emergency service."
        ),
        language="en-US",
    )

    call = client.calls.create(
        to=phone,
        from_=settings.TWILIO_PHONE_NUMBER,
        twiml=str(response),
    )

    return call.sid


def send_emergency_whatsapp(
    phone: str,
    contact_name: str,
    tracking_url: str | None = None,
) -> str:

    """
    Send the emergency WhatsApp notification.

    When the approved location Content SID is configured
    and a tracking URL exists, the tracking URL is passed
    as template variable {{1}}.

    Otherwise the normal WhatsApp template is used.
    """

    client = get_twilio_client()

    phone = normalize_phone(phone)

    location_content_sid = getattr(
        settings,
        "TWILIO_WHATSAPP_LOCATION_CONTENT_SID",
        "",
    )

    # ------------------------------------------------------
    # LOCATION TEMPLATE
    # ------------------------------------------------------

    if (
        tracking_url
        and location_content_sid
    ):

        message = client.messages.create(
            from_=settings.TWILIO_WHATSAPP_FROM,
            to=f"whatsapp:{phone}",
            content_sid=location_content_sid,
            content_variables=json.dumps(
                {
                    "1": tracking_url,
                }
            ),
        )

        return message.sid

    # ------------------------------------------------------
    # FALLBACK TEMPLATE
    # ------------------------------------------------------

    message = client.messages.create(
        from_=settings.TWILIO_WHATSAPP_FROM,
        to=f"whatsapp:{phone}",
        content_sid=settings.TWILIO_WHATSAPP_CONTENT_SID,
    )

    return message.sid