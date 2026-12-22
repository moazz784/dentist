import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/authApi";
import { UNAUTHORIZED_EVENT } from "../api/httpClient";
import { tokenStorage } from "../utils/tokenStorage";
import { isKnownRole } from "../utils/roles";

export const AuthContext = createContext(null);

const unknownRoleError = () => Object.assign(new Error("Unknown role"), { appCode: "UNKNOWN_ROLE" });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | guest | authed

  const signOut = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setStatus("guest");
  }, []);

  // Restore the session on page load.
  useEffect(() => {
    let alive = true;
    if (!tokenStorage.get()) {
      setStatus("guest");
      return undefined;
    }
    authApi
      .me()
      .then((u) => {
        if (!alive) return;
        if (!isKnownRole(u?.role)) return signOut();
        setUser(u);
        setStatus("authed");
      })
      .catch(() => alive && signOut());
    return () => { alive = false; };
  }, [signOut]);

  // Any protected call that returns 401 signs the user out.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, signOut);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, signOut);
  }, [signOut]);

  const startSession = useCallback((token, u) => {
    if (!token || !isKnownRole(u?.role)) throw unknownRoleError();
    tokenStorage.set(token);
    setUser(u);
    setStatus("authed");
    return u;
  }, []);

  const login = useCallback(async (credentials) => {
    const { token, user: u } = await authApi.login(credentials);
    return startSession(token, u);
  }, [startSession]);

  // Returns { user } when the backend signs the person in, or { pending } otherwise.
  const register = useCallback(async (payload) => {
    const res = await authApi.register(payload);
    if (res.token && res.user) return { user: startSession(res.token, res.user), pending: false };
    return { user: null, pending: res.pending };
  }, [startSession]);

  const value = useMemo(
    () => ({ user, status, isAuthenticated: status === "authed", login, register, logout: signOut }),
    [user, status, login, register, signOut]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
