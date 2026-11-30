import { Navigate, useLocation } from "react-router-dom";
import useAdminAuth from "./AdminAuthContext";
import { ROLES } from "./roles";

export default function ProtectedRoute({ allow = [], children }) {
  const { user, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-500">
        Loading...
      </div>
    );
  }

  const isOwnerRoute = location.pathname.startsWith("/owner");
  const loginPath = isOwnerRoute ? "/owner/login" : "/login";

  if (!user) {
    return <Navigate to={loginPath} replace />;
  }

  if (!allow.includes(user.role)) {
    if (user.role === ROLES.PROPERTY_OWNER) {
      return <Navigate to="/owner/dashboard" replace />;
    }

    if ([ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(user.role)) {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to={loginPath} replace />;
  }

  return children;
}
