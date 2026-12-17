import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
function getDefaultHomePath(user) {
  if (!user || !user.role) return "/login";
  if (user.role === "admin") return "/admin/dashboard";
  if (user.role === "farmer") return "/farmer/dashboard";
  if (user.isConsultant && user.consultantStatus === "approved" && !user.consultantSuspended) {
    return "/consultant/dashboard";
  }
  return "/user/dashboard";
}
function ProtectedRoute({ allowedRoles, requireConsultant }) {
  const { user, authInitializing } = useAuth();
  const { t } = useLanguage();
  if (authInitializing) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f6f8f7]">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-600">
          {t("auth.restoringSession")}
        </div>
      </div>;
  }
  if (!user || !user.role) {
    return <Navigate to="/login" replace />;
  }
  if (requireConsultant) {
    const isActiveConsultant = Boolean(
      user.isConsultant && user.consultantStatus === "approved" && !user.consultantSuspended && (user.permissions?.includes("consultant") ?? true)
    );
    if (!isActiveConsultant && user.role !== "admin") {
      return <Navigate to={getDefaultHomePath(user)} replace />;
    }
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultHomePath(user)} replace />;
  }
  return <Outlet />;
}
export {
  ProtectedRoute,
  getDefaultHomePath
};
