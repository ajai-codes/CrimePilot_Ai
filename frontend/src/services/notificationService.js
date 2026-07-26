import api from "./api";

export const getNotifications = async () => {
  const res = await api.get("/notification/unread");
  return res.data;
};

export const markAsRead = async (id) => {
  const res = await api.post(`/notification/read/${id}`);
  // Return the updated notifications list
  return getNotifications();
};

export const markAllAsRead = async () => {
  await api.post("/notification/read-all");
  return getNotifications();
};

export const getUnreadCount = async () => {
  const list = await getNotifications();
  return list.filter(n => !n.read).length;
};
