from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from database.connection import get_db
from models.crime import Crime, Victim, Accused, Complainant, IPCSection, Chargesheet, PoliceStation, Officer

router = APIRouter(prefix="/crimes", tags=["crimes"])

@router.get("")
def list_crimes(
    search: str = Query(None),
    crimeNo: str = Query(None),
    victimName: str = Query(None),
    accusedName: str = Query(None),
    officerName: str = Query(None),
    ipcSection: str = Query(None),
    district: str = Query("All"),
    category: str = Query("All"),
    gravity: str = Query("All"),
    status: str = Query("All"),
    station: str = Query("All"),
    startDate: str = Query(None),
    endDate: str = Query(None),
    date: str = Query(None),
    limit: int = Query(50),
    offset: int = Query(0),
    sortKey: str = Query("CrimeRegisteredDate"),
    sortOrder: str = Query("desc"),
    db: Session = Depends(get_db)
):
    query = db.query(Crime)

    # 1. Join tables if searching by subrelations
    if victimName or search:
        query = query.outerjoin(Crime.victims)
    if accusedName or search:
        query = query.outerjoin(Crime.accused)
    if search:
        query = query.outerjoin(Crime.ipc_sections)

    # 2. Unified Search Filter
    if search:
        q = f"%{search}%"
        query = query.filter(
            or_(
                Crime.CrimeNo.ilike(q),
                Crime.CaseNo.ilike(q),
                Crime.BriefFacts.ilike(q),
                Crime.CrimeMajorHead.ilike(q),
                Crime.District.ilike(q),
                Victim.Name.ilike(q),
                Accused.Name.ilike(q),
                IPCSection.Section.ilike(q)
            )
        )

    # 3. Specific Advanced Filters
    if crimeNo:
        query = query.filter(Crime.CrimeNo.ilike(f"%{crimeNo}%"))
    if victimName:
        query = query.filter(Victim.Name.ilike(f"%{victimName}%"))
    if accusedName:
        query = query.filter(Accused.Name.ilike(f"%{accusedName}%"))
    if officerName and officerName != "All":
        query = query.join(Crime.officer).filter(Officer.Name.ilike(f"%{officerName}%"))
    if ipcSection:
        query = query.filter(IPCSection.Section.ilike(f"%{ipcSection}%"))

    # Dropdown select filters
    if district and district != "All":
        query = query.filter(Crime.District == district)
    if category and category != "All":
        query = query.filter(Crime.CrimeMajorHead == category)
    if gravity and gravity != "All":
        query = query.filter(Crime.GravityOffence == gravity)
    if status and status != "All":
        query = query.filter(Crime.CaseStatus == status)
    if station and station != "All":
        query = query.join(Crime.station).filter(PoliceStation.Name == station)

    # Date filters
    if startDate:
        query = query.filter(Crime.CrimeRegisteredDate >= startDate)
    if endDate:
        query = query.filter(Crime.CrimeRegisteredDate <= endDate)
    if date:
        query = query.filter(Crime.CrimeRegisteredDate == date)

    # Remove duplicates because of joins
    query = query.distinct()
    total = query.count()

    # 4. Sorting logic
    sort_column = getattr(Crime, sortKey, None)
    if sort_column is not None:
        if sortOrder == "asc":
            query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(sort_column.desc())

    # Limit and offset pagination
    results = query.offset(offset).limit(limit).all()

    # Form response items list
    firs = []
    for r in results:
        firs.append({
            "CaseMasterID": r.CaseMasterID,
            "CrimeNo": r.CrimeNo,
            "CaseNo": r.CaseNo,
            "CrimeRegisteredDate": r.CrimeRegisteredDate,
            "CrimeMajorHead": r.CrimeMajorHead,
            "CrimeMinorHead": r.CrimeMinorHead,
            "District": r.District,
            "GravityOffence": r.GravityOffence,
            "CaseStatus": r.CaseStatus,
            "Latitude": r.Latitude,
            "Longitude": r.Longitude,
            "PoliceStation": {"Name": r.station.Name} if r.station else {"Name": "CID Hub"},
            "PoliceOfficer": {"Name": r.officer.Name} if r.officer else {"Name": "CID Captain"}
        })

    return {
        "total": total,
        "firs": firs
    }

@router.get("/districts")
def get_districts(db: Session = Depends(get_db)):
    res = db.query(Crime.District).filter(Crime.District != None).distinct().all()
    return sorted([d[0] for d in res if d[0]])

@router.get("/stations")
def get_stations(db: Session = Depends(get_db)):
    res = db.query(PoliceStation).order_by(PoliceStation.Name.asc()).all()
    return [{"StationID": s.StationID, "Name": s.Name} for s in res]

@router.get("/officers")
def get_officers(db: Session = Depends(get_db)):
    res = db.query(Officer).order_by(Officer.Name.asc()).all()
    return [{"OfficerID": o.OfficerID, "Name": o.Name} for o in res]

@router.get("/{id}")
def get_crime_details(id: str, db: Session = Depends(get_db)):
    r = db.query(Crime).filter(Crime.CaseMasterID == id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Crime dossier file not found")
    
    # Form detailed json
    return {
        "CaseMasterID": r.CaseMasterID,
        "CrimeNo": r.CrimeNo,
        "CaseNo": r.CaseNo,
        "CrimeRegisteredDate": r.CrimeRegisteredDate,
        "IncidentFromDate": r.IncidentFromDate,
        "IncidentToDate": r.IncidentToDate,
        "PoliceStationID": r.PoliceStationID,
        "PolicePersonID": r.PolicePersonID,
        "CrimeMajorHead": r.CrimeMajorHead,
        "CrimeMinorHead": r.CrimeMinorHead,
        "GravityOffence": r.GravityOffence,
        "CaseStatus": r.CaseStatus,
        "Court": r.Court,
        "Latitude": r.Latitude,
        "Longitude": r.Longitude,
        "BriefFacts": r.BriefFacts,
        "PoliceStation": {"Name": r.station.Name, "District": r.station.District} if r.station else {"Name": "CID Station", "District": r.District},
        "PoliceOfficer": {"Name": r.officer.Name, "Designation": r.officer.Designation} if r.officer else {"Name": "CID Inspector", "Designation": "Station Captain"},
        "Victims": [{"Name": v.Name, "Age": v.Age, "Gender": v.Gender, "Address": v.Address} for v in r.victims],
        "Accused": [{"Name": a.Name, "Age": a.Age, "Gender": a.Gender, "Address": a.Address, "Status": a.Status} for a in r.accused],
        "Complainants": [{"Name": c.Name, "Age": c.Age, "Gender": c.Gender, "RelationshipToVictim": c.RelationshipToVictim} for c in r.complainants],
        "ApplicableIPCActs": list(set([sec.Act for sec in r.ipc_sections])),
        "ApplicableSections": list(set([sec.Section for sec in r.ipc_sections])),
        "ChargesheetDetails": {
            "ChargesheetNo": r.chargesheet.ChargesheetNo,
            "FiledDate": r.chargesheet.FiledDate,
            "FiledByOfficer": r.chargesheet.FiledByOfficer
        } if r.chargesheet else None
    }
