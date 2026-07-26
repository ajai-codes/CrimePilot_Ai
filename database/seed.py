import json
import os
import hashlib
from database.connection import Base, engine, SessionLocal
from models.crime import Officer, PoliceStation, Crime, Victim, Accused, Complainant, IPCSection, Chargesheet, Prediction, Patrol, Notification

mock_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "src", "assets", "mock")

def hash_passcode(passcode: str) -> str:
    return hashlib.sha256(passcode.encode("utf-8")).hexdigest()

def seed():
    Base.metadata.drop_all(bind=engine) # Clear database for clean run
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        print("Seeding database tables...")

        # 1. Load Police Stations
        stations_path = os.path.join(mock_dir, "stations.json")
        with open(stations_path, "r") as f:
            stations_data = json.load(f)
        for st in stations_data:
            db.add(PoliceStation(
                StationID=st["StationID"],
                Name=st["Name"],
                District=st["District"]
            ))
        print(f"Seeded {len(stations_data)} police stations.")

        # 2. Load Officers
        officers_path = os.path.join(mock_dir, "officers.json")
        with open(officers_path, "r") as f:
            officers_data = json.load(f)
        
        for off in officers_data:
            # Skip manual test profiles to avoid UNIQUE key conflict
            if off["OfficerID"] in ["POL-229", "POL-101"]:
                continue
            
            # Set default credentials and role
            email = f"{off['OfficerID'].lower()}@ksp.gov.in"
            db.add(Officer(
                OfficerID=off["OfficerID"],
                Name=off["Name"],
                Designation=off["Designation"],
                StationID=off["StationID"],
                Email=email,
                PasswordHash=hash_passcode("KSP1234"),
                Role="Police Officer"
            ))

        # Add special test credential profiles for role-based auth
        # 1. Administrator
        db.add(Officer(
            OfficerID="ADM-001",
            Name="System Administrator",
            Designation="Director General",
            StationID="PS-001",
            Email="admin@ksp.gov.in",
            PasswordHash=hash_passcode("admin123"),
            Role="Administrator"
        ))
        # 2. Senior Officer (Patil)
        db.add(Officer(
            OfficerID="POL-229",
            Name="Inspector K. Patil",
            Designation="Station Captain",
            StationID="PS-019",
            Email="patil@ksp.gov.in",
            PasswordHash=hash_passcode("patil123"),
            Role="Senior Officer"
        ))
        # 3. Police Officer
        db.add(Officer(
            OfficerID="POL-101",
            Name="Sub-Inspector Ramesh",
            Designation="Field Investigator",
            StationID="PS-010",
            Email="officer@ksp.gov.in",
            PasswordHash=hash_passcode("police123"),
            Role="Police Officer"
        ))
        print(f"Seeded {len(officers_data) + 3} officers (including role-test profiles).")

        # 3. Load FIR Crimes and subrelations (victims, accused, ipc, chargesheets)
        firs_path = os.path.join(mock_dir, "firs.json")
        with open(firs_path, "r") as f:
            firs_data = json.load(f)
        
        for fir in firs_data:
            crime = Crime(
                CaseMasterID=fir["CaseMasterID"],
                CrimeNo=fir["CrimeNo"],
                CaseNo=fir["CaseNo"],
                District=fir["District"],
                CrimeRegisteredDate=fir["CrimeRegisteredDate"],
                IncidentFromDate=fir["IncidentFromDate"],
                IncidentToDate=fir["IncidentToDate"],
                PoliceStationID=fir["PoliceStationID"],
                PolicePersonID=fir["PolicePersonID"],
                CrimeMajorHead=fir["CrimeMajorHead"],
                CrimeMinorHead=fir["CrimeMinorHead"],
                GravityOffence=fir["GravityOffence"],
                CaseStatus=fir["CaseStatus"],
                Court=fir["Court"],
                Latitude=fir["Latitude"],
                Longitude=fir["Longitude"],
                BriefFacts=fir["BriefFacts"]
            )
            db.add(crime)

            # Sub-records
            for v in fir.get("Victims", []):
                db.add(Victim(
                    Name=v["Name"],
                    Age=v["Age"],
                    Gender=v["Gender"],
                    Address=v.get("Address", ""),
                    CrimeNo=fir["CrimeNo"]
                ))
            
            for a in fir.get("Accused", []):
                db.add(Accused(
                    Name=a["Name"],
                    Age=a["Age"],
                    Gender=a["Gender"],
                    Address=a.get("Address", ""),
                    Status=a["Status"],
                    CrimeNo=fir["CrimeNo"]
                ))
            
            for c in fir.get("Complainants", []):
                db.add(Complainant(
                    Name=c["Name"],
                    Age=c["Age"],
                    Gender=c["Gender"],
                    RelationshipToVictim=c.get("RelationshipToVictim", ""),
                    CrimeNo=fir["CrimeNo"]
                ))
            
            for act in fir.get("ApplicableIPCActs", []):
                for sec in fir.get("ApplicableSections", []):
                    db.add(IPCSection(
                        Act=act,
                        Section=sec,
                        CrimeNo=fir["CrimeNo"]
                    ))

            cs = fir.get("ChargesheetDetails")
            if cs:
                db.add(Chargesheet(
                    ChargesheetNo=cs["ChargesheetNo"],
                    CrimeNo=fir["CrimeNo"],
                    FiledDate=cs["FiledDate"],
                    FiledByOfficer=cs["FiledByOfficer"]
                ))

        print(f"Seeded {len(firs_data)} crime records.")

        # 4. Load Predictions
        predictions_path = os.path.join(mock_dir, "predictions.json")
        with open(predictions_path, "r") as f:
            predictions_data = json.load(f)
        for dp in predictions_data["district_predictions"]:
            db.add(Prediction(
                District=dp["district"],
                CurrentCases=dp["current_cases"],
                PredictedCases=dp["predicted_cases"],
                Growth=dp["growth"],
                RiskScore=dp["risk_score"],
                Confidence=dp["confidence"]
            ))
        print("Seeded district prediction models.")

        # 5. Load Recommendations (Patrols)
        recs_path = os.path.join(mock_dir, "recommendations.json")
        with open(recs_path, "r") as f:
            recs_data = json.load(f)
        for rc in recs_data:
            db.add(Patrol(
                id=rc["id"],
                Area=rc["area"],
                District=rc["district"],
                CrimeType=rc["crime_type"],
                Priority=rc["priority"],
                OfficersRequired=rc["officers_required"],
                RecommendedTime=rc["recommended_time"],
                Reason=rc["reason"],
                Confidence=rc["confidence"],
                Lat=rc["lat"],
                Lng=rc["lng"],
                Dispatched=False
            ))
        print(f"Seeded {len(recs_data)} patrol recommendation markers.")

        # 6. Load Notifications
        nots_path = os.path.join(mock_dir, "notifications.json")
        with open(nots_path, "r") as f:
            nots_data = json.load(f)
        for nt in nots_data:
            db.add(Notification(
                id=nt["id"],
                Title=nt["title"],
                Description=nt["description"],
                Time=nt["time"],
                Severity=nt["severity"],
                Read=nt["read"],
                ActionPath=nt.get("actionPath", "")
            ))
        print(f"Seeded {len(nots_data)} alerts feed logs.")

        db.commit()
        print("Database seeded successfully!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed()
