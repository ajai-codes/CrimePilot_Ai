import axios from "axios";

// Base API configuration (preconfigured for future Zoho Catalyst API integration)
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Delay helper to mock real network latency during the hackathon demo
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default api;
