from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from pydantic import BaseModel
import json
import os

router = APIRouter(prefix="/report", tags=["report"])

mock_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "src", "assets", "mock", "reports.json")

class ReportGenerateRequest(BaseModel):
    templateId: str
    officerName: str = "Inspector K. Patil"

@router.get("/config")
def get_reports_config():
    try:
        with open(mock_path, "r") as f:
            return json.load(f)
    except Exception:
        # Fallback config
        return {
            "templates": [
                { "id": "tpl-w", "name": "Weekly Operational Summary", "scope": "State-wide", "frequency": "Weekly", "desc": "Compiles district crime densities, predicted high-risk zones, and active patrol beats." },
                { "id": "tpl-m", "name": "Monthly Law Enforcement Review", "scope": "Division-wide", "frequency": "Monthly", "desc": "Details officer caseload performances, arrest status ratios, and investigation day latencies." },
                { "id": "tpl-d", "name": "District Crime Hotspot Analysis", "scope": "District-specific", "frequency": "On-Demand", "desc": "GIS hotspot overlays and localized predictions mapped for selected districts." },
                { "id": "tpl-c", "name": "Crime Category Trend Audit", "scope": "IPC Category-specific", "frequency": "Monthly", "desc": "Analyzes timeline trends, seasonal cycles, and spatial growth for specific offenses." },
                { "id": "tpl-o", "name": "CID Officer Caseload Audit", "scope": "Officer-specific", "frequency": "On-Demand", "desc": "Caseload distribution and chargesheet filing speeds ranked for CID personnel." },
                { "id": "tpl-custom", "name": "Custom Operational Query Report", "scope": "User-Defined", "frequency": "On-Demand", "desc": "Custom compilation matching user-defined district, station, dates, and category parameters." }
            ],
            "history": []
        }

@router.post("/generate")
def generate_report(req: ReportGenerateRequest):
    try:
        with open(mock_path, "r") as f:
            config = json.load(f)
    except Exception:
        raise HTTPException(status_code=500, detail="Cannot read report configurations")

    template = next((t for t in config["templates"] if t["id"] == req.templateId), None)
    if not template:
        template = { "name": "Custom Operational Query Report", "frequency": "On-Demand" }

    from datetime import date
    new_doc = {
        "id": f"doc-{100 + len(config['history']) + 1}",
        "name": f"{template['name']} - {date.today().isoformat()}",
        "type": template.get("frequency", "On-Demand"),
        "generated_date": date.today().isoformat(),
        "generated_by": req.officerName,
        "size": "1.2 MB"
    }

    # Append to local JSON
    config["history"] = [new_doc] + config["history"]
    
    try:
        with open(mock_path, "w") as f:
            json.dump(config, f, indent=2)
    except Exception:
        raise HTTPException(status_code=500, detail="Cannot save new compiled report to history")

    return new_doc
