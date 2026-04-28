// src/layouts/CompanyLayout.tsx
// Layout wrapper — matches BatchAdminLayout / StudentLayout pattern exactly
// Uses CompanyNavbarWrapper (mobile bar + desktop sidebar) and offset content

import { Outlet } from "react-router-dom";
import CompanyNavbarWrapper from "@/common/navbar/CompanyNavbarWrapper";

export default function CompanyLayout() {
  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      {/* Navbar (mobile top bar + desktop fixed sidebar) */}
      <CompanyNavbarWrapper />

      {/* Page content offset by sidebar width on desktop */}
      <div>
        {/* Add top padding so content does not go under the fixed desktop topbar (h-16) */}
        <div className="px-4 pb-6 pt-16 lg:px-8 lg:pb-8 lg:pt-16">
          <Outlet />
        </div>
      </div>
    </div>
  );
}