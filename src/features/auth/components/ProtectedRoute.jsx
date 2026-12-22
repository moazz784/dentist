import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getHomeForRole } from "../utils/roles";
import { useLanguage } from "../../../i18n/LanguageContext";

export function FullPageLoader() {
  const { t } = useLanguage();
  return (
    <div className="oh-loader" role="status" aria-live="polite">
      <span className="oh-spinner oh-spinner--dark" aria-hidden="true" />
      <span className="oh-visually-hidden">{t("Loading")}</span>
    </div>
  );
}

// Signed-out visitors go to /login. Signed-in users of the wrong type go to their own home.
export default function ProtectedRoute({ roles, children }) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === "loading") return <FullPageLoader />;
  if (status === "guest") return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={getHomeForRole(user.role) ?? "/login"} replace />;
  return children;
}
