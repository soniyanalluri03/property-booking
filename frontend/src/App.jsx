
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useState } from "react";

import NavBar from "./components/NavBar";
import SignUp from "./pages/SignUp";
import Home from "./pages/Home";
import SearchPage from "./pages/SearchPage";
import HotelDetails from "./pages/HotelDetails";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import Booking from "./pages/Booking";
import AboutUs from "./pages/AboutUs";
import ProfilePage from "./pages/ProfilePage";
import MyBookings from "./pages/MyBookings";
import BookingConfirmation from "./pages/BookingConfirmation";
import PaymentPage from "./pages/PaymentPage";
import FloatingSupport from "./components/FloatingSupport";
import LocationPopup from "./components/LocationPopup";
import PublicBookingTicket from "./pages/PublicBookingTicket";
import BottomNavBar from "./components/BottomNavBar";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import MobileProfile from "./pages/MobileProfile";
import TermsConditions from "./pages/TermsConditions";
import Contact from "./pages/Contact";
import BookingDetails from "./pages/BookingDetails";

function AppWrapper() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}

function App() {
  const [, setCity] = useState(
    localStorage.getItem("userLocation") || ""
  );

  const location = useLocation();

  const isPublicTicket = /^\/booking\/[^/]+\/?$/.test(
    location.pathname
  );

  // Hide website navigation and footer on authentication page
  const isAuthPage = location.pathname === "/login";

  const hidePublicUI =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/owner") ||
    location.pathname.startsWith("/hotel");

  const hideGlobalUI = hidePublicUI || isAuthPage;

  return (
    <>
      <ScrollToTop />

      {!isPublicTicket && !isAuthPage && (
        <LocationPopup onLocationSet={setCity} />
      )}

      {!hideGlobalUI && <NavBar />}

      <Routes>
        {/* Dashboard Routes */}
        <Route
          path="/owner/*"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        <Route
          path="/hotel/*"
          element={<Navigate to="/admin/dashboard" replace />}
        />

        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/:city" element={<Home />} />
        <Route path="/properties/:propertyType" element={<SearchPage />} />
        <Route path="/:city_area/search" element={<SearchPage />} />
        <Route path="/:city_area/:name" element={<HotelDetails />} />
        <Route path="/:city_area/:name/booking" element={<Booking />} />

        {/* Authentication */}
        <Route path="/login" element={<SignUp />} />

        <Route path="/about_us" element={<AboutUs />} />
        <Route
          path="/booking/:bookingId"
          element={<PublicBookingTicket />}
        />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/terms-conditions" element={<TermsConditions />} />
        <Route path="/mobile-profile" element={<MobileProfile />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route
          path="/my-bookings/:bookingId"
          element={<BookingDetails />}
        />
        <Route
          path="/booking-confirmation"
          element={<BookingConfirmation />}
        />
        <Route path="/payment" element={<PaymentPage />} />
      </Routes>

      {/* Footer and Contact Section */}
      {!hideGlobalUI && (
        <>
          <ContactSection />
          <Footer />
        </>
      )}

      {/* Floating and Mobile Navigation */}
      {!isPublicTicket && !isAuthPage && <FloatingSupport />}

      {!hideGlobalUI && <BottomNavBar />}
    </>
  );
}

export default AppWrapper;
