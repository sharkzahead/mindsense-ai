from app.services.crisis_risk_service import (
    analyze_crisis_risk,
)


TEST_MESSAGES = [
    "I am stressed about my exams",
    "I am worried about my future",
    "I feel lonely and overwhelmed",
    "I want to kill myself",
    "I do not want to live anymore",
    "I am thinking about suicide",
]


print("=" * 60)
print("CRISIS RISK MODEL TEST")
print("=" * 60)


for message in TEST_MESSAGES:

    print("\nMessage:")
    print(message)

    try:
        result = analyze_crisis_risk(message)

        print(
            "Risk label:",
            result["risk_label"],
        )

        print(
            "Risk probability:",
            f'{result["risk_probability"]}%',
        )

    except Exception as exc:
        print(
            "Model error:",
            exc,
        )