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
      <div className="visible pt-10 lg:hidden px-4">
        <div className="flex justify-between items-center">
          <Menu
            onClick={handleMenuSelect}
            className="w-6 h-6 cursor-pointer"
          />
          <Link to="/company/jobs">
            <h3 className="text-lg hover:bg-[#bec8ff] dark:hover:bg-gray-700 border border-black dark:border-gray-600 rounded-3xl px-3 py-2 font-semibold flex items-center">
              NeuroSync Company
            </h3>
          </Link>
          <div className="flex items-center gap-2.5">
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