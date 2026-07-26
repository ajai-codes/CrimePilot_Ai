from fastapi import APIRouter, Depends, HTTPException, Header, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
import hashlib
from database.connection import get_db
from models.crime import Officer
from utils.auth import create_access_token, verify_access_token
from pydantic import BaseModel

router = APIRouter(prefix="/auth", tags=["auth"])

class LoginRequest(BaseModel):
    email: str
    password: str

def hash_passcode(passcode: str) -> str:
    return hashlib.sha256(passcode.encode("utf-8")).hexdigest()

@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    pwd_hash = hash_passcode(req.password)
    
    # Query database for matching email or OfficerID & password hash
    user = db.query(Officer).filter(
        or_(Officer.Email.ilike(req.email), Officer.OfficerID.ilike(req.email)),
        Officer.PasswordHash == pwd_hash
    ).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Officer credentials or passcode."
        )
    
    # Sign access token (valid 24h)
    token = create_access_token({
        "officer_id": user.OfficerID,
        "name": user.Name,
        "email": user.Email,
        "role": user.Role,
        "station_id": user.StationID
    })
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.OfficerID,
            "name": user.Name,
            "email": user.Email,
            "role": user.Role
        }
    }

@router.get("/profile")
def get_profile(authorization: str = Header(None), db: Session = Depends(get_db)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authentication token."
        )
    
    token = authorization.split(" ")[1]
    payload = verify_access_token(token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session has expired. Please authenticate again."
        )
    
    # Query current details
    user = db.query(Officer).filter(Officer.OfficerID == payload["officer_id"]).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Officer profile not found."
        )
        
    return {
        "id": user.OfficerID,
        "name": user.Name,
        "email": user.Email,
        "role": user.Role,
        "designation": user.Designation,
        "station_id": user.StationID
    }
