from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from models.crime import Patrol

router = APIRouter(prefix="/patrol", tags=["patrol"])

@router.get("/recommendations")
def get_patrol_recommendations(db: Session = Depends(get_db)):
    patrols = db.query(Patrol).all()
    res = []
    for p in patrols:
        res.append({
            "id": p.id,
            "area": p.Area,
            "district": p.District,
            "crime_type": p.CrimeType,
            "priority": p.Priority,
            "officers_required": p.OfficersRequired,
            "recommended_time": p.RecommendedTime,
            "reason": p.Reason,
            "confidence": p.Confidence,
            "lat": p.Lat,
            "lng": p.Lng,
            "dispatched": p.Dispatched
        })
    return res

@router.post("/dispatch/{id}")
def dispatch_patrol_roster(id: str, db: Session = Depends(get_db)):
    patrol = db.query(Patrol).filter(Patrol.id == id).first()
    if not patrol:
        raise HTTPException(status_code=404, detail="Patrol recommendation not found")
        
    patrol.Dispatched = True
    db.commit()
    return {"success": True, "id": id, "dispatched": True}
