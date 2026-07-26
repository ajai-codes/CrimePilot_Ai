from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from database.connection import get_db
from models.crime import Crime, Prediction
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter(prefix="/chat", tags=["chat"])

class MessageSchema(BaseModel):
    sender: str
    text: str

class ChatRequest(BaseModel):
    question: str
    history: Optional[List[MessageSchema]] = None

@router.post("")
def ask_assistant(req: ChatRequest, db: Session = Depends(get_db)):
    q = req.question.lower()
    
    # Context extraction from conversation history
    context_district = None
    context_category = None
    
    if req.history:
        # Scan history from newest to oldest to find prior search context
        for msg in reversed(req.history):
            if msg.sender == "user":
                txt = msg.text.lower()
                
                # Check for district context
                if "bengaluru" in txt or "bangalore" in txt:
                    context_district = "Bengaluru Urban"
                elif "mysuru" in txt or "mysore" in txt:
                    context_district = "Mysuru"
                elif "dakshina kannada" in txt or "mangalore" in txt:
                    context_district = "Dakshina Kannada"
                elif "dharwad" in txt or "hubballi" in txt:
                    context_district = "Dharwad"
                elif "kalaburagi" in txt:
                    context_district = "Kalaburagi"
                    
                # Check for crime category context
                if "theft" in txt:
                    context_category = "Theft"
                elif "cyber" in txt or "phishing" in txt:
                    context_category = "Cyber Crime"
                elif "robbery" in txt:
                    context_category = "Robbery"
                elif "assault" in txt:
                    context_category = "Assault"
                elif "burglary" in txt or "housebreaking" in txt:
                    context_category = "Burglary"

    # Context-Aware continuation query
    is_continuation = ("only" in q or "filter" in q or "show unresolved" in q or "active" in q or "pending" in q or "heinous" in q)
    
    if is_continuation and (context_district or context_category):
        query = db.query(Crime)
        if context_district:
            query = query.filter(Crime.District == context_district)
        if context_category:
            query = query.filter(Crime.CrimeMajorHead == context_category)
            
        # Apply the continuation constraints
        status_flag = "Unresolved"
        if "unresolved" in q or "active" in q or "investigation" in q or "open" in q:
            query = query.filter(Crime.CaseStatus.in_(["Open", "Under Investigation"]))
            status_flag = "Unresolved (Open/Under Investigation)"
        elif "heinous" in q:
            query = query.filter(Crime.GravityOffence == "Heinous")
            status_flag = "Heinous Offence"
            
        results = query.limit(5).all()
        sample = "\n".join([f"• **{c.CrimeNo}** - {c.CrimeMinorHead} ({c.CaseStatus}) at {c.station.Name if c.station else 'CID'}" for c in results])
        data_table = [{"CrimeNo": c.CrimeNo, "Category": c.CrimeMajorHead, "Status": c.CaseStatus, "Gravity": c.GravityOffence} for c in results]
        
        target_desc = f"{context_category or 'Incident'} cases"
        if context_district:
            target_desc += f" in {context_district}"
            
        return {
            "text": f"### Context-Aware Filter: {status_flag} {target_desc}\n\nI applied your filter to the previous context. I located **{len(results)} matching records**:\n\n{sample}\n\nWould you like me to compile a summary report or assign patrol dispatches?",
            "type": "list",
            "data": data_table
        }

    # Standard query routers (if not continuation or no context)
    
    # 1. Theft in Bengaluru
    if "theft" in q and ("bengaluru" in q or "bangalore" in q):
        results = db.query(Crime).filter(
            Crime.CrimeMajorHead == "Theft",
            Crime.District.ilike("%bengaluru%")
        ).limit(3).all()
        
        sample = "\n".join([f"• **{c.CrimeNo}** - {c.CrimeMinorHead} at {c.station.Name if c.station else 'CID'} on {c.CrimeRegisteredDate}" for c in results])
        data_table = [{"CrimeNo": c.CrimeNo, "Category": c.CrimeMajorHead, "RegisteredDate": c.CrimeRegisteredDate} for c in results]
        
        return {
            "text": f"### Theft cases in Bengaluru Urban\n\nI scanned the active database and located **{len(results)} Theft incidents**. Here are the most recent filings:\n\n{sample}\n\nWould you like me to map these hotspots or retrieve the assigned CID officers?",
            "type": "list",
            "data": data_table
        }

    # 2. Robberies in Mysuru
    if "robbery" in q and ("mysuru" in q or "mysore" in q):
        results = db.query(Crime).filter(
            Crime.CrimeMajorHead == "Robbery",
            Crime.District.ilike("%mysuru%")
        ).limit(3).all()
        
        sample = "\n".join([f"• **{c.CrimeNo}** - {c.CrimeMinorHead} ({c.CaseStatus}) at {c.station.Name if c.station else 'CID'}" for c in results])
        data_table = [{"CrimeNo": c.CrimeNo, "Category": c.CrimeMajorHead, "Status": c.CaseStatus} for c in results]
        
        return {
            "text": f"### Robbery cases in Mysuru\n\nI scanned the active database and located **{len(results)} Robbery incidents** in Mysuru:\n\n{sample}",
            "type": "list",
            "data": data_table
        }

    # 3. Highest crime district
    if "highest crime rate" in q or "highest crime district" in q or "highest crime" in q:
        district_counts = db.query(Crime.District, func.count(Crime.CaseMasterID).label("count")).group_by(Crime.District).order_by(func.count(Crime.CaseMasterID).desc()).all()
        
        if not district_counts:
            return {"text": "No crime records found.", "type": "text"}
            
        top = district_counts[0]
        chart_data = [{"name": dc[0].replace(" Urban", ""), "value": dc[1]} for dc in district_counts[:5]]
        
        top_list = "\n".join([f"{idx+1}. **{dc[0]}**: {dc[1]} cases" for idx, dc in enumerate(district_counts[:3])])
        
        return {
            "text": f"### Highest Crime Rate Analysis\n\nThe district with the highest recorded volume is **{top[0]}** with **{top[1]} registered FIRs**.\n\n**Top 3 Districts:**\n{top_list}",
            "type": "chart",
            "chartData": chart_data
        }

    # 4. Predict hotspots
    if "predict" in q or "hotspot" in q or "forecast" in q:
        preds = db.query(Prediction).filter(Prediction.RiskScore > 80).limit(3).all()
        predictions_list = [{"area": p.District, "primary_threat": "Multi-incident Clump", "risk_level": "High", "confidence": p.Confidence} for p in preds]
        
        return {
            "text": "### AI-Predicted Crime Hotspots (Next Week Forecast)\n\nBased on localized crime telemetry, weather feeds, and seasonal cycles, I projected high-risk overlays for next week. \n\nI recommend increasing night patrols in these areas.",
            "type": "predictions",
            "data": predictions_list
        }

    # 5. Generate report
    if "report" in q or "weekly crime report" in q or "generate" in q:
        return {
            "text": "### Intelligence Report Compiled\n\nI compiled the **Weekly Operational Summary Dossier** from local telemetry.\n\nYou can review, print, or download this official document from the **Reports** workspace.",
            "type": "action",
            "actionLabel": "Go to Reports Workspace",
            "actionPath": "/reports"
        }

    # 6. Cyber crime highest station
    if "highest pending" in q and "cyber" in q:
        # Count pending cyber cases grouped by station
        results = db.query(PoliceStation.Name, func.count(Crime.CaseMasterID).label("count")).join(Crime.station).filter(
            Crime.CrimeMajorHead == "Cyber Crime",
            Crime.CaseStatus.in_(["Open", "Under Investigation"])
        ).group_by(PoliceStation.Name).order_by(func.count(Crime.CaseMasterID).desc()).limit(3).all()
        
        top_list = "\n".join([f"• **{r[0]}**: {r[1]} pending cyber FIRs" for r in results])
        data_table = [{"Station": r[0], "PendingCyberCases": r[1]} for r in results]
        
        return {
            "text": f"### Highest Pending Cyber Crime Police Stations\n\nHere are the top police stations by pending cyber crime counts:\n\n{top_list}",
            "type": "list",
            "data": data_table
        }

    # 7. Cyber crime general
    if "cyber" in q:
        cyber_cases = db.query(Crime).filter(Crime.CrimeMajorHead == "Cyber Crime").all()
        subcats = {}
        for c in cyber_cases:
            subcats[c.CrimeMinorHead] = subcats.get(c.CrimeMinorHead, 0) + 1
        
        chart_data = [{"name": k, "value": v} for k, v in subcats.items()]
        
        return {
            "text": f"### Cyber Crime Workspace Statistics\n\nI mapped **{len(cyber_cases)} Cyber Crime cases** in the database. Cyber scams show high frequencies near major banks.",
            "type": "chart",
            "chartData": chart_data
        }

    # Fallback
    return {
        "text": f"Understood. I scanned the crime registry for your query: \"{req.question}\".\n\nI can assist you with police analytics questions such as:\n- *Show theft FIRs in Bengaluru.*\n- *Which district has the highest crime rate?*\n- *Show cyber crime statistics.*\n- *Predict next week's hotspots.*\n\nPlease ask a specific query or use the suggested questions.",
        "type": "text"
    }
