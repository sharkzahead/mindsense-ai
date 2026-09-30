import re


# ============================================================
# CRISIS PATTERNS
# ============================================================

CRISIS_PATTERNS = [
    # Suicide / ending life
    r"\bkill myself\b",
    r"\bkill me\b",
    r"\bend my life\b",
    r"\bend it all\b",
    r"\bend my suffering\b",
    r"\btake my own life\b",
    r"\bmy own life\b",

    # Suicide terms
    r"\bsuicide\b",
    r"\bsuicidal\b",
    r"\bsuicidal thoughts?\b",
    r"\bsuicidal ideation\b",

    # Wanting to die
    r"\bwant to die\b",
    r"\bwish i were dead\b",
    r"\bwish i was dead\b",
    r"\bwish i were not alive\b",
    r"\bwish i wasn't alive\b",
    r"\bwish i was not alive\b",
    r"\bbetter off dead\b",

    # Not wanting to live
    r"\bi don't want to live anymore\b",
    r"\bi do not want to live anymore\b",
    r"\bi dont want to live anymore\b",
    r"\bi no longer want to live\b",
    r"\bi don't want to be alive anymore\b",
    r"\bi do not want to be alive anymore\b",
    r"\bi dont want to be alive anymore\b",

    # Self-harm
    r"\bhurt myself\b",
    r"\bharm myself\b",
    r"\bself[- ]harm\b",
    r"\bself[- ]harming\b",
    r"\bcut myself\b",

    # Severe hopelessness / inability to continue
    r"\bcan't go on\b",
    r"\bcannot go on\b",
    r"\bno reason to live\b",
    r"\bno reason for living\b",
    r"\blife isn't worth living\b",
    r"\blife is not worth living\b",
]


# ============================================================
# CRISIS DETECTION
# ============================================================

def detect_crisis(text: str) -> bool:
    """
    Deterministic crisis detector.

    This is the primary safety trigger for automatic
    emergency notifications.

    The ML crisis-risk model is an additional screening
    signal and should not replace this detector.
    """

    if not text:
        return False

    cleaned_text = text.strip().lower()

    for pattern in CRISIS_PATTERNS:
        if re.search(pattern, cleaned_text):
            return True

    return False


# ============================================================
# CRISIS RESPONSE
# ============================================================

def get_crisis_response() -> str:
    return """
I'm really sorry you're going through something this heavy.

Because what you've said may involve your immediate safety,
please don't stay alone with this right now.

If you are in immediate danger or think you may hurt yourself,
contact your local emergency service now or go to the nearest
emergency department.

Please also reach out to someone you trust and ask them to stay
with you or help you get support.

You deserve immediate, human support with this, and you do not
have to handle it alone.
""".strip()