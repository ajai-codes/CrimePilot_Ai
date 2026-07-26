from sqlalchemy import Column, Integer, String, Date, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from database.connection import Base

class Officer(Base):
    __tablename__ = "officer"
    
    OfficerID = Column(String, primary_key=True, index=True)
    Name = Column(String, nullable=False)
    Designation = Column(String, nullable=False)
    StationID = Column(String, index=True)
    Email = Column(String, unique=True, index=True, nullable=False)
    PasswordHash = Column(String, nullable=False) # Store passcode hashes
    Role = Column(String, default="Police Officer") # Administrator | Senior Officer | Police Officer

class PoliceStation(Base):
    __tablename__ = "police_station"
    
    StationID = Column(String, primary_key=True, index=True)
    Name = Column(String, nullable=False)
    District = Column(String, nullable=False)

class Crime(Base):
    __tablename__ = "crime"

    CaseMasterID = Column(String, primary_key=True, index=True)
    CrimeNo = Column(String, unique=True, index=True, nullable=False)
    CaseNo = Column(String, unique=True, index=True, nullable=False)
    District = Column(String, index=True)
    CrimeRegisteredDate = Column(String, nullable=False) # e.g. "2025-06-19"
    IncidentFromDate = Column(String, nullable=False)
    IncidentToDate = Column(String, nullable=False)
    PoliceStationID = Column(String, ForeignKey("police_station.StationID"), nullable=False)
    PolicePersonID = Column(String, ForeignKey("officer.OfficerID"), nullable=False)
    CrimeMajorHead = Column(String, index=True, nullable=False)
    CrimeMinorHead = Column(String, nullable=False)
    GravityOffence = Column(String, nullable=False) # Heinous | Non-Heinous
    CaseStatus = Column(String, default="Open") # Open | Under Investigation | Chargesheet Filed | Closed | Pending Trial
    Court = Column(String)
    Latitude = Column(Float, nullable=False)
    Longitude = Column(Float, nullable=False)
    BriefFacts = Column(String)

    # Relationships
    station = relationship("PoliceStation")
    officer = relationship("Officer")
    victims = relationship("Victim", back_populates="crime", cascade="all, delete-orphan")
    accused = relationship("Accused", back_populates="crime", cascade="all, delete-orphan")
    complainants = relationship("Complainant", back_populates="crime", cascade="all, delete-orphan")
    ipc_sections = relationship("IPCSection", back_populates="crime", cascade="all, delete-orphan")
    chargesheet = relationship("Chargesheet", uselist=False, back_populates="crime", cascade="all, delete-orphan")

class Victim(Base):
    __tablename__ = "victim"
    
    id = Column(Integer, primary_key=True, index=True)
    Name = Column(String, nullable=False)
    Age = Column(Integer, nullable=False)
    Gender = Column(String, nullable=False)
    Address = Column(String)
    CrimeNo = Column(String, ForeignKey("crime.CrimeNo"), nullable=False)
    
    crime = relationship("Crime", back_populates="victims")

class Accused(Base):
    __tablename__ = "accused"
    
    id = Column(Integer, primary_key=True, index=True)
    Name = Column(String, nullable=False)
    Age = Column(Integer, nullable=False)
    Gender = Column(String, nullable=False)
    Address = Column(String)
    Status = Column(String, default="Absconding") # Arrested | Absconding | Released on Bail
    CrimeNo = Column(String, ForeignKey("crime.CrimeNo"), nullable=False)
    
    crime = relationship("Crime", back_populates="accused")

class Complainant(Base):
    __tablename__ = "complainant"
    
    id = Column(Integer, primary_key=True, index=True)
    Name = Column(String, nullable=False)
    Age = Column(Integer, nullable=False)
    Gender = Column(String, nullable=False)
    RelationshipToVictim = Column(String)
    CrimeNo = Column(String, ForeignKey("crime.CrimeNo"), nullable=False)
    
    crime = relationship("Crime", back_populates="complainants")

class IPCSection(Base):
    __tablename__ = "ipc_section"
    
    id = Column(Integer, primary_key=True, index=True)
    Act = Column(String, default="IPC 1860")
    Section = Column(String, nullable=False)
    CrimeNo = Column(String, ForeignKey("crime.CrimeNo"), nullable=False)
    
    crime = relationship("Crime", back_populates="ipc_sections")

class Chargesheet(Base):
    __tablename__ = "chargesheet"
    
    ChargesheetNo = Column(String, primary_key=True, index=True)
    CrimeNo = Column(String, ForeignKey("crime.CrimeNo"), unique=True, nullable=False)
    FiledDate = Column(String, nullable=False)
    FiledByOfficer = Column(String, nullable=False)
    
    crime = relationship("Crime", back_populates="chargesheet")

class Prediction(Base):
    __tablename__ = "prediction"
    
    id = Column(Integer, primary_key=True, index=True)
    District = Column(String, nullable=False)
    CurrentCases = Column(Integer, nullable=False)
    PredictedCases = Column(Integer, nullable=False)
    Growth = Column(Float, nullable=False)
    RiskScore = Column(Integer, nullable=False)
    Confidence = Column(Integer, nullable=False)

class Patrol(Base):
    __tablename__ = "patrol"
    
    id = Column(String, primary_key=True, index=True) # e.g. "rec-01"
    Area = Column(String, nullable=False)
    District = Column(String, nullable=False)
    CrimeType = Column(String, nullable=False)
    Priority = Column(String, nullable=False) # High | Medium | Low
    OfficersRequired = Column(Integer, nullable=False)
    RecommendedTime = Column(String, nullable=False)
    Reason = Column(String, nullable=False)
    Confidence = Column(Integer, nullable=False)
    Lat = Column(Float, nullable=False)
    Lng = Column(Float, nullable=False)
    Dispatched = Column(Boolean, default=False)

class Notification(Base):
    __tablename__ = "notification"
    
    id = Column(String, primary_key=True, index=True) # e.g. "not-1"
    Title = Column(String, nullable=False)
    Description = Column(String, nullable=False)
    Time = Column(String, nullable=False)
    Severity = Column(String, default="info") # danger | warning | success | info
    Read = Column(Boolean, default=False)
    ActionPath = Column(String)
