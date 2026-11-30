import { useState, useRef, useEffect } from "react";
import { IoMdHeadset, IoIosArrowDown } from "react-icons/io";
import { useNavigate, useLocation } from "react-router-dom";
import { IoMenuOutline } from "react-icons/io5";
import { FaUserCircle } from "react-icons/fa";
import {
  FiUser,
  FiCalendar,
  FiInfo,
  FiPhone,
  FiLogOut,
  FiChevronDown,
} from "react-icons/fi";
import { IoMdCall } from "react-icons/io";
import { getStoredUser, logoutUser, getPropertyTypes } from "../api";
import LocationSelector from "./LocationSelector";

const NavBar = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [propertyTypesLoading, setPropertyTypesLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(() => {
    try {
      const saved = localStorage.getItem("tripalt_location");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const dropdownRef = useRef(null);
  const profileRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());

  useEffect(() => {
    setCurrentUser(getStoredUser());
  }, [location.pathname]);

  useEffect(() => {
    const loadPropertyTypes = async () => {
      try {
        setPropertyTypesLoading(true);

        const data = await getPropertyTypes();

        setPropertyTypes(
          Array.isArray(data) ? data : data?.items || data?.data || [],
        );
      } catch (error) {
        console.error("Failed to load property types:", error);
        setPropertyTypes([]);
      } finally {
        setPropertyTypesLoading(false);
      }
    };

    loadPropertyTypes();
  }, []);

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  // const cities = [
  //   "Hyderabad",
  //   "Bangalore",
  //   "Chennai",
  //   "Mumbai",
  //   "Delhi",
  //   "Vijayawada",
  //   "Visakhapatnam",
  // ];

  const handleLocationConfirm = (locationData) => {
    setSelectedLocation(locationData);
    setShowDropdown(false);
    setMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-1000 transition-transform duration-500">
      <div className="w-full xl:w-3/4 2xl:w-2/3 mx-auto flex items-center justify-between py-3 px-4 lg:px-10 xl:px-2 bg-white shadow-md text-black bg-opacity-95 rounded-b-lg">
        {/* LEFT SECTION */}
        <div className="flex items-center md:gap-4">
          <img
            src="./logo.png"
            alt="Logo"
            className="w-20 md:w-28 cursor-pointer mr-4"
            onClick={() => {
              navigate("/");
              window.scrollTo(0, 0);
            }}
          />

          {/* DYNAMIC LOCATION */}
          <div className="hidden md:block">
            <LocationSelector
              selectedLocation={selectedLocation}
              onLocationConfirm={handleLocationConfirm}
            />
          </div>
        </div>
        {/* DYNAMIC PROPERTY TYPES */}
        <div className="hidden md:flex items-center gap-8">
          {propertyTypesLoading ? (
            <span className="text-sm text-gray-500">Loading...</span>
          ) : (
            propertyTypes.map((type) => {
              const isActive =
                location.pathname === `/properties/${type.value}`;

              return (
                <button
                  key={type.value}
                  onClick={() => navigate(`/properties/${type.value}`)}
                  className={`group relative px-5 py-2.5 rounded-xl font-semibold
        transition-all duration-300 ease-out
        border overflow-hidden cursor-pointer
        ${
          isActive
            ? "bg-[#20244c] text-white border-[#20244c] shadow-lg shadow-blue-900/20 scale-[1.02]"
            : "bg-white text-[#20244c] border-transparent hover:border-[#20244c]/30 hover:bg-blue-50 hover:text-[#20244c] hover:-translate-y-0.5 hover:shadow-md"
        }`}
                >
                  {/* Hover background effect */}
                  <span
                    className={`absolute inset-0 rounded-xl bg-gradient-to-r from-blue-50 via-white to-blue-50
          opacity-0 transition-opacity duration-300
          ${isActive ? "hidden" : "group-hover:opacity-100"}`}
                  />

                  {/* Button text */}
                  <span className="relative z-10">{type.name}</span>

                  {/* Animated underline */}
                  <span
                    className={`absolute bottom-1 left-1/2 h-[2px] -translate-x-1/2
          rounded-full bg-[#fc7303]
          transition-all duration-300
          ${
            isActive
              ? "w-8 opacity-100"
              : "w-0 opacity-0 group-hover:w-8 group-hover:opacity-100"
          }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex items-center gap-8">
          {!currentUser && (
            <button
              onClick={() => navigate("/login")}
              className="bg-[#20244c] px-5 mx-1 py-2.5 rounded-lg text-white font-semibold hover:bg-[#fc7303] transition cursor-pointer"
            >
              Login
            </button>
          )}

          {/* PROFILE MENU */}

          {currentUser && (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-label="Toggle profile menu"
                aria-expanded={profileOpen}
                className=" cursor-pointer rounded-full p-1 transition hover:bg-blue-50"
              >
                <FaUserCircle className="text-4xl text-[#20244c] transition hover:text-[#fc7303]" />
              </button>

              <div
                className={`absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-gray-100 bg-white py-1.5 shadow-xl transition-all ${
                  profileOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-1 opacity-0"
                }`}
              >
                <button
                  onClick={() => {
                    navigate("/profile");
                    setProfileOpen(false);
                  }}
                  className="cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 transition hover:bg-orange-50 hover:text-[#20244c]"
                >
                  <FiUser className="shrink-0 text-base text-[#20244c]" />
                  <span>My Profile</span>
                </button>

                <button
                  onClick={() => {
                    navigate("/my-bookings");
                    setProfileOpen(false);
                  }}
                  className=" cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 transition hover:bg-orange-50 hover:text-[#20244c]"
                >
                  <FiCalendar className="shrink-0 text-base text-[#20244c]" />
                  <span>My Bookings</span>
                </button>

                <button
                  onClick={() => {
                    navigate("/about_us");
                    setProfileOpen(false);
                  }}
                  className=" cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 transition hover:bg-orange-50 hover:text-[#20244c]"
                >
                  <FiInfo className="shrink-0 text-base text-[#20244c]" />
                  <span>About Us</span>
                </button>

                <a
                  href="/contact"
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition hover:bg-orange-50 hover:text-[#20244c]"
                >
                  <IoMdHeadset className="shrink-0 text-base text-[#20244c]" />
                  <span>Contact Support</span>
                </a>

                <div className="my-1 border-t border-gray-100" />

                <button
                  onClick={handleLogout}
                  className=" cursor-pointer flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                >
                  <FiLogOut className="shrink-0 text-base" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* MOBILE MENU ICON */}
        <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          <IoMenuOutline className="text-3xl" />
        </button>
      </div>

      {/* MOBILE MENU — FULL FEATURES ADDED */}
      <div
        className={`md:hidden relative z-50 bg-white/95 shadow-lg px-6 rounded-b-lg transition-all duration-300 ${
          menuOpen
            ? "visible max-h-[85vh] overflow-y-auto opacity-100 py-4"
            : "invisible max-h-0 overflow-hidden opacity-0 py-0"
        }`}
      >
        {/* Mobile — LOCATION SELECTOR */}
        <div className="relative z-[60] mb-4">
          <p className="mb-2 text-sm font-semibold text-gray-700">
            Select Location
          </p>

          <LocationSelector
            selectedLocation={selectedLocation}
            onLocationConfirm={handleLocationConfirm}
          />
        </div>

        {/* Login */}
        {!currentUser && (
          <button
            onClick={() => navigate("/login")}
            className="mt-3 bg-orange-400 px-4 py-3 rounded-lg text-black font-semibold w-full shadow hover:bg-orange-500 transition"
          >
            Login
          </button>
        )}

        {/* MOBILE PROFILE MENU */}
        <div className="mt-5 space-y-1 border-t border-gray-200 pt-4">
          <button
            onClick={() => {
              navigate("/profile");
              setMenuOpen(false);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#20244c] transition hover:bg-orange-50"
          >
            <FiUser className="text-base" />
            My Profile
          </button>

          <button
            onClick={() => {
              navigate("/my-bookings");
              setMenuOpen(false);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#20244c] transition hover:bg-orange-50"
          >
            <FiCalendar className="text-base" />
            My Bookings
          </button>

          <button
            onClick={() => {
              navigate("/about_us");
              setMenuOpen(false);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#20244c] transition hover:bg-orange-50"
          >
            <FiInfo className="text-base" />
            About Us
          </button>

          <a
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#20244c] transition hover:bg-orange-50"
          >
            <IoMdHeadset className="text-base" />
            Contact Support
          </a>

          {currentUser && (
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <FiLogOut className="text-base" />
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
