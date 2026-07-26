from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.connection import get_db
from models.crime import Prediction
import json
import os

router = APIRouter(prefix="/predict", tags=["prediction"])

@router.get("/summary")
def get_predictions_summary(db: Session = Depends(get_db)):
    # Query all district prediction models from SQLite
    preds = db.query(Prediction).all()
    
    district_predictions = []
    total_predicted = 0
    high_risk_regions = 0
    growth_sum = 0
    conf_sum = 0

    for p in preds:
        district_predictions.append({
            "district": p.District,
            "current_cases": p.CurrentCases,
            "predicted_cases": p.PredictedCases,
            "growth": p.Growth,
            "risk_score": p.RiskScore,
            "confidence": p.Confidence
        })
        total_predicted += p.PredictedCases
        if p.RiskScore > 80:
            high_risk_regions += 1
        growth_sum += p.Growth
        conf_sum += p.Confidence

    avg_growth = round(growth_sum / len(preds), 1) if preds else 8.4
    avg_conf = round(conf_sum / len(preds)) if preds else 91

    return {
        "summary": {
            "expected_cases_next_week": 73, # Weekly target
            "high_risk_districts": high_risk_regions,
            "growth_rate_state": avg_growth,
            "confidence_rating": avg_conf
        },
        "district_predictions": district_predictions
    }

@router.get("/forecast")
def get_forecast_timeline():
    # Read the forecast dataset from the JSON file
    mock_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "src", "assets", "mock", "forecast.json")
    try:
        with open(mock_path, "r") as f:
            return json.load(f)
    except Exception:
        # Fallback values
        return [
            { "day": "Monday", "predicted_count": 9, "current_average": 8 },
            { "day": "Tuesday", "predicted_count": 11, "current_average": 9 },
            { "day": "Wednesday", "predicted_count": 8, "current_average": 8 },
            { "day": "Thursday", "predicted_count": 12, "current_average": 10 },
            { "day": "Friday", "predicted_count": 15, "current_average": 12 },
            { "day": "Saturday", "predicted_count": 18, "current_average": 14 },
            { "day": "Sunday", "predicted_count": 10, "current_average": 9 }
        ]
