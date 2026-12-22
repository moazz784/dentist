// Fake backend for testing every UI state without a real API.
// Enable with VITE_USE_MOCK=true. Cheat-sheet is in README.md.
import { normalizeRole, ROLES } from "../utils/roles";

const USERS_KEY = "orthohow.mock.users";
const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const seed = [
  { id: "d1", fullName: "Dr. Mona Hassan", email: "doctor@orthohow.test", password: "Passw0rd1", role: "doctor" },
  { id: "c1", fullName: "Dr. Karim Adel", email: "consultant@orthohow.test", password: "Passw0rd1", role: "consultant" },
];

const loadUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) ?? seed; } catch { return seed; }
};
const saveUsers = (u) => { try { localStorage.setItem(USERS_KEY, JSON.stringify(u)); } catch { /* ignore */ } };

const httpError = (status, data = {}) => Object.assign(new Error(`Mock ${status}`), { response: { status, data } });
const networkError = () => Object.assign(new Error("Network Error"), { request: {} });
const publicUser = ({ password, ...rest }) => rest;

export const mockAuthApi = {
  async login({ email, password }) {
    await delay();
    const e = email.toLowerCase();
    if (e.startsWith("offline")) throw networkError();
    if (e.startsWith("server")) throw httpError(500);
    if (e.startsWith("ratelimit")) throw httpError(429, { code: "RATE_LIMITED" });
    if (e.startsWith("pending")) throw httpError(403, { code: "ACCOUNT_PENDING" });
    if (e.startsWith("locked")) throw httpError(403, { code: "ACCOUNT_LOCKED" });
    if (e.startsWith("unknownrole")) {
      return { token: "mock-token:x", user: { id: "u9", fullName: "Test", email, role: "admin" } };
    }
    const user = loadUsers().find((u) => u.email.toLowerCase() === e && u.password === password);
    if (!user) throw httpError(401, { code: "INVALID_CREDENTIALS" });
    return { token: `mock-token:${user.id}`, user: publicUser(user) };
  },

  async register(payload) {
    await delay();
    const users = loadUsers();
    if (payload.email.toLowerCase().startsWith("server")) throw httpError(500);
    if (users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      throw httpError(409, { code: "EMAIL_EXISTS", errors: { email: "This email is already registered." } });
    }
    const user = { id: `u${Date.now()}`, ...payload, role: normalizeRole(payload.role || ROLES.USER) };
    saveUsers([...users, user]);
    // Consultants need approval in this mock; other accounts are signed in right away.
    if (user.role === "consultant") return { token: null, user: null, pending: true };
    return { token: `mock-token:${user.id}`, user: publicUser(user) };
  },

  async me() {
    await delay(300);
    const token = localStorage.getItem("orthohow.accessToken") ?? "";
    const id = token.split(":")[1];
    const user = loadUsers().find((u) => u.id === id);
    if (!user) throw httpError(401);
    return publicUser(user);
  },

  async forgotPassword({ email }) {
    await delay();
    if (email.toLowerCase().startsWith("offline")) throw networkError();
    if (email.toLowerCase().startsWith("ratelimit")) throw httpError(429, { code: "RATE_LIMITED" });
    // eslint-disable-next-line no-console
    console.info("[mock] Reset link: /reset-password?token=valid-token  (use token=expired to test an expired link)");
    return { message: "ok" };
  },

  async resetPassword({ token, password }) {
    await delay();
    if (token !== "valid-token") throw httpError(400, { code: "TOKEN_EXPIRED" });
    const users = loadUsers();
    // Mock simplification: updates the seeded doctor so you can sign in right after.
    saveUsers(users.map((u) => (u.email === "doctor@orthohow.test" ? { ...u, password } : u)));
    return { message: "ok" };
  },
};
