import axios from "axios";
import { tokenStorage } from "../utils/tokenStorage";

export const UNAUTHORIZED_EVENT = "orthohow:unauthorized";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url ?? "";
    const isAuthForm = /\/auth\/(login|register|forgot-password|reset-password)/.test(url);
    // An expired/invalid token on a protected call -> tell AuthContext to sign out.
    if (error.response?.status === 401 && !isAuthForm && tokenStorage.get()) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

export default http;
