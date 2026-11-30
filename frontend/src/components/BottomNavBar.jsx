
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaHotel,
  FaBell,
  FaUser,
} from "react-icons/fa";
import { IoTicketOutline } from "react-icons/io5";

const navItems = [
  {
    label: "Home",
    icon: FaHome,
    to: "/",
    isActive: (path) => path === "/" || /^\/[^/]+$/.test(path),
  },
  {
  label: "Properties",
  icon: FaHotel,
  to: "/hyderabad/search",
  isActive: (path) =>
    path.startsWith("/properties/") ||
    path.endsWith("/search"),
},
  {
    label: "Bookings",
    icon: IoTicketOutline,
    to: "/my-bookings",
    isActive: (path) =>
      path.startsWith("/my-bookings") ||
      path === "/booking-confirmation",
  },
  {
    label: "Profile",
    icon: FaUser,
    to: "/mobile-profile",
    isActive: (path) =>
      path === "/mobile-profile" ||
      path === "/profile" ||
      path === "/login",
  },
];

export default function BottomNavBar() {
  const location = useLocation();
  const navigate = useNavigate();

const getSearchPath = () => {
  const cityMatch = location.pathname.match(/^\/([^/]+)$/);

  const citySlug =
    cityMatch && !["login", "profile", "about_us"].includes(cityMatch[1])
      ? cityMatch[1]
      : "hyderabad";

  return `/${citySlug}/search`;
};
  const hiddenRoutes = [
    "/admin",
    "/owner",
    "/hotel",
    "/booking/",
  ];

  if (
    hiddenRoutes.some((route) =>
      route === "/booking/"
        ? /^\/booking\/[^/]+\/?$/.test(location.pathname)
        : location.pathname.startsWith(route),
    )
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-[100] border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(32,36,76,0.08)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid h-[68px] max-w-lg grid-cols-4">
        {navItems.map(({ label, icon: Icon, to, isActive }) => {
          const active = isActive(location.pathname);

          return (
            <NavLink
             key={label}
  to={label === "Properties" ? getSearchPath() : to}
  aria-label={label}
  aria-current={active ? "page" : undefined}
              
              onClick={(event) => {
                if (label === "Notifications") {
                  event.preventDefault();
                  navigate("/my-bookings");
                }
              }}
             
              className="flex flex-col items-center justify-center gap-1 transition-colors"
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                  active ? "bg-orange-50" : ""
                }`}
              >
                <Icon
                  className={`text-[19px] ${
                    active ? "text-[#fc7303]" : "text-slate-400"
                  }`}
                />
              </span>

              <span
                className={`text-[10px] font-semibold ${
                  active ? "text-[#20244c]" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>

      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
