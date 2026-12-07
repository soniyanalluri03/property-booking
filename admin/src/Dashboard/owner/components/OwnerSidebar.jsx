import { NavLink, useNavigate } from "react-router-dom";
import { IoClose } from "react-icons/io5";

import {
  FaHome,
  FaHotel,
  FaCalendarAlt,
  FaSignOutAlt,
} from "react-icons/fa";

import { RiMoneyRupeeCircleFill } from "react-icons/ri";

import useAdminAuth from "../../auth/AdminAuthContext";

const items = [
  {
    to: "/owner/dashboard",
    label: "Dashboard",
    icon: <FaHome />,
  },
  {
    to: "/owner/properties",
    label: "Properties",
    icon: <FaHotel />,
  },
  {
    to: "/owner/bookings",
    label: "Bookings",
    icon: <FaCalendarAlt />,
  },
  {
    to: "/owner/earnings",
    label: "Earnings",
    icon: <RiMoneyRupeeCircleFill />,
  },
];

/* =========================================================
   OWNER SIDEBAR
========================================================= */

export default function OwnerSidebar({
  mobileSidebarOpen,
  setMobileSidebarOpen,
  sidebarCollapsed,
}) {
  return (
    <>
      {/* =====================================================
          DESKTOP SIDEBAR
      ====================================================== */}
      <aside
        className={`
          fixed
          left-0
          top-0
          z-40
          hidden
          h-screen
          overflow-visible
          border-r
          border-gray-300
          bg-white
          lg:block
          transition-all
          duration-300

          ${
  sidebarCollapsed
    ? "w-[100px]"
    : "w-[250px]"
}
        `}
      >
        <SidebarContent collapsed={sidebarCollapsed} />
      </aside>

      {/* =====================================================
          MOBILE SIDEBAR
      ====================================================== */}
      <div
        className={`
          fixed
          left-0
          top-0
          z-50
          h-full
          w-64
          bg-white
          shadow-xl
          transition-transform
          duration-300
          lg:hidden

          ${
            mobileSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close menu"
          className="
            absolute
            right-4
            top-4
            z-10
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            text-2xl
            text-[#20244c]
            transition
            hover:bg-gray-100
          "
        >
          <IoClose />
        </button>

        <SidebarContent collapsed={false} />
      </div>

      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}
      {mobileSidebarOpen && (
        <div
          className="
            fixed
            inset-0
            z-40
            bg-black/40
            lg:hidden
          "
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
    </>
  );
}

/* =========================================================
   SIDEBAR CONTENT
========================================================= */

function SidebarContent({ collapsed }) {
  const navigate = useNavigate();
  const { logout } = useAdminAuth();

  return (
    <div
      className={`
        relative
        flex
        h-full
        flex-col p-4
      `}
    >
      {/* ===================================================
    LOGO AREA
==================================================== */}
<div
  className="
    flex
    h-16
    shrink-0
    items-center
    justify-center
    border-b
    border-gray-100
  "
>
  <img
    src={collapsed ? "/icon.png" : "/logo.png"}
    alt="stayluxe"
    onClick={() => navigate("/owner/dashboard")}
    className={`cursor-pointer object-contain ${
      collapsed ? "w-6" : "h-10"
    }`}
  />
</div>

      {/* ===================================================
          MENU
      ==================================================== */}
      {/* ===================================================
    MENU
==================================================== */}
<nav className="mt-5 space-y-1">
  {items.map((item) => (
    <div
      key={item.to}
      className="relative group"
    >
      <NavLink
        to={item.to}
        className={({ isActive }) =>
          `
            relative
            flex
            h-12
            items-center
            rounded-lg
            text-md
            transition-colors
            duration-200

            ${
              collapsed
                ? "justify-center px-2"
                : "gap-3 px-3"
            }

            ${
              isActive
                ? "bg-[#20244c]/20 font-semibold text-[#20244c]"
                : "text-gray-700 hover:bg-gray-100"
            }
          `
        }
      >
        {/* ICON */}
        <span
          className="
            flex
            h-6
            w-6
            shrink-0
            items-center
            justify-center
            text-lg
          "
        >
          {item.icon}
        </span>

        {/* LABEL - EXPANDED */}
        {!collapsed && (
          <span className="whitespace-nowrap">
            {item.label}
          </span>
        )}
      </NavLink>

      {/* =================================================
          COLLAPSED HOVER LABEL
      ================================================== */}
      {collapsed && (
        <div
          className="
            pointer-events-none
            absolute
            left-full
            top-1/2
            z-[9999]
            ml-2
            -translate-y-1/2

            whitespace-nowrap

            rounded-lg

            bg-white

            px-4
            py-2

            text-sm
            font-semibold
            text-[#20244c]

            opacity-0
            shadow-md

            transition-all
            duration-150

            group-hover:opacity-100
            group-hover:translate-x-0

            translate-x-1
          "
        >
          {item.label}
        </div>
      )}
    </div>
  ))}
</nav>

      {/* ===================================================
          LOGOUT
      ==================================================== */}
      <div
        className={`
          absolute
          bottom-6

          ${
            collapsed
              ? "left-3 right-3"
              : "left-4 right-4"
          }
        `}
      >
        <button
          type="button"
          onClick={logout}
          title={
            collapsed
              ? "Logout"
              : undefined
          }
          className={`
            flex
            h-11
            w-full
            items-center
            rounded-lg
            text-sm
            text-red-600
            transition
            hover:bg-red-50

            ${
              collapsed
                ? "justify-center px-2"
                : "gap-3 px-3"
            }
          `}
        >
          <span
            className="
              flex
              h-6
              w-6
              shrink-0
              items-center
              justify-center
            "
          >
            <FaSignOutAlt />
          </span>

          {!collapsed && (
            <span>Logout</span>
          )}
        </button>
      </div>
    </div>
  );
}