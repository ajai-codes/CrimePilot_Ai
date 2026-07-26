from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from models.crime import Notification

router = APIRouter(prefix="/notification", tags=["notification"])

@router.get("/unread")
def get_unread_notifications(db: Session = Depends(get_db)):
    nots = db.query(Notification).all()
    # Sort them so unread or newest are first
    res = []
    for n in nots:
        res.append({
            "id": n.id,
            "title": n.Title,
            "description": n.Description,
            "time": n.Time,
            "severity": n.Severity,
            "read": n.Read,
            "actionPath": n.ActionPath
        })
    return res

@router.post("/read/{id}")
def mark_notification_as_read(id: str, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification alert not found")
        
    n.Read = True
    db.commit()
    return {"success": True, "id": id, "read": True}

@router.post("/read-all")
def mark_all_notifications_as_read(db: Session = Depends(get_db)):
    nots = db.query(Notification).all()
    for n in nots:
        n.Read = True
    db.commit()
    return {"success": True, "marked": len(nots)}
