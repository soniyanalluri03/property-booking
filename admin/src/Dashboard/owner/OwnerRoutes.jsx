import { Routes, Route, Navigate } from "react-router-dom";
import OwnerLayout from "../layout/OwnerLayout";
import OwnerMyHotels from "./pages/OwnerMyHotels";
import OwnerBookings from "./pages/OwnerBookings";
import ViewOwnerBooking from "./pages/ViewOwnerBooking";
import EditOwnerBooking from "./pages/EditOwnerBooking";
import OwnerPricings from "./pages/OwnerPricings";
import OwnerEarnings from "./pages/OwnerEarnings";
import OwnerViewHotel from "./pages/OwnerViewHotel";
import OwnerDashboard from "./pages/OwnerDashboard";
import AddOwnerProperty from "./pages/AddOwnerProperty";
import EditOwnerProperty from "./pages/EditOwnerProperty";
import ProtectedRoute from "../auth/ProtectedRoute";
import { ROLES } from "../auth/roles";
import OwnerProfile from "./pages/OwnerProfile";
import EditOwnerProfile from "./pages/EditOwnerProfile";
import OwnerLogin from "./pages/OwnerLogin";
export default function OwnerRoutes() {
  return (
    <Routes>
      {/* 🔐 PROTECTED OWNER PANEL */}
      {/* Public Owner Login */}
      <Route path="login" element={<OwnerLogin />} />

      {/* Protected Owner Panel */}
      <Route
        element={
          <ProtectedRoute allow={[ROLES.PROPERTY_OWNER]}>
            <OwnerLayout />
          </ProtectedRoute>
        }
      >
        {/* DEFAULT REDIRECT */}
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<OwnerDashboard />} />
        <Route path="properties" element={<OwnerMyHotels />} />
        <Route path="properties/view/:id" element={<OwnerViewHotel />} />
        <Route path="bookings" element={<OwnerBookings />} />
        <Route path="bookings/view/:id" element={<ViewOwnerBooking />} />
        <Route path="bookings/edit/:id" element={<EditOwnerBooking />} />
        <Route path="pricings" element={<OwnerPricings />} />
        <Route path="earnings" element={<OwnerEarnings />} />
        <Route path="properties/add" element={<AddOwnerProperty />} />
        <Route path="profile" element={<OwnerProfile />} />
        <Route path="profile/edit" element={<EditOwnerProfile />} />
        <Route path="properties/edit/:id" element={<EditOwnerProperty />} />
      </Route>

      {/* ❌ OWNER 404 */}
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}
