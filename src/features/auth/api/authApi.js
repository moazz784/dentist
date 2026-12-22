import http from "./httpClient";
import { ENDPOINTS } from "./endpoints";
import { mockAuthApi } from "./mockAuthApi";
import { normalizeRole } from "../utils/roles";

// Accepts { accessToken | token, user } either at top level or under `data`.
function normalizeAuth(body) {
  const d = body?.data && !body.accessToken && !body.token ? body.data : body ?? {};
  const user = d.user ?? null;
  return {
    token: d.accessToken ?? d.token ?? null,
    user: user ? { ...user, role: normalizeRole(user.role) } : null,
    pending: d.status === "pending" || d.pending === true,
    message: d.message,
  };
}

const realAuthApi = {
  login: async (payload) => normalizeAuth((await http.post(ENDPOINTS.login, payload)).data),
  register: async (payload) => normalizeAuth((await http.post(ENDPOINTS.register, payload)).data),
  me: async () => {
    const body = (await http.get(ENDPOINTS.me)).data;
    const user = body?.user ?? body?.data ?? body;
    return { ...user, role: normalizeRole(user?.role) };
  },
  forgotPassword: async (payload) => (await http.post(ENDPOINTS.forgotPassword, payload)).data,
  resetPassword: async (payload) => (await http.post(ENDPOINTS.resetPassword, payload)).data,
};

export const authApi = import.meta.env.VITE_USE_MOCK === "true" ? mockAuthApi : realAuthApi;
