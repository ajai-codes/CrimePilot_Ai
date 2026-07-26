"""
Loads the model trained by ml/train_model.py and serves predictions.

Expects `model.pkl` (a dict with keys: "model", "area_encoder", "features")
to be present in this directory. Falls back to a naive heuristic if the
model file isn't found, so the API still works before training is run.
"""
import os
import joblib
import pandas as pd

_MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
_bundle = None

if os.path.exists(_MODEL_PATH):
    _bundle = joblib.load(_MODEL_PATH)


def _risk_level(count: int) -> str:
    if count >= 20:
        return "High"
    if count >= 10:
        return "Medium"
    return "Low"


def predict(area: str, day_of_week: str | None, month: int | None, horizon_days: int) -> dict:
    if _bundle is None:
        # Fallback heuristic so the endpoint works pre-training.
        base = {"Whitefield": 22, "MG Road": 14, "Electronic City": 9}.get(area, 8)
        predicted = round(base * (horizon_days / 7))
        return {
            "area": area,
            "horizon_days": horizon_days,
            "predicted_crime_count": predicted,
            "risk_level": _risk_level(predicted),
        }

    model = _bundle["model"]
    area_encoder = _bundle["area_encoder"]
    features = _bundle["features"]

    if area not in area_encoder.classes_:
        area_encoded = -1
    else:
        area_encoded = int(area_encoder.transform([area])[0])

    row = {
        "area_encoded": area_encoded,
        "month": month or pd.Timestamp.now().month,
        "day_of_week_num": _dow_to_num(day_of_week),
        "horizon_days": horizon_days,
    }
    X = pd.DataFrame([row])[features]
    predicted = int(max(0, round(model.predict(X)[0])))

    return {
        "area": area,
        "horizon_days": horizon_days,
        "predicted_crime_count": predicted,
        "risk_level": _risk_level(predicted),
    }


def _dow_to_num(day_of_week: str | None) -> int:
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    if day_of_week in days:
        return days.index(day_of_week)
    return -1
