"use client"

import { Link } from "react-router-dom"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { SignOutButton } from "@/common/auth/SignOutButton"
import { Building2 } from "lucide-react"

const DashboardNavBar = () => {
  return (
    <div className="hidden lg:block w-full">

      {/* ✅ SAME CONTAINER AS COMPANY */}
      <div className="max-w-7xl mx-auto w-full px-4 pt-10 pb-5">

        <div className="flex flex-col gap-5">

          {/* ✅ TOP ROW */}
          <div className="flex justify-between items-center">

            <Link to="/dashboard">
              <h3 className="text-3xl hover:bg-[#bec8ff] dark:hover:bg-gray-700 border border-black dark:border-gray-600 rounded-3xl px-3 py-2.5 font-semibold flex items-center gap-2">
                
                {/* ✅ ICON ADDED */}
                <Building2 className="w-5 h-5" />
                
                NeuroSync Student
              </h3>
            </Link>

            {/* RIGHT SIDE */}
            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <SignOutButton />
            </div>

          </div>

        </div>
      </div>
    </div>
  )
}

export default DashboardNavBar
