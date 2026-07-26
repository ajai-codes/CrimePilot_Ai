"""
Trains a simple crime-count prediction model from historical data.

For a hackathon MVP we aggregate the raw incident-level CSV into
(area, month, day_of_week) buckets with an incident count, then train a
RandomForest (swap in XGBoost by setting MODEL_TYPE) to predict future
incident counts per area.

Usage:
    python train_model.py [--model rf|xgb] [--csv ../dataset/crime_data.csv]
"""
import argparse
import os
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import joblib

FEATURES = ["area_encoded", "month", "day_of_week_num", "horizon_days"]


def load_and_aggregate(csv_path: str) -> pd.DataFrame:
    df = pd.read_csv(csv_path, parse_dates=["date"])
    df["month"] = df["date"].dt.month
    df["day_of_week_num"] = df["date"].dt.dayofweek  # Monday=0
    df["week"] = df["date"].dt.isocalendar().week

    # Aggregate to (area, week) incident counts -> this becomes our
    # "predicted_crime_count" training target per grouping.
    grouped = (
        df.groupby(["area", "week", "month"])
        .agg(day_of_week_num=("day_of_week_num", "median"), crime_count=("fir_number", "count"))
        .reset_index()
    )
    grouped["horizon_days"] = 7  # weekly buckets in this toy dataset
    return grouped


def train(csv_path: str, model_type: str = "rf") -> None:
    grouped = load_and_aggregate(csv_path)

    area_encoder = LabelEncoder()
    grouped["area_encoded"] = area_encoder.fit_transform(grouped["area"])

    X = grouped[FEATURES]
    y = grouped["crime_count"]

    if len(grouped) < 5:
        print(
            f"Warning: only {len(grouped)} training rows from the sample dataset. "
            "This is fine for demoing the pipeline, but plug in more historical "
            "data before trusting the numbers."
        )
        X_train, y_train = X, y
        X_test, y_test = X, y
    else:
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    if model_type == "xgb":
        from xgboost import XGBRegressor

        model = XGBRegressor(n_estimators=200, max_depth=4, learning_rate=0.1, random_state=42)
    else:
        model = RandomForestRegressor(n_estimators=200, max_depth=6, random_state=42)

    model.fit(X_train, y_train)
    preds = model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    print(f"Trained {model_type} model — MAE on holdout: {mae:.2f}")

    bundle = {"model": model, "area_encoder": area_encoder, "features": FEATURES}
    out_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    joblib.dump(bundle, out_path)
    print(f"Saved model bundle to {out_path}")
    print("Copy this file into backend/prediction/model.pkl for the API to use it.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", choices=["rf", "xgb"], default="rf")
    parser.add_argument(
        "--csv",
        default=os.path.join(os.path.dirname(__file__), "..", "dataset", "crime_data.csv"),
    )
    args = parser.parse_args()
    train(args.csv, args.model)
