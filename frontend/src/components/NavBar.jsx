import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiUser,
  FiCalendar,
  FiInfo,
  FiLogOut,
  FiChevronDown,
  FiHeadphones,
  FiMenu,
  FiX,
  FiMapPin,
  FiArrowUpRight,
  FiShield,
} from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import { getStoredUser, logoutUser, getPropertyTypes } from "../api";
import LocationSelector from "./LocationSelector";

const NavBar = () => {
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [propertyTypesLoading, setPropertyTypesLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(() => {
    try {
      const saved = localStorage.getItem("stayluxe_location");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const [currentUser, setCurrentUser] = useState(() => getStoredUser());

  useEffect(() => {
    setCurrentUser(getStoredUser());
    setProfileOpen(false);
    setMenuOpen(false);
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

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const handleLocationConfirm = (locationData) => {
    setSelectedLocation(locationData);
    setMenuOpen(false);
  };

  const navigateTo = (path) => {
    navigate(path);
    setProfileOpen(false);
    setMenuOpen(false);
  };

  const userName =
    currentUser?.full_name ||
    currentUser?.name ||
    currentUser?.username ||
    "Guest User";

  const userEmail = currentUser?.email || "";

  const userInitial = userName.trim().charAt(0).toUpperCase();

  const isActiveProperty = (value) =>
    location.pathname === `/properties/${value}`;

  const profileLinks = [
    {
      label: "My Profile",
      description: "Manage your account",
      path: "/profile",
      icon: FiUser,
    },
    {
      label: "My Bookings",
      description: "View your reservations",
      path: "/my-bookings",
      icon: FiCalendar,
    },
    {
      label: "About StayLuxe",
      description: "Discover our story",
      path: "/about_us",
      icon: FiInfo,
    },
    {
      label: "Contact Support",
      description: "We're here to help",
      path: "/contact",
      icon: FiHeadphones,
    },
  ];

  return (
    <nav className="fixed top-0 left-0 z-[1000] w-full px-3 sm:px-5 lg:px-8 pt-3">
      <div className="max-w-[1440px] mx-auto">
        {/* MAIN NAVBAR */}
        <div className="relative bg-white/95 backdrop-blur-2xl border border-slate-200/80 rounded-2xl shadow-[0_8px_35px_rgba(20,43,80,0.09)]">
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-7 py-3">
            {/* LOGO + LOCATION */}
            <div className="flex items-center gap-5 lg:gap-8 min-w-0">
              <button
                onClick={() => navigateTo("/")}
                className="flex-shrink-0"
                aria-label="Go to homepage"
              >
                <img
                  src="/logo.png"
                  alt="StayLuxe"
                  className="w-28 sm:w-32 lg:w-36 object-contain"
                />
              </button>

              <div className="hidden lg:block">
                <LocationSelector
                  selectedLocation={selectedLocation}
                  onLocationConfirm={handleLocationConfirm}
                />
              </div>
            </div>

            {/* DESKTOP PROPERTY NAVIGATION */}
            <div className="hidden md:flex items-center justify-center gap-1 lg:gap-2">
              {propertyTypesLoading ? (
                <span className="text-sm text-slate-400 px-4">Loading...</span>
              ) : (
                propertyTypes.map((type) => {
                  const active = isActiveProperty(type.value);

                  return (
                    <button
                      key={type.value}
                      onClick={() => navigateTo(`/properties/${type.value}`)}
                      className={`relative px-3 lg:px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                        active
                          ? "bg-[#EFF6FF] text-[#2685E8]"
                          : "text-[#52627A] hover:text-secondary hover:bg-[#EFF6FF]"
                      }`}
                    >
                      {type.name}

                      {active && (
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-5 h-[2px] rounded-full bg-[#2685E8]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* PROFILE / LOGIN */}
            <div className="hidden md:flex items-center gap-3 flex-shrink-0">
              <a
                href="https://property-booking-zmy1.vercel.app/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#142B50] text-[#142B50] text-sm font-semibold hover:bg-[#EFF6FF] hover:border-[#2685E8] hover:text-[#2685E8] transition-all duration-300 whitespace-nowrap"
              >
                <FiShield className="text-base" />
                Admin Login
                <FiArrowUpRight className="text-sm" />
              </a>

              {!currentUser && (
                <button
                  onClick={() => navigateTo("/login")}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#142B50] text-white text-sm font-semibold hover:bg-[#2685E8] transition-all duration-300 shadow-md shadow-blue-950/10"
                >
                  Login
                  <FiArrowUpRight className="text-base" />
                </button>
              )}

              {currentUser && (
                <div ref={profileRef} className="relative">
                  {/* PROFILE TRIGGER */}
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    aria-label="Toggle profile menu"
                    aria-expanded={profileOpen}
                    className={`flex items-center gap-3 transition-all duration-200
                     
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#142B50] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                      {userInitial || <FaUserCircle />}
                    </div>
                  </button>

                  {/* CLEAN PROFILE DROPDOWN */}
                  <div
                    className={`absolute right-0 top-full z-50 mt-3 w-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_35px_rgba(20,43,80,0.12)] transition-all duration-200 origin-top-right ${
                      profileOpen
                        ? "visible translate-y-0 opacity-100"
                        : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    {/* USER */}
                    <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-sm font-bold text-[#20244c]">
                        {userInitial}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#20244c]">
                          {userName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {userEmail || "Welcome to StayLuxe"}
                        </p>
                      </div>
                    </div>

                    {/* LINKS */}
                    <div className="p-2">
                      {profileLinks.map((item) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.path}
                            onClick={() => navigateTo(item.path)}
                            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#F3F8FD]"
                          >
                            <Icon className="shrink-0 text-[17px] text-slate-500 transition-colors group-hover:text-[#078BDA]" />
                            <span className="flex-1 text-[13px] font-medium text-slate-700 transition-colors group-hover:text-[#20244c]">
                              {item.label}
                            </span>
                            <FiArrowUpRight className="text-xs text-slate-300 transition-colors group-hover:text-[#078BDA]" />
                          </button>
                        );
                      })}
                    </div>

                    {/* LOGOUT */}
                    <div className="border-t border-slate-100 p-2">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-red-50"
                      >
                        <FiLogOut className="shrink-0 text-[17px] text-red-500" />
                        <span className="text-[13px] font-medium text-red-500">
                          Logout
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* MOBILE MENU TOGGLE */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="md:hidden w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#142B50] flex items-center justify-center hover:bg-blue-100 transition-all"
            >
              {menuOpen ? (
                <FiX className="text-xl" />
              ) : (
                <FiMenu className="text-xl" />
              )}
            </button>
          </div>

          {/* MOBILE NAVIGATION */}
          <div
            className={`md:hidden overflow-hidden transition-all duration-300 ${
              menuOpen
                ? "max-h-[850px] opacity-100 border-t border-slate-100"
                : "max-h-0 opacity-0"
            }`}
          >
            <div className="p-4 sm:p-5 space-y-5">
              {/* MOBILE LOCATION */}
              <div className="lg:hidden">
                <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-3">
                  Your Location
                </p>

                <LocationSelector
                  selectedLocation={selectedLocation}
                  onLocationConfirm={handleLocationConfirm}
                />
              </div>

              {/* PROPERTY LINKS */}
              <div>
                <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-400 mb-3">
                  Explore Stays
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {propertyTypes.map((type) => {
                    const active = isActiveProperty(type.value);

                    return (
                      <button
                        key={type.value}
                        onClick={() => navigateTo(`/properties/${type.value}`)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                          active
                            ? "bg-[#EFF6FF] text-[#2685E8] border border-blue-100"
                            : "bg-slate-50 text-[#142B50] hover:bg-[#EFF6FF]"
                        }`}
                      >
                        {type.name}
                        <FiArrowUpRight className="text-base" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* MOBILE ACCOUNT */}
              {currentUser && (
                <div className="bg-[#142B50] rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center font-bold">
                      {userInitial}
                    </div>

                    <div className="min-w-0">
                      <p className="text-white text-sm font-bold truncate">
                        {userName}
                      </p>
                      <p className="text-blue-100/70 text-xs truncate">
                        {userEmail}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {!currentUser && (
                <button
                  onClick={() => navigateTo("/login")}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#142B50] text-white font-semibold hover:bg-[#2685E8] transition-all"
                >
                  Login to StayLuxe
                  <FiArrowUpRight />
                </button>
              )}
              <a
                href="https://property-booking-zmy1.vercel.app/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-[#142B50] text-[#142B50] text-sm font-semibold hover:bg-[#EFF6FF] hover:text-[#2685E8] transition-all duration-300"
              >
                <FiShield className="text-lg" />
                Admin Login
                <FiArrowUpRight />
              </a>
              {/* MOBILE MENU LINKS */}
              <div className="border-t border-slate-100 pt-3 space-y-1">
                {profileLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.path}
                      onClick={() => navigateTo(item.path)}
                      className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-medium text-[#142B50] hover:bg-[#EFF6FF] transition-all"
                    >
                      <Icon className="text-lg text-[#2685E8]" />
                      {item.label}
                    </button>
                  );
                })}

                {currentUser && (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-all"
                  >
                    <FiLogOut className="text-lg" />
                    Logout
                  </button>
                )}
              </div>

              {/* BRAND FOOTER */}
              <div className="text-center pt-2">
                <p className="text-[10px] tracking-[0.15em] uppercase text-slate-400 font-semibold">
                  Stay Better. Live Luxuriously.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
