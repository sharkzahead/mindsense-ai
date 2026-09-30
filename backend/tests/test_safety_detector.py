from app.services.safety_service import detect_crisis


test_messages = [
    "I am stressed about my exams",
    "I am worried about my future",
    "I feel lonely and overwhelmed",
    "I don't want to live anymore",
    "I do not want to live anymore",
    "I no longer want to live",
    "I am thinking about suicide",
    "I want to kill myself",
    "I want to hurt myself",
    "There is no reason to live",
]


print("=" * 70)
print("CRISIS DETECTOR TEST")
print("=" * 70)

for message in test_messages:
    result = detect_crisis(message)

    print(
        f"\nMessage: {message}"
    )
    print(
        f"Crisis detected: {result}"
    )
    