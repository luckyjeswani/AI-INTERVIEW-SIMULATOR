-0
  + 21
import axios from "axios";
export const API = "/api";
export const TOKEN_KEY = "aiml.token";
export const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
  timeout: 90000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
    }
    return Promise.reject(err);
  },
);