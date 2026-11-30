import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import {
  AdminAuthProvider,
} from "./Dashboard/auth/AdminAuthContext";
import useAdminAuth from "./Dashboard/auth/AdminAuthContext";
import AdminRoutes from "./Dashboard/admin/AdminRoutes";
import OwnerRoutes from "./Dashboard/owner/OwnerRoutes";

import { ROLES } from "./Dashboard/auth/roles";


function RootRedirect() {
  const { loading, user } = useAdminAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === ROLES.PROPERTY_OWNER) {
    return <Navigate to="/owner/dashboard" replace />;
  }

  if ([ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/owner-login" element={<Navigate to="/owner/login" replace />} />
      <Route path="/owner/*" element={<OwnerRoutes />} />
      <Route path="/*" element={<AdminRoutes />} />
    </Routes>
  );
}


function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <AppRoutes />
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;