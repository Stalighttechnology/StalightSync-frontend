import { Outlet, Link } from "react-router-dom"
import { Suspense, useEffect, useState } from "react"
import { AppSidebar as StudentSidebar } from '@/common/sidebar/StudentSidebar'
import StudentDashboardNavbar from '@/common/navbar/StudentDashboardNavbar'
import Loader from "@/components/ui/loader"


const StudentLayout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isLarge, setIsLarge] = useState<boolean>(typeof window !== 'undefined' ? window.innerWidth >= 1024 : false)

  useEffect(() => {
    const onResize = () => setIsLarge(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const sidebarWidthPx = 256 // 16rem

  const mainMarginLeft = isLarge && sidebarOpen ? sidebarWidthPx : 0

  return (
    <div className="bg-white dark:bg-gray-900 min-h-screen w-full flex">
      {/* Fixed Full-Height Sidebar (desktop only). We translate it off-screen when closed so the content can shift smoothly. */}
      <aside
        className="hidden lg:flex flex-col fixed left-0 top-0 h-screen z-30 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg student-sidebar"
        style={{ width: sidebarWidthPx, transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform .28s ease' }}
      >
        <StudentSidebar callBack={setMobileMenuOpen} />
      </aside>

      {/* Main Area: Navbar + Content. Margin-left animates to match sidebar visibility on large screens. */}
      <div className="flex flex-col flex-1 min-h-screen" style={{ marginLeft: mainMarginLeft, transition: 'margin-left .28s ease' }}>
        {/* Top Navbar (moves with main content) */}
        <header className="fixed top-0 right-0 h-24 z-20 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 sm:px-6 md:px-8" style={{ left: mainMarginLeft, transition: 'left .28s ease' }}>
          <div className="w-full flex items-center justify-between">
            {/* Left: Hamburger toggles sidebar on desktop; also toggles mobile menu when small */}
            <div className="flex items-center gap-3">
              <button
                aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
                className="lg:inline-flex inline-flex items-center justify-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                onClick={() => setSidebarOpen(prev => !prev)}
              >
                {/* simple hamburger / close icon */}
                {sidebarOpen ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700 dark:text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700 dark:text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>

              {/* Keep existing student navbar content (welcome message) */}
              <div className="hidden lg:block">
                <StudentDashboardNavbar />
              </div>
            </div>

            {/* Right: persistent profile icon (always aligned to right) */}
            <div className="flex items-center gap-4">
              {/* For small screens, show the student navbar content here instead of on the left */}
              <div className="lg:hidden">
                <StudentDashboardNavbar />
              </div>

              <Link to="/dashboard?tab=complete_profile" className="ml-2">
                <img
                  src={`/images/${encodeURIComponent('profileicon1.png')}`}
                  alt="Profile"
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                  onError={(e: any) => { e.currentTarget.onerror = null; e.currentTarget.src = `/images/${encodeURIComponent('profileicon1.png')}` }}
                />
              </Link>
            </div>
          </div>
        </header>

        {/* Main Content Area (scrollable, under navbar) */}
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

