// src/layouts/CompanyLayout.tsx
// Layout wrapper — matches BatchAdminLayout / StudentLayout pattern exactly
// Uses CompanyNavbarWrapper (mobile bar + desktop sidebar) and offset content

import { Outlet } from "react-router-dom";
import CompanyNavbarWrapper from "@/common/navbar/CompanyNavbarWrapper";

export default function CompanyLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Navbar (mobile top bar + desktop fixed sidebar) */}
      <CompanyNavbarWrapper />

      {/* Page content offset by sidebar width on desktop */}
      <div>
        <div className="px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}