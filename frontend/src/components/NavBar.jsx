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
import { VscLocation } from "react-icons/vsc";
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
  <nav className="fixed top-0 left-0 w-full z-[1000] px-3 md:px-6 pt-3">
    <div className="max-w-7xl mx-auto bg-white/95 backdrop-blur-xl
      border border-blue-100/80 shadow-[0_8px_30px_rgba(11,43,85,0.09)]
      rounded-2xl">

      {/* DESKTOP NAVBAR */}
      <div className="flex items-center justify-between px-4 lg:px-7 py-3">

        {/* LOGO + LOCATION */}
        <div className="flex items-center gap-5 lg:gap-8">

          <img
            src="./logo.png"
            alt="StayLuxe"
            className="w-28 lg:w-32 object-contain cursor-pointer"
            onClick={() => {
              navigate("/");
              window.scrollTo(0, 0);
            }}
          />

          <div className="hidden md:block">
            <LocationSelector
              selectedLocation={selectedLocation}
              onLocationConfirm={handleLocationConfirm}
            />
          </div>
        </div>

        {/* PROPERTY NAVIGATION */}
        <div className="hidden md:flex items-center gap-2 lg:gap-3">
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
                  className={`relative px-4 lg:px-5 py-2.5 rounded-xl
                    text-sm lg:text-base font-semibold
                    transition-all duration-300 cursor-pointer
                    ${
                      isActive
                        ? "bg-[#EAF5FF] text-[#0756A5]"
                        : "text-[#172D4D] hover:bg-[#F0F7FF] hover:text-[#078BDA]"
                    }`}
                >
                  {type.name}

                  <span
                    className={`absolute bottom-1 left-1/2
                      -translate-x-1/2 h-[2px] rounded-full
                      bg-[#078BDA] transition-all duration-300
                      ${
                        isActive
                          ? "w-6"
                          : "w-0 group-hover:w-6"
                      }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* PROFILE / LOGIN */}
        <div className="hidden md:flex items-center gap-3">

          {!currentUser && (
            <button
              onClick={() => navigate("/login")}
              className="px-6 py-2.5 rounded-xl bg-[#0B2B55]
                text-white text-sm font-semibold
                hover:bg-[#078BDA] shadow-md
                shadow-blue-900/10 transition-all duration-300"
            >
              Login
            </button>
          )}

          {currentUser && (
            <div ref={profileRef} className="relative">

              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-label="Toggle profile menu"
                aria-expanded={profileOpen}
                className="w-11 h-11 rounded-full
                  bg-[#EAF5FF] border border-blue-100
                  flex items-center justify-center
                  hover:bg-[#DCEEFF] transition-all"
              >
                <FaUserCircle className="text-3xl text-[#0B2B55]" />
              </button>

              <div
                className={`absolute right-0 top-full mt-3 w-60
                  bg-white rounded-2xl border border-blue-100
                  shadow-[0_12px_35px_rgba(11,43,85,0.13)]
                  py-2 transition-all duration-200 z-50
                  ${
                    profileOpen
                      ? "visible opacity-100 translate-y-0"
                      : "invisible opacity-0 -translate-y-2"
                  }`}
              >

                <button
                  onClick={() => {
                    navigate("/profile");
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-5 py-3
                    text-sm text-[#172D4D] hover:bg-[#F0F7FF]
                    hover:text-[#078BDA] transition"
                >
                  <FiUser className="text-lg" />
                  My Profile
                </button>

                <button
                  onClick={() => {
                    navigate("/my-bookings");
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-5 py-3
                    text-sm text-[#172D4D] hover:bg-[#F0F7FF]
                    hover:text-[#078BDA] transition"
                >
                  <FiCalendar className="text-lg" />
                  My Bookings
                </button>

                <button
                  onClick={() => {
                    navigate("/about_us");
                    setProfileOpen(false);
                  }}
                  className="flex items-center gap-3 w-full px-5 py-3
                    text-sm text-[#172D4D] hover:bg-[#F0F7FF]
                    hover:text-[#078BDA] transition"
                >
                  <FiInfo className="text-lg" />
                  About Us
                </button>

                <a
                  href="/contact"
                  className="flex items-center gap-3 w-full px-5 py-3
                    text-sm text-[#172D4D] hover:bg-[#F0F7FF]
                    hover:text-[#078BDA] transition"
                >
                  <IoMdHeadset className="text-lg" />
                  Contact Support
                </a>

                <div className="border-t border-blue-50 my-2" />

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-5 py-3
                    text-sm text-red-600 hover:bg-red-50 transition"
                >
                  <FiLogOut className="text-lg" />
                  Logout
                </button>

              </div>
            </div>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          className="md:hidden w-10 h-10 rounded-xl
            bg-[#EAF5FF] text-[#0B2B55]
            flex items-center justify-center"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <IoMenuOutline className="text-2xl" />
        </button>

      </div>

      {/* MOBILE MENU */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300
          ${
            menuOpen
              ? "max-h-[650px] opacity-100 border-t border-blue-100"
              : "max-h-0 opacity-0"
          }`}
      >
        <div className="p-5 space-y-4">

          <div>
            <p className="text-xs font-semibold text-[#647C98] mb-2">
              YOUR LOCATION
            </p>

            <LocationSelector
              selectedLocation={selectedLocation}
              onLocationConfirm={handleLocationConfirm}
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#647C98] mb-2">
              EXPLORE PROPERTIES
            </p>

            {propertyTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => {
                  navigate(`/properties/${type.value}`);
                  setMenuOpen(false);
                }}
                className="flex items-center justify-between w-full
                  px-4 py-3 rounded-xl text-sm font-semibold
                  text-[#172D4D] hover:bg-[#EAF5FF]
                  hover:text-[#078BDA] transition"
              >
                {type.name}
                <FiChevronDown className="-rotate-90" />
              </button>
            ))}
          </div>

          {!currentUser && (
            <button
              onClick={() => {
                navigate("/login");
                setMenuOpen(false);
              }}
              className="w-full py-3 rounded-xl bg-[#0B2B55]
                text-white font-semibold hover:bg-[#078BDA] transition"
            >
              Login
            </button>
          )}

          <div className="border-t border-blue-100 pt-3 space-y-1">

            {[
              { label: "My Profile", path: "/profile", icon: FiUser },
              { label: "My Bookings", path: "/my-bookings", icon: FiCalendar },
              { label: "About Us", path: "/about_us", icon: FiInfo },
            ].map(({ label, path, icon: Icon }) => (
              <button
                key={path}
                onClick={() => {
                  navigate(path);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-3 w-full px-4 py-3
                  rounded-xl text-sm font-medium text-[#172D4D]
                  hover:bg-[#EAF5FF] transition"
              >
                <Icon className="text-lg text-[#078BDA]" />
                {label}
              </button>
            ))}

            <a
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-3
                rounded-xl text-sm font-medium text-[#172D4D]
                hover:bg-[#EAF5FF] transition"
            >
              <IoMdHeadset className="text-lg text-[#078BDA]" />
              Contact Support
            </a>

            {currentUser && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-4 py-3
                  rounded-xl text-sm font-medium text-red-600
                  hover:bg-red-50 transition"
              >
                <FiLogOut className="text-lg" />
                Logout
              </button>
            )}
          </div>

        </div>
      </div>

    </div>
  </nav>
);


};

export default NavBar;
