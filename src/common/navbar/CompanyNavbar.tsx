// src/common/navbar/CompanyNavbar.tsx

import { Link, NavLink } from "react-router-dom";
import { useEffect } from "react";
import { LayoutDashboard, Users, Building2, Calendar } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SignOutButton } from "@/common/auth/SignOutButton";

const NAV_LINKS = [
  { label: "Jobs", href: "/company/jobs", icon: Building2 },
  { label: "Applicants", href: "/company/job-applications", icon: Users },
  { label: "Candidates", href: "/company/candidates", icon: Users },
  { label: "Interviews", href: "/company/interviews", icon: Calendar },
  { label: "Profile", href: "/company/dashboard", icon: LayoutDashboard },
];

const CompanyNavbar = () => {
  useEffect(() => {
    const prevPadding = document.body.style.paddingLeft || "";
    const apply = () => {
      if (window.innerWidth >= 1024) {
        document.body.style.paddingLeft = "16rem";
      } else {
        document.body.style.paddingLeft = "";
      }
    };

    apply();
    window.addEventListener("resize", apply);
    return () => {
      document.body.style.paddingLeft = prevPadding;
      window.removeEventListener("resize", apply);
    };
  }, []);

  return (
    <div className="hidden lg:flex lg:w-64 fixed left-0 top-0 bottom-0 flex-col border-r border-gray-200 bg-white z-30">
      <div className="flex flex-col h-full px-5 py-6 gap-6">
        {/* Logo / Brand */}
        <div>
          <Link to="/company/jobs">
            <h3 className="text-xl font-semibold flex items-center gap-2 hover:scale-[1.02] transition-transform duration-200">
              <Building2 className="w-5 h-5 text-[#7C3AED]" />
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">
                NeuroSync
              </span>
            </h3>
          </Link>
        </div>

        {/* Nav - vertical */}
        <nav className="flex flex-col gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white shadow-sm"
                    : "text-gray-700 hover:bg-purple-50 hover:text-[#7C3AED]"
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* spacer pushes bottom actions to bottom */}
        <div className="flex-1" />

        {/* Bottom actions: Theme toggle and Sign out at bottom */}
        <div className="flex flex-col gap-3 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
          <div>
            <SignOutButton />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyNavbar;