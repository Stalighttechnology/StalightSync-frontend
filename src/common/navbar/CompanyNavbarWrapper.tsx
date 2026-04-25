// src/common/navbar/CompanyNavbarWrapper.tsx

import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Menu } from "lucide-react";
import CompanyNavbar from "./CompanyNavbar";
import { CompanySidebar } from "@/common/sidebar/CompanySidebar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SignOutButton } from "@/common/auth/SignOutButton";

const CompanyNavbarWrapper = () => {
  const [isMenuSelected, setInMenuSelected] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleMenuSelect = () => {
    setInMenuSelected((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setInMenuSelected(false);
      }
    };

    if (isMenuSelected) {
      document.addEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "hidden";
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [isMenuSelected]);

  return (
    <>
      {/* Mobile top bar */}
      <div className="visible pt-6 lg:hidden px-4">
        <div className="flex justify-between items-center bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3">
          <button
            onClick={handleMenuSelect}
            className="text-gray-500 hover:text-gray-700 p-1.5 rounded-md hover:bg-gray-100 transition-all duration-200"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <Link to="/company/jobs">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <span className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">
                NeuroSync
              </span>
            </h3>
          </Link>
          
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </div>

      {/* Mobile sidebar */}
      {isMenuSelected && (
        <div ref={sidebarRef}>
          <CompanySidebar callBack={setInMenuSelected} />
        </div>
      )}

      {/* Desktop navbar */}
      <CompanyNavbar />
    </>
  );
};

export default CompanyNavbarWrapper;