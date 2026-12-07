import { NavLink, useNavigate } from "react-router-dom";
import { IoClose } from "react-icons/io5";

import {
  FaHome,
  FaHotel,
  FaCalendarAlt,
  FaUsers,
  FaUserShield,
  FaSignOutAlt,
  FaBullhorn,
  FaTicketAlt,
} from "react-icons/fa";

import { MdEdit, MdDataset } from "react-icons/md";

import useAdminAuth from "../../auth/AdminAuthContext";
import { ROLES } from "../../auth/roles";

/* =========================================================
   ADMIN SIDEBAR ITEMS
========================================================= */

const items = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: <FaHome />,
    permission: "dashboard.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
      ROLES.PROPERTY_OWNER,
      ROLES.PROPERTY_MANAGER,
      ROLES.ACCOUNTANT,
    ],
  },
  {
    to: "/hotels",
    label: "Properties",
    icon: <FaHotel />,
    permission: "properties.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
      ROLES.PROPERTY_OWNER,
      ROLES.PROPERTY_MANAGER,
    ],
  },
  {
    to: "/bookings",
    label: "Bookings",
    icon: <FaCalendarAlt />,
    permission: "bookings.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
      ROLES.PROPERTY_OWNER,
      ROLES.PROPERTY_MANAGER,
      ROLES.ACCOUNTANT,
    ],
  },
  {
    to: "/users",
    label: "Users",
    icon: <FaUsers />,
    permission: "users.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
    ],
  },
  {
    to: "/admins",
    label: "Admins",
    icon: <FaUserShield />,
    permission: "admins.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
    ],
  },
  {
    to: "/master-data",
    label: "Master Data",
    icon: <MdDataset />,
    permission: "master_data.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
    ],
  },
  {
    to: "/ads",
    label: "Ads",
    icon: <FaBullhorn />,
    permission: "ads.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
    ],
  },
  {
    to: "/coupons",
    label: "Coupons",
    icon: <FaTicketAlt />,
    permission: "coupons.view",
    allow: [
      ROLES.SUPER_ADMIN,
      ROLES.ADMIN,
    ],
  },
];

/* =========================================================
   ADMIN SIDEBAR
========================================================= */

export default function AdminSidebar({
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
          z-50
          hidden
          h-screen
          overflow-visible
          border-r
          border-gray-300
          bg-primary
          lg:block
          transition-all
          duration-300

          ${
            sidebarCollapsed
              ? "w-[60px]"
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
          w-[300px]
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
            text-white
            transition
            hover:bg-white
            hover:text-[#078BDA]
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

  const {
    user,
    logout,
    hasPermission,
  } = useAdminAuth();

  /* =======================================================
     PERMISSION CHECK
  ======================================================== */

  const canSeeItem = (item) => {
    if (!item.allow.includes(user?.role)) {
      return false;
    }

    // Property Owner and Property Manager
    // use property-scoped backend access.
    if (
      user?.role === ROLES.PROPERTY_OWNER ||
      user?.role === ROLES.PROPERTY_MANAGER
    ) {
      return true;
    }

    return hasPermission(item.permission);
  };

  const visibleItems = items.filter(canSeeItem);

  return (
    <div
      className="
        relative
        flex
        h-full
        flex-col
        p-4
      "
    >
      {/* ===================================================
          LOGO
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
          src={
            collapsed
              ? "/icon.png"
              : "/logo_footer.png"
          }
          alt="stayluxe"
          onClick={() =>
            navigate("/dashboard")
          }
          className={`
            cursor-pointer
            object-contain

            ${
              collapsed
                ? "w-7"
                : "h-10"
            }
          `}
        />
      </div>

      {/* ===================================================
          MENU
      ==================================================== */}

      <nav className="mt-5 space-y-1">
        {visibleItems.map((item) => (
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
                      ? "bg-white font-semibold text-[#078BDA]"
                      : "text-white hover:bg-white hover:text-[#078BDA]"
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
                  transition-colors
                  duration-200
                "
              >
                {item.icon}
              </span>

              {/* LABEL */}

              {!collapsed && (
                <span className="whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </NavLink>

            {/* =================================================
                COLLAPSED CUSTOM TOOLTIP
            ================================================== */}

            {collapsed && (
              <div
                className="
                  pointer-events-none
                  absolute
                  left-full
                  top-1/2
                  z-[99999]
                  ml-3
                  -translate-y-1/2
                  translate-x-1

                  whitespace-nowrap

                  rounded-lg
                  border
                  border-[#078BDA]/30

                  bg-white

                  px-4
                  py-2

                  text-sm
                  font-semibold
                  text-[#078BDA]

                  opacity-0

                  shadow-lg

                  transition-all
                  duration-150

                  group-hover:translate-x-0
                  group-hover:opacity-100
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
          className={`
            flex
            h-11
            w-full
            items-center
            rounded-lg
            text-sm
            text-white
            transition
            hover:bg-white
            hover:text-[#078BDA]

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
            <span>
              Logout
            </span>
          )}
        </button>

        {/* COLLAPSED LOGOUT TOOLTIP */}

        {collapsed && (
          <div
            className="
              pointer-events-none
              absolute
              left-full
              top-1/2
              z-[99999]
              ml-3
              -translate-y-1/2
              translate-x-1

              whitespace-nowrap

              rounded-lg
              border
              border-[#078BDA]/30

              bg-white

              px-4
              py-2

              text-sm
              font-semibold
              text-[#078BDA]

              opacity-0

              shadow-lg

              transition-all
              duration-150

              group-hover:translate-x-0
              group-hover:opacity-100
            "
          >
            Logout
          </div>
        )}
      </div>
    </div>
  );
}