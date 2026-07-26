"""
Phase 7 — Pattern Discovery.

Runs simple statistical analysis over the crime dataset (busiest day,
busiest time band, area concentration, month-over-month change), then
asks Gemini to turn the stats into a plain-language explanation for
officers, e.g. "Most thefts happen Friday 8-11PM near metro stations."
"""
import os
import argparse
import pandas as pd
import google.generativeai as genai

genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))

TIME_BANDS = [
    (0, 6, "12 AM–6 AM"),
    (6, 12, "6 AM–12 PM"),
    (12, 18, "12 PM–6 PM"),
    (18, 24, "6 PM–12 AM"),
]


def _time_band(hour: int) -> str:
    for start, end, label in TIME_BANDS:
        if start <= hour < end:
            return label
    return "Unknown"


def analyze(csv_path: str, crime_type: str | None = None) -> dict:
    df = pd.read_csv(csv_path, parse_dates=["date"])
    df["time"] = pd.to_datetime(df["time"], format="%H:%M").dt.hour
    df["day_name"] = df["date"].dt.day_name()
    df["time_band"] = df["time"].apply(_time_band)

    if crime_type:
        df = df[df["crime_type"].str.lower() == crime_type.lower()]

    if df.empty:
        return {"error": "No matching records."}

    busiest_day = df["day_name"].value_counts().idxmax()
    busiest_band = df["time_band"].value_counts().idxmax()
    top_area = df["area"].value_counts().idxmax()
    top_area_share = round(100 * df["area"].value_counts(normalize=True).max(), 1)

    return {
        "crime_type": crime_type or "All",
        "record_count": len(df),
        "busiest_day": busiest_day,
        "busiest_time_band": busiest_band,
        "top_area": top_area,
        "top_area_share_pct": top_area_share,
    }


def explain(stats: dict) -> str:
    if "error" in stats:
        return stats["error"]

    prompt = (
        f"Turn these crime statistics into a 1-2 sentence plain-language insight "
        f"for a police officer: {stats}. Be direct and factual, no fluff."
    )
    model = genai.GenerativeModel("gemini-1.5-flash")
    response = model.generate_content(prompt)
    return response.text.strip()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--csv",
        default=os.path.join(os.path.dirname(__file__), "..", "dataset", "crime_data.csv"),
    )
    parser.add_argument("--type", default=None, help="Filter by crime type, e.g. Theft")
    args = parser.parse_args()

    stats = analyze(args.csv, args.type)
    print(stats)
    print(explain(stats))
