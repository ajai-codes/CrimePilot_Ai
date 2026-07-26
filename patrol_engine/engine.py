"""
Simple rule-based patrol recommendation engine.

Inputs: predicted crime count, crime density (from analytics), time window,
and any discovered pattern. Prototype-level rules only — not a validated
resourcing model.
"""

HIGH_THRESHOLD = 15
MEDIUM_THRESHOLD = 8


def recommend(area: str, predicted_count: int, time_window: str = "8 PM–11 PM") -> dict:
    if predicted_count >= HIGH_THRESHOLD:
        officers = 3
        priority = "High"
    elif predicted_count >= MEDIUM_THRESHOLD:
        officers = 2
        priority = "Medium"
    else:
        officers = 1
        priority = "Low"

    reason = (
        f"Predicted {predicted_count} incidents in {area} over the forecast window, "
        f"concentrated in the {time_window} band."
    )

    return {
        "area": area,
        "time_window": time_window,
        "officers_recommended": officers,
        "priority": priority,
        "reason": reason,
    }
