import api from "./api";

export const getReportsConfig = async () => {
  const res = await api.get("/report/config");
  return res.data;
};

export const generateReport = async (templateId, parameters = {}) => {
  const res = await api.post("/report/generate", {
    templateId,
    officerName: parameters.officerName || "Inspector K. Patil"
  });
  return res.data;
};
