"""
Standalone CLI to sanity-check the trained model outside the API.

Usage:
    python predictor.py --area Whitefield --month 6 --day Friday
"""
import argparse
import os
import joblib
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def predict(area: str, month: int, day_of_week: str, horizon_days: int = 7) -> int:
    bundle = joblib.load(MODEL_PATH)
    model, area_encoder, features = bundle["model"], bundle["area_encoder"], bundle["features"]

    area_encoded = int(area_encoder.transform([area])[0]) if area in area_encoder.classes_ else -1
    day_num = DAYS.index(day_of_week) if day_of_week in DAYS else -1

    row = pd.DataFrame([{
        "area_encoded": area_encoded,
        "month": month,
        "day_of_week_num": day_num,
        "horizon_days": horizon_days,
    }])[features]

    return int(max(0, round(model.predict(row)[0])))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--area", required=True)
    parser.add_argument("--month", type=int, default=6)
    parser.add_argument("--day", default="Friday")
    parser.add_argument("--horizon", type=int, default=7)
    args = parser.parse_args()

    count = predict(args.area, args.month, args.day, args.horizon)
    print(f"Predicted crime count for {args.area} over next {args.horizon} days: {count}")
