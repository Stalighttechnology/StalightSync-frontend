// src/common/sidebar/CompanySidebar.tsx

import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Building2, X , Calendar} from "lucide-react";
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
      <div className="absolute left-0 top-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-gray-200 dark:border-gray-700">
          <Link to="/company/jobs" onClick={() => callBack(false)}>
            <h3 className="text-base font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
              <Building2 className="w-4 h-4" />
              NeuroSync Company
            </h3>
          </Link>

          <button
            onClick={() => callBack(false)}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-[#bec8ff] dark:bg-gray-700 text-gray-900 dark:text-white font-semibold"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </div>
    </div>
  );
};