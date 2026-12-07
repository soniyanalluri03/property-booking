
import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaFileAlt,
  FaTicketAlt,
  FaBell,
  FaCalendarAlt,
  FaQuestionCircle,
  FaPhoneAlt,
  FaChevronRight,
  FaSignOutAlt,
} from "react-icons/fa";

const menuGroups = [
  [
    {
  label: "Profile",
  icon: FaUser,
  to: "/mobile-profile",
  isActive: (path) =>
    path === "/mobile-profile" ||
    path === "/profile" ||
    path === "/login",
},
    { label: "My Bookings", icon: FaFileAlt, path: "/my-bookings" },
    { label: "Notifications", icon: FaBell, path: "/my-bookings" },
  ],
  [
    { label: "Explore Properties", icon: FaCalendarAlt, path: "/properties/resort" },
    { label: "About stayluxe", icon: FaQuestionCircle, path: "/about_us" },
    { label: "Contact", icon: FaPhoneAlt, path: "/contact" },
  ],
];

export default function MobileProfile() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userName =
    user?.full_name ||
    user?.name ||
    user?.username ||
    "stayluxe Traveller";

  const initial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] px-4 pb-6 pt-25 md:hidden ">
      {/* User Card */}
      <section className="flex items-center gap-4 rounded-[28px] bg-gradient-to-r from-[#078BDA] to-[#20244c] p-5 text-white shadow-lg">
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border-2 border-white/20 bg-white/20 text-3xl font-bold">
          {initial}
        </div>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold">
            {userName}
          </h1>
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="mt-2 text-sm underline underline-offset-4"
          >
            View Profile
          </button>
        </div>
      </section>

      {/* Menu Groups */}
      <div className="mt-6 space-y-5">
        {menuGroups.map((group, groupIndex) => (
          <section
            key={groupIndex}
            className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm"
          >
            {group.map(({ label, icon: Icon, path }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(path)}
                className="flex min-h-[60px] w-full items-center gap-4 px-5 text-left transition hover:bg-orange-50/50"
              >
                <Icon className="shrink-0 text-lg text-[#078BDA]" />

                <span className="flex-1 text-sm font-medium text-[#20244c]">
                  {label}
                </span>

                <FaChevronRight className="text-xs text-slate-400" />
              </button>
            ))}
          </section>
        ))}

        {/* Logout */}
        <section className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm">
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[60px] w-full items-center gap-4 px-5 text-left transition hover:bg-red-50"
          >
            <FaSignOutAlt className="text-lg text-red-500" />
            <span className="flex-1 text-sm font-medium text-red-500">
              Log out
            </span>
            <FaChevronRight className="text-xs text-slate-400" />
          </button>
        </section>
      </div>
    </div>
  );
}
