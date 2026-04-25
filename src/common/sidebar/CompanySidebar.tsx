// src/common/sidebar/CompanySidebar.tsx

import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Building2, X, Calendar } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SignOutButton } from "@/common/auth/SignOutButton";

const NAV_LINKS = [
  { label: "Jobs", href: "/company/jobs", icon: Building2 },
  { label: "Applicants", href: "/company/job-applications", icon: Users },
  { label: "Candidates", href: "/company/candidates", icon: Users },
  { label: "Interviews", href: "/company/interviews", icon: Calendar },
  { label: "Profile", href: "/company/dashboard", icon: LayoutDashboard },
];

interface CompanySidebarProps {
  callBack: React.Dispatch<React.SetStateAction<boolean>>;
}

export const CompanySidebar = ({ callBack }: CompanySidebarProps) => {
  const location = useLocation();

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => callBack(false)}
      />

      {/* Sidebar panel */}
      <div className="absolute left-0 top-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col shadow-lg">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-gray-200">
          <Link to="/company/jobs" onClick={() => callBack(false)}>
            <h3 className="text-base font-semibold flex items-center gap-2 text-gray-900">
              <Building2 className="w-5 h-5 text-[#7C3AED]" />
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">
                NeuroSync
              </span>
            </h3>
          </Link>

          <button
            onClick={() => callBack(false)}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-md hover:bg-gray-100 transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_LINKS.map(({ label, href, icon: Icon }) => {
            const active =
              location.pathname === href ||
              location.pathname.startsWith(href + "/");

            return (
              <Link
                key={href}
                to={href}
                onClick={() => callBack(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white shadow-sm"
                    : "text-gray-700 hover:bg-purple-50 hover:text-[#7C3AED]"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-gray-200 flex items-center justify-between">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </div>
    </div>
  );
};