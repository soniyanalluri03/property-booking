import { useState } from "react";
import AdminSidebar from "../admin/components/AdminSidebar";
import Topbar from "../components/Topbar";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* SIDEBAR */}
      <AdminSidebar
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />

      {/* DESKTOP CONTENT AREA */}
      <div
        className={`
          min-h-screen
          transition-all
          duration-300
          ${
            sidebarCollapsed
              ? "lg:ml-[60px]"
              : "lg:ml-[250px]"
          }
        `}
      >
        {/* TOPBAR */}
        <Topbar
          setMobileSidebarOpen={setMobileSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />

        {/* MAIN CONTENT */}
        <main
          className="
            min-w-0
            px-4
            md:px-6
            pb-10
            pt-6
          "
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
