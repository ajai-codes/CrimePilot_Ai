import api from "./api";

export const getPatrolRecommendations = async () => {
  const res = await api.get("/patrol/recommendations");
  return res.data;
};

export const dispatchPatrol = async (id) => {
  const res = await api.post(`/patrol/dispatch/${id}`);
  return res.data;
};
