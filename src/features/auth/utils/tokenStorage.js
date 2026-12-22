const KEY = "orthohow.accessToken";

// NOTE: localStorage is simple but readable by any script on the page.
// If the backend can issue an httpOnly cookie instead, replace this file
// (see docs/BACKEND_REQUIREMENTS.md).
export const tokenStorage = {
  get() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  },
  set(token) {
    try { localStorage.setItem(KEY, token); } catch { /* storage unavailable */ }
  },
  clear() {
    try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  },
};
