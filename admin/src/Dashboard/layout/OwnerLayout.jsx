import { useState } from "react";
import OwnerSidebar from "../owner/components/OwnerSidebar";
import Topbar from "../components/Topbar";
import { Outlet } from "react-router-dom";

export default function OwnerLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <OwnerSidebar
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />

      <div
        className={`
          min-h-screen
          transition-all
          duration-300
          ${
            sidebarCollapsed
              ? "lg:ml-[100px]"
              : "lg:ml-[250px]"
          }
        `}
      >
        <Topbar
          setMobileSidebarOpen={setMobileSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />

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