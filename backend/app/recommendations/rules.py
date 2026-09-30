def generate_recommendations(phq9_score: int | None, gad7_score: int | None):
    recommendations = []

    # PHQ-9 recommendations
    if phq9_score is not None:
        if phq9_score >= 20:
            recommendations.append(
                "Consider scheduling an appointment with a mental health professional."
            )
            recommendations.append(
                "Reach out to a trusted friend or family member."
            )
        elif phq9_score >= 10:
            recommendations.append(
                "Maintain a daily routine and monitor your mood."
            )
        else:
            recommendations.append(
                "Continue healthy habits and regular self-care."
            )

    # GAD-7 recommendations
    if gad7_score is not None:
        if gad7_score >= 15:
            recommendations.append(
                "Practice deep breathing or mindfulness for 10–15 minutes daily."
            )
            recommendations.append(
                "Reduce caffeine intake if it increases anxiety."
            )
        elif gad7_score >= 10:
            recommendations.append(
                "Try relaxation exercises and regular physical activity."
            )
        else:
            recommendations.append(
                "Continue stress management techniques."
            )

    return recommendations