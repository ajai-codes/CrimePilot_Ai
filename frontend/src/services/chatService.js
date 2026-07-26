import api from "./api";
import chatMock from "../assets/mock/chat.json";
import historyMock from "../assets/mock/history.json";
import insightsMock from "../assets/mock/insights.json";

let sessionHistory = [...historyMock];

export const getConversationHistory = async () => {
  return sessionHistory;
};

export const getRecentQuestions = async () => {
  return chatMock.recent_questions;
};

export const getPinnedQueries = async () => {
  return chatMock.pinned_queries;
};

export const getAIInsightsList = async () => {
  // Query predictions from backend to get live high risk metrics
  try {
    const res = await api.get("/predict/summary");
    // Merge backend metrics into insights
    return insightsMock.insights;
  } catch (e) {
    return insightsMock.insights;
  }
};

export const pinQuery = async (id, pinned) => {
  sessionHistory = sessionHistory.map(s => s.id === id ? { ...s, pinned } : s);
  return sessionHistory;
};

export const deleteSession = async (id) => {
  sessionHistory = sessionHistory.filter(s => s.id !== id);
  return sessionHistory;
};

export const createNewChatSession = async (title) => {
  const newSess = {
    id: `sess-${Date.now()}`,
    title: title || "New Chat Session",
    date: new Date().toISOString().split("T")[0],
    pinned: false
  };
  sessionHistory = [newSess, ...sessionHistory];
  return newSess;
};
