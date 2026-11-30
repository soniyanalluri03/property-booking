import { Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "../layout/AdminLayout";

import Dashboard from "./pages/Dashboard";
import HotelsList from "./pages/HotelsList";
import AddHotel from "./pages/AddHotel";
import EditHotel from "./pages/EditHotel";
import ViewHotel from "./pages/ViewHotel";

import AdminBookings from "./pages/AdminBookings";
import AdminTransactions from "./pages/AdminTransactions";

import UserList from "./pages/UserList";
import AddUser from "./pages/AddUser";
import EditUser from "./pages/EditUser";
import ViewUser from "./pages/ViewUser";

import AdminList from "./pages/AdminList";
import AddAdmin from "./pages/AddAdmin";
import EditAdmin from "./pages/EditAdmin";

import MasterData from "./pages/MasterData";
import Ads from "./pages/Ads";
import Coupons from "./pages/Coupons";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import AdminLogin from "../pages/AdminLogin";

import ProtectedRoute from "../auth/ProtectedRoute";
import { ROLES } from "../auth/roles";
import useAdminAuth from "../auth/AdminAuthContext";
import ViewAdmin from "./pages/ViewAdmin";

const ADMIN_ONLY = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
const PROPERTY_ROLES = [ROLES.SUPER_ADMIN, ROLES.ADMIN];

function PermissionRoute({ permission, children }) {
  const { loading, hasPermission } = useAdminAuth();

  if (loading) {
    return null;
  }

  // Prevent direct URL access when the required permission is missing.
  if (!hasPermission(permission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default function AdminRoutes() {
  return (
    <Routes>
      {/* Public Login */}
      <Route path="/login" element={<AdminLogin />} />
      {/* Protected Admin Layout */}
      <Route
        element={
          <ProtectedRoute allow={ADMIN_ONLY}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route index element={<Dashboard />} />

        <Route path="dashboard" element={<Dashboard />} />

        {/* Profile */}
        <Route path="profile" element={<Profile />} />

        <Route path="profile/edit" element={<EditProfile />} />

        {/* Properties */}
        <Route
          path="hotels"
          element={
            <ProtectedRoute allow={PROPERTY_ROLES}>
              <PermissionRoute permission="properties.view">
                <HotelsList />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="hotel/add"
          element={
            <ProtectedRoute allow={PROPERTY_ROLES}>
              <PermissionRoute permission="properties.create">
                <AddHotel />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="hotels/edit/:id"
          element={
            <ProtectedRoute allow={PROPERTY_ROLES}>
              <PermissionRoute permission="properties.update">
                <EditHotel />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="hotels/view/:id"
          element={
            <ProtectedRoute allow={PROPERTY_ROLES}>
              <PermissionRoute permission="properties.view">
                <ViewHotel />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* Bookings */}
        <Route path="bookings" element={<AdminBookings />} />

        {/* Transactions */}
        <Route path="transactions" element={<AdminTransactions />} />

        {/* User Management */}
        <Route
          path="users"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <UserList />
            </ProtectedRoute>
          }
        />

        <Route
          path="users/add"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <AddUser />
            </ProtectedRoute>
          }
        />

        <Route
          path="users/edit/:id"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <EditUser />
            </ProtectedRoute>
          }
        />
        {/* View individual customer details without leaving the protected admin layout. */}
        <Route
          path="users/view/:id"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <ViewUser />
            </ProtectedRoute>
          }
        />

        {/* Admin Management */}
        <Route
          path="admins"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <PermissionRoute permission="admins.view">
                <AdminList />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="admins/add"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <PermissionRoute permission="admins.create">
                <AddAdmin />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="admins/view/:id"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <PermissionRoute permission="admins.view">
                <ViewAdmin />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="admins/edit/:id"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <PermissionRoute permission="admins.update">
                <EditAdmin />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* Master Data */}
        <Route
          path="master-data"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <MasterData />
            </ProtectedRoute>
          }
        />

        {/* Ads */}
        <Route
          path="ads"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <PermissionRoute permission="ads.view">
                <Ads />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* Coupons */}
        <Route
          path="coupons"
          element={
            <ProtectedRoute allow={ADMIN_ONLY}>
              <PermissionRoute permission="coupons.view">
                <Coupons />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
