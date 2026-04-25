import { Outlet } from "react-router-dom"
import { Suspense, useState } from "react"
import { AppSidebar as StudentSidebar } from '@/common/sidebar/StudentSidebar'
import StudentDashboardNavbar from '@/common/navbar/StudentDashboardNavbar'
import Loader from "@/components/ui/loader"


const StudentLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="bg-white dark:bg-gray-900 min-h-screen w-full flex">
      {/* Fixed Full-Height Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 z-30 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg">
        <StudentSidebar callBack={setMobileMenuOpen} />
      </aside>

      {/* Main Area: Navbar + Content */}
      <div className="flex flex-col flex-1 min-h-screen ml-0 lg:ml-64">
        {/* Top Navbar (not full width, sits right of sidebar) */}
        <header className="fixed top-0 left-0 lg:left-64 right-0 h-24 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 sm:px-6 md:px-8">
          <div className="w-full">
            <StudentDashboardNavbar />
          </div>
        </header>

        {/* Main Content Area (scrollable, under navbar, right of sidebar) */}
        <main className="flex-1 pt-24 px-0 sm:px-0 md:px-0 lg:px-0 overflow-y-auto min-h-0 bg-white dark:bg-gray-900">
          <div className="p-4 sm:p-6 md:p-8 lg:p-8">
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      {/* Mobile Menu Overlay (unchanged) */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  )
}

export default StudentLayout

