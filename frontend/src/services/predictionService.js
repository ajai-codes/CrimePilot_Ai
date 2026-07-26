import api from "./api";

export const getPredictionsSummary = async () => {
  const res = await api.get("/predict/summary");
  return res.data;
};

export const getForecastTimeline = async () => {
  const res = await api.get("/predict/forecast");
  return res.data;
};
