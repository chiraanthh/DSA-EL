import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token automatically if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- AUTH ----
export const loginUser = (data) => API.post("/login", data);
export const signupUser = (data) => API.post("/signup", data);

// ---- TASKS ----
export const getTasks = () => API.get("/tasks");
export const createTask = (data) => API.post("/tasks", data);

// ---- SCHEDULE ----
export const getSchedule = () => API.get("/schedule");

// ---- STATS ----
export const getStats = () => API.get("/stats");

export default API;
