import api from "./api";
import districtsMock from "../assets/mock/districts.json";
import stationsMock from "../assets/mock/stations.json";
import officersMock from "../assets/mock/officers.json";

export const getDistrictsList = async () => {
  const res = await api.get("/crimes/districts");
  return res.data;
};

export const getStationsList = async () => {
  const res = await api.get("/crimes/stations");
  return res.data;
};

export const getOfficersList = async () => {
  const res = await api.get("/crimes/officers");
  return res.data;
};

export const getFIRsList = async (filters = {}, limit = 50, offset = 0, sortKey = "CrimeRegisteredDate", sortOrder = "desc") => {
  const res = await api.get("/crimes", {
    params: {
      ...filters,
      limit,
      offset,
      sortKey,
      sortOrder
    }
  });
  return res.data;
};

export const getFIRDetails = async (caseMasterId) => {
  const res = await api.get(`/crimes/${caseMasterId}`);
  return res.data;
};

export const getHeatmapPoints = async (filters = {}) => {
  const res = await api.get("/crimes", {
    params: {
      ...filters,
      limit: 1000 // High limit to load all coordinates for heatmap mapping
    }
  });
  
  return res.data.firs.map((c) => ({
    id: c.CaseMasterID,
    crimeNo: c.CrimeNo,
    lat: c.Latitude,
    lng: c.Longitude,
    intensity: c.GravityOffence === "Heinous" ? 0.8 : 0.4,
    district: c.District,
    category: c.CrimeMajorHead,
    gravity: c.GravityOffence,
    status: c.CaseStatus,
    date: c.CrimeRegisteredDate,
    station: c.PoliceStation.Name,
    officer: c.PoliceOfficer.Name
  }));
};

export const askAICopilot = async (question, history = []) => {
  const res = await api.post("/chat", { 
    question,
    history: history.map(h => ({ sender: h.sender, text: h.text }))
  });
  return res.data;
};
