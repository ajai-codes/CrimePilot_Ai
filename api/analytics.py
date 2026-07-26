from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from database.connection import get_db
from models.crime import Crime, Officer, PoliceStation, Chargesheet, Accused
from datetime import datetime

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/stats")
def get_analytics_stats(
    district: str = Query("All"),
    station: str = Query("All"),
    category: str = Query("All"),
    officer: str = Query("All"),
    status: str = Query("All"),
    gravity: str = Query("All"),
    startDate: str = Query(None),
    endDate: str = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Crime)

    # 1. Apply filters
    if district and district != "All":
        query = query.filter(Crime.District == district)
    if category and category != "All":
        query = query.filter(Crime.CrimeMajorHead == category)
    if gravity and gravity != "All":
        query = query.filter(Crime.GravityOffence == gravity)
    if status and status != "All":
        query = query.filter(Crime.CaseStatus == status)
    if officer and officer != "All":
        query = query.join(Crime.officer).filter(Officer.Name == officer)
    if station and station != "All":
        query = query.join(Crime.station).filter(PoliceStation.Name == station)
    if startDate:
        query = query.filter(Crime.CrimeRegisteredDate >= startDate)
    if endDate:
        query = query.filter(Crime.CrimeRegisteredDate <= endDate)

    filtered_crimes = query.all()
    total_filtered = len(filtered_crimes)

    # 2. Monthly Trend Aggregation
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    monthly_counts = {m: 0 for m in months}
    
    # 3. Category distribution
    category_counts = {}
    
    # 4. District distribution
    district_counts = {}
    
    # 5. Station distribution
    station_counts = {}
    
    # 6. Officer distribution
    officer_counts = {}
    
    # 7. Case Status distribution
    status_counts = {}
    
    # 8. Gravity distribution
    gravity_counts = {}

    # 9. Accused Arrests
    total_arrested = 0
    total_absconding = 0
    total_bailed = 0

    # 10. Investigation timeline latencies
    total_days = 0
    closed_with_timeline = 0

    for c in filtered_crimes:
        # Month parsing
        try:
            date_parts = c.CrimeRegisteredDate.split("-")
            month_idx = int(date_parts[1]) - 1
            if 0 <= month_idx < 12:
                monthly_counts[months[month_idx]] += 1
        except Exception:
            pass

        major_head = c.CrimeMajorHead if c.CrimeMajorHead else "Unknown"
        category_counts[major_head] = category_counts.get(major_head, 0) + 1
        
        dist = c.District if c.District else "Unknown"
        district_counts[dist] = district_counts.get(dist, 0) + 1
        
        st_name = c.station.Name if c.station else "CID Station"
        station_counts[st_name] = station_counts.get(st_name, 0) + 1

        off_name = c.officer.Name if c.officer else "CID Officer"
        officer_counts[off_name] = officer_counts.get(off_name, 0) + 1

        status = c.CaseStatus if c.CaseStatus else "Open"
        status_counts[status] = status_counts.get(status, 0) + 1
        
        gravity = c.GravityOffence if c.GravityOffence else "Non-Heinous"
        gravity_counts[gravity] = gravity_counts.get(gravity, 0) + 1

        # Sum accused counts
        for a in c.accused:
            if a.Status == "Arrested":
                total_arrested += 1
            elif a.Status == "Absconding":
                total_absconding += 1
            elif a.Status == "Released on Bail":
                total_bailed += 1

        # Diff days for investigation time
        if c.chargesheet and c.chargesheet.FiledDate:
            try:
                reg_d = datetime.strptime(c.CrimeRegisteredDate, "%Y-%m-%d")
                cs_d = datetime.strptime(c.chargesheet.FiledDate, "%Y-%m-%d")
                diff = abs((cs_d - reg_d).days)
                total_days += diff
                closed_with_timeline += 1
            except Exception:
                pass

    # Sort distributions
    top_stations = sorted(
        [{"station": k, "count": v} for k, v in station_counts.items()],
        key=lambda x: x["count"],
        reverse=True
    )[:10]

    top_officers = sorted(
        [{"officer": k, "count": v} for k, v in officer_counts.items()],
        key=lambda x: x["count"],
        reverse=True
    )[:10]

    # Chargesheets progress
    cs_filed = status_counts.get("Chargesheet Filed", 0) + status_counts.get("Pending Trial", 0) + status_counts.get("Closed", 0)
    cs_pending = status_counts.get("Open", 0) + status_counts.get("Under Investigation", 0)

    avg_days = round(total_days / closed_with_timeline) if closed_with_timeline > 0 else 45

    return {
        "totalFiltered": total_filtered,
        "monthlyTrend": [{"month": k, "count": v} for k, v in monthly_counts.items()],
        "crimeDistribution": [{"category": k, "count": v} for k, v in category_counts.items()],
        "districtCrimes": sorted(
            [{"district": k, "count": v} for k, v in district_counts.items()],
            key=lambda x: x["count"],
            reverse=True
        ),
        "topPoliceStations": top_stations,
        "topInvestigatingOfficers": top_officers,
        "caseStatusDistribution": [{"status": k, "count": v} for k, v in status_counts.items()],
        "gravityDistribution": [{"gravity": k, "count": v} for k, v in gravity_counts.items()],
        "chargesheetProgress": [
            {"name": "Chargesheet Filed", "count": cs_filed},
            {"name": "Chargesheet Pending", "count": cs_pending}
        ],
        "arrestStats": [
            {"name": "Arrested Accused", "count": total_arrested},
            {"name": "Absconding Accused", "count": total_absconding},
            {"name": "Bailed Accused", "count": total_bailed}
        ],
        "avgInvestigationDays": avg_days
    }
