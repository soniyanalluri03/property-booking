import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { IoMenu, IoChevronBack, IoChevronForward } from "react-icons/io5";

import { BiSolidBell } from "react-icons/bi";
import {
  FaUserCircle,
  FaQuestionCircle,
  FaSignOutAlt,
  FaEye,
  FaUserEdit,
} from "react-icons/fa";

import useAdminAuth from "../auth/AdminAuthContext";
import { ROLES } from "../auth/roles";

export default function Topbar({
  setMobileSidebarOpen,
  sidebarCollapsed,
  setSidebarCollapsed,
}) {
  const [showMenu, setShowMenu] = useState(false);

  const dropdownRef = useRef(null);

  const navigate = useNavigate();

  const { user, logout } = useAdminAuth();

  const roleConfig = {
    [ROLES.SUPER_ADMIN]: {
      label: "Super Admin",
      home: "/dashboard",
    },

    [ROLES.ADMIN]: {
      label: "Admin",
      home: "/dashboard",
    },

    [ROLES.PROPERTY_OWNER]: {
      label: "Property Owner",
      home: "/owner/dashboard",
    },

    [ROLES.PROPERTY_MANAGER]: {
      label: "Property Manager",
      home: "/dashboard",
    },

    [ROLES.ACCOUNTANT]: {
      label: "Accountant",
      home: "/dashboard",
    },

    [ROLES.CUSTOMER]: {
      label: "Customer",
      home: "/",
    },
  };

  const roleKey = String(user?.role || "")
    .trim()
    .toLowerCase();

  const roleInfo = roleConfig[roleKey] || {
    label: "User",
    home: "/",
  };

  /* =======================================================
     CLOSE DROPDOWN
  ======================================================== */

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }

    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  /* =======================================================
     LOGOUT
  ======================================================== */

  const handleLogout = () => {
    setShowMenu(false);

    logout();

    navigate("/login", {
      replace: true,
    });
  };

  return (
<header
  className="
    sticky
    top-0
    z-30
    flex
    h-20
    w-full
    items-center
    justify-between
    border-b
    border-gray-200
    bg-white
    px-0
    shadow-sm
  "
>
      {/* ===================================================
          LEFT SIDE
      ==================================================== */}
      <div className="flex items-center gap-3">
        {/* DESKTOP COLLAPSE BUTTON */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((current) => !current)}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="
    hidden
    h-10
    w-10
    items-center
    justify-center
    rounded-r-xl
    border
    border-gray-200
    bg-white
    text-[#20244c]
    shadow-sm
    transition-all
    duration-200
    hover:bg-[#20244c]/5
    hover:shadow-md
    lg:flex
  "
        >
          {sidebarCollapsed ? (
            <IoChevronForward className="text-[22px]" />
          ) : (
            <IoChevronBack className="text-[22px]" />
          )}
        </button>

        {/* MOBILE MENU */}
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Open menu"
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            text-2xl
            text-[#20244c]
            transition
            hover:bg-[#20244c]/10
            lg:hidden
          "
        >
          <IoMenu />
        </button>

        {/* ROLE */}
        <span
          className="
            rounded-full
            bg-[#20244c]/10
            px-3
            py-1.5
            text-sm
            font-semibold
            text-[#20244c]
          "
        >
          {roleInfo.label}
        </span>
      </div>

      {/* ===================================================
          RIGHT SIDE
      ==================================================== */}
      <div className="flex items-center gap-5 pr-4 md:pr-6">

        {/* USER */}
<div className="relative" ref={dropdownRef}>
  <button
    type="button"
    onClick={() => setShowMenu((previous) => !previous)}
    aria-label="Open profile menu"
    className="
      flex
      h-11
      w-11
      items-center
      justify-center
      rounded-full
      border
      border-[#20244c]/10
      bg-[#20244c]/5
      text-[#20244c]
      shadow-sm
      transition-all
      duration-200
      hover:border-[#20244c]/20
      hover:bg-[#20244c]/10
      hover:shadow-md
      focus:outline-none
      focus:ring-2
      focus:ring-[#20244c]/20
      cursor-pointer
    "
  >
    <FaUserCircle className="text-[38px]" />
  </button>

  {/* USER DROPDOWN */}
  {showMenu && (
    <div
      className="
        absolute
        right-0
        top-full
        mt-3
        w-[270px]
        overflow-hidden
        rounded-xl
        border
        border-gray-200
        bg-white
        shadow-[0_12px_35px_rgba(0,0,0,0.12)]
        ring-1
        ring-black/5
      "
    >
      {/* USER HEADER */}
      <div className="border-b border-gray-100 bg-gradient-to-br from-[#20244c] to-[#0A1C4F] px-5 py-5">
        <div className="flex items-center gap-3">
          <div
            className="
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-white/15
              text-white
              ring-1
              ring-white/25
            "
          >
            <FaUserCircle className="text-[40px]" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {user?.name || "stayluxe User"}
            </p>

            <p className="mt-1 text-xs font-medium text-white/70">
              {roleInfo.label}
            </p>
          </div>
        </div>
      </div>

      {/* PROFILE ACTIONS */}
      <div className="p-2">
        <button
          type="button"
          onClick={() => {
            setShowMenu(false);
            navigate(
              roleKey === ROLES.PROPERTY_OWNER
                ? "/owner/profile"
                : "/profile",
            );
          }}
          className="
            flex
            w-full
            items-center
            gap-3
            rounded-xl
            px-3
            py-3
            text-left
            text-sm
            font-medium
            text-gray-700
            transition
            hover:bg-[#20244c]/5
            hover:text-[#20244c]
            cursor-pointer
          "
        >
          <span
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              bg-[#20244c]/8
              text-[#20244c]
            "
          >
            <FaEye className="text-[16px]" />
          </span>

          <span>View Profile</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowMenu(false);
            navigate(
              roleKey === ROLES.PROPERTY_OWNER
                ? "/owner/profile/edit"
                : "/profile/edit",
            );
          }}
          className="
            flex
            w-full
            items-center
            gap-3
            rounded-xl
            px-3
            py-3
            text-left
            text-sm
            font-medium
            text-gray-700
            transition
            hover:bg-[#20244c]/5
            hover:text-[#20244c]
            cursor-pointer
          "
        >
          <span
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              bg-[#20244c]/8
              text-[#20244c]
            "
          >
            <FaUserEdit className="text-[16px]" />
          </span>

          <span>Edit Profile</span>
        </button>
      </div>

      {/* LOGOUT */}
      <div className="border-t border-gray-100 p-2">
        <button
          type="button"
          onClick={handleLogout}
          className="
            flex
            w-full
            items-center
            gap-3
            rounded-xl
            px-3
            py-3
            text-left
            text-sm
            font-medium
            text-red-600
            transition
            hover:bg-red-50
          "
        >
          <span
            className="
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-lg
              bg-red-50
              text-red-600
            "
          >
            <FaSignOutAlt className="text-[16px]" />
          </span>

          <span>Logout</span>
        </button>
      </div>
    </div>
  )}
</div>
      </div>
    </header>
  );
}
