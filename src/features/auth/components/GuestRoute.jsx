import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getHomeForRole } from "../utils/roles";
import { FullPageLoader } from "./ProtectedRoute";

// Login / register pages: signed-in users are sent straight to their home.
export default function GuestRoute({ children }) {
  const { status, user } = useAuth();
  if (status === "loading") return <FullPageLoader />;
  const home = status === "authed" ? getHomeForRole(user.role) : null;
  return home ? <Navigate to={home} replace /> : children;
}
