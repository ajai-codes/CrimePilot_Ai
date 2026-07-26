from datetime import date, time
from typing import Optional, List
from pydantic import BaseModel


class CrimeOut(BaseModel):
    id: int
    fir_number: str
    crime_type: str
    date: date
    time: time
    area: str
    latitude: float
    longitude: float
    district: Optional[str] = None
    police_station: Optional[str] = None
    status: str

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    question: str
    generated_sql: str
    row_count: int
    summary: str
    rows: List[dict] = []


class PredictRequest(BaseModel):
    area: str
    day_of_week: Optional[str] = None   # e.g. "Friday"
    month: Optional[int] = None
    horizon_days: int = 7


class PredictResponse(BaseModel):
    area: str
    horizon_days: int
    predicted_crime_count: int
    risk_level: str


class PatrolRecommendation(BaseModel):
    area: str
    time_window: str
    officers_recommended: int
    priority: str
    reason: str


class AnalyticsSummary(BaseModel):
    total_crimes: int
    by_month: dict
    by_type: dict
    by_area: dict
