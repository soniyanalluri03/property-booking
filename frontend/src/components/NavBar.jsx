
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
} from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import {
  getStoredUser,
  logoutUser,
  getPropertyTypes,
} from "../api";
import LocationSelector from "./LocationSelector";

const NavBar = () => {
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
          Array.isArray(data) ? data : data?.items || data?.data || []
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
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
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

  const userInitial = userName
    .trim()
    .charAt(0)
    .toUpperCase();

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
                <span className="text-sm text-slate-400 px-4">
                  Loading...
                </span>
              ) : (
                propertyTypes.map((type) => {
                  const active = isActiveProperty(type.value);

                  return (
                    <button
                      key={type.value}
                      onClick={() =>
                        navigateTo(`/properties/${type.value}`)
                      }
                      className={`relative px-3 lg:px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                        active
                          ? "bg-[#EFF6FF] text-[#2685E8]"
                          : "text-[#52627A] hover:text-[#142B50] hover:bg-slate-50"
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
                    className={`flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-full border transition-all duration-200 ${
                      profileOpen
                        ? "bg-[#EFF6FF] border-blue-200 shadow-sm"
                        : "bg-white border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-[#142B50] text-white flex items-center justify-center text-sm font-bold shadow-sm">
                      {userInitial || <FaUserCircle />}
                    </div>

                    <div className="text-left hidden lg:block max-w-[110px]">
                      <p className="text-xs font-bold text-[#142B50] truncate">
                        {userName}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        My Account
                      </p>
                    </div>

                    <FiChevronDown
                      className={`text-slate-400 transition-transform duration-200 ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* PROFILE DROPDOWN */}
                  <div
                    className={`absolute right-0 top-full mt-3 w-[300px] bg-white rounded-2xl border border-slate-200 shadow-[0_18px_55px_rgba(20,43,80,0.16)] overflow-hidden transition-all duration-200 origin-top-right z-50 ${
                      profileOpen
                        ? "visible opacity-100 translate-y-0 scale-100"
                        : "invisible opacity-0 -translate-y-2 scale-[0.98]"
                    }`}
                  >

                    {/* USER INFORMATION */}
                    <div className="relative overflow-hidden bg-[#142B50] px-5 py-5">
                      <div className="absolute -right-8 -top-10 w-32 h-32 rounded-full border border-white/10" />
                      <div className="absolute -right-3 -top-5 w-20 h-20 rounded-full bg-[#2685E8]/20" />

                      <div className="relative flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-white text-lg font-bold">
                          {userInitial}
                        </div>

                        <div className="min-w-0">
                          <p className="text-white text-sm font-bold truncate">
                            {userName}
                          </p>
                          <p className="text-blue-100/70 text-xs mt-1 truncate">
                            {userEmail || "Welcome to StayLuxe"}
                          </p>
                        </div>
                      </div>

                      <div className="relative mt-4 flex items-center gap-2 text-[10px] font-semibold tracking-[0.15em] uppercase text-blue-100/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        StayLuxe Member
                      </div>
                    </div>

                    {/* ACCOUNT LINKS */}
                    <div className="p-2">

                      <p className="px-3 pt-2 pb-2 text-[10px] font-bold tracking-[0.16em] uppercase text-slate-400">
                        Your Account
                      </p>

                      {profileLinks.map((item) => {
                        const Icon = item.icon;

                        return (
                          <button
                            key={item.path}
                            onClick={() => navigateTo(item.path)}
                            className="group flex items-center gap-3 w-full px-3 py-3 rounded-xl text-left hover:bg-[#EFF6FF] transition-all duration-200"
                          >
                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-[#52627A] group-hover:bg-white group-hover:text-[#2685E8] transition-all">
                              <Icon className="text-lg" />
                            </div>

                            <div className="flex-1">
                              <p className="text-sm font-semibold text-[#142B50] group-hover:text-[#2685E8] transition-colors">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {item.description}
                              </p>
                            </div>

                            <FiArrowUpRight className="text-slate-300 text-sm group-hover:text-[#2685E8] transition-colors" />
                          </button>
                        );
                      })}
                    </div>

                    {/* LOGOUT */}
                    <div className="border-t border-slate-100 p-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-left text-red-500 hover:bg-red-50 transition-all"
                      >
                        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                          <FiLogOut className="text-lg" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold">
                            Logout
                          </p>
                          <p className="text-[11px] text-red-300 mt-0.5">
                            Sign out of your account
                          </p>
                        </div>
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
                        onClick={() =>
                          navigateTo(`/properties/${type.value}`)
                        }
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
