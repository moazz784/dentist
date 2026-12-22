import { Navigate, Route } from "react-router-dom";
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage";
import HomePage from "../features/auth/pages/HomePage";
import GuestRoute from "../features/auth/components/GuestRoute";
import ProtectedRoute from "../features/auth/components/ProtectedRoute";
import UserHome from "../features/auth/pages/UserHome";
import DoctorHome from "../features/auth/pages/DoctorHome";
import ConsultantHome from "../features/auth/pages/ConsultantHome";
import DashboardSectionPage from "../features/auth/pages/DashboardSectionPage";
import DentalUploadPage from "../features/uploads/pages/DentalUploadPage";
import NewMedicalCasePage from "../features/cases/pages/NewMedicalCasePage";
import DoctorCasesPage from "../features/cases/pages/DoctorCasesPage";
import { ROLES, ROLE_HOME } from "../features/auth/utils/roles";

/**
 * Use inside <Routes>:   <Routes>{buildAuthRoutes({ doctorHome: <MyDoctorApp/> })}</Routes>
 * Paths: /login /register /forgot-password /reset-password + account dashboards.
 */
export function buildAuthRoutes({
  userHome = <UserHome />,
  doctorHome = <DoctorHome />,
  consultantHome = <ConsultantHome />,
  dentalUpload = <DentalUploadPage />,
  newMedicalCase = <NewMedicalCasePage />,
} = {}) {
  const guest = (path, Page) => (
    <Route key={path} path={path} element={<GuestRoute><Page /></GuestRoute>} />
  );
  return [
    guest("/login", LoginPage),
    guest("/register", RegisterPage),
    guest("/forgot-password", ForgotPasswordPage),
    guest("/reset-password", ResetPasswordPage),
    <Route key="dental-images" path="/dental-images/*"
      element={<ProtectedRoute>{dentalUpload}</ProtectedRoute>} />,
    <Route key="new-case" path="/new-case/*"
      element={<ProtectedRoute roles={[ROLES.DOCTOR, ROLES.CONSULTANT]}>{newMedicalCase}</ProtectedRoute>} />,
    <Route key="doctor-cases" path="/doctor/cases"
      element={<ProtectedRoute roles={[ROLES.DOCTOR]}><DoctorCasesPage /></ProtectedRoute>} />,
    <Route key="user-section" path="/account/:section"
      element={<ProtectedRoute roles={[ROLES.USER]}><DashboardSectionPage /></ProtectedRoute>} />,
    <Route key="doctor-section" path="/doctor/:section"
      element={<ProtectedRoute roles={[ROLES.DOCTOR]}><DashboardSectionPage /></ProtectedRoute>} />,
    <Route key="consultant-section" path="/consultant/:section"
      element={<ProtectedRoute roles={[ROLES.CONSULTANT]}><DashboardSectionPage /></ProtectedRoute>} />,
    <Route key="user" path={`${ROLE_HOME[ROLES.USER]}/*`}
      element={<ProtectedRoute roles={[ROLES.USER]}>{userHome}</ProtectedRoute>} />,
    <Route key="doctor" path={`${ROLE_HOME[ROLES.DOCTOR]}/*`}
      element={<ProtectedRoute roles={[ROLES.DOCTOR]}>{doctorHome}</ProtectedRoute>} />,
    <Route key="consultant" path={`${ROLE_HOME[ROLES.CONSULTANT]}/*`}
      element={<ProtectedRoute roles={[ROLES.CONSULTANT]}>{consultantHome}</ProtectedRoute>} />,
    <Route key="home" path="/" element={<HomePage />} />,
    <Route key="fallback" path="*" element={<Navigate to="/" replace />} />,
  ];
}
