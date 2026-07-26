import api from "./api";

export const getAnalyticsStats = async (filters = {}) => {
  const res = await api.get("/analytics/stats", { params: filters });
  return res.data;
};
