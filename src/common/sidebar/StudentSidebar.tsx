import { Link, useLocation } from "react-router-dom"
import { Dispatch, SetStateAction, useEffect, useState } from "react"
import { SignOutButton } from "@/common/auth/SignOutButton"

const SidebarItems = [
  { value: "Dashboard", to: "/dashboard?tab=dashboard" },
  { value: "Attend Interview", to: "/dashboard?tab=attend_interview" },
  { value: "Learn & Practice", to: "/dashboard?tab=learn_practice" },
  { value: "Interview History", to: "/dashboard?tab=interview_history" },
  { value: "Jobs", to: "/dashboard?tab=jobs" },
  { value: "Applications", to: "/dashboard?tab=applications" },
  { value: "Profile", to: "/dashboard?tab=complete_profile" },
]

export type AppSideBar = {
  callBack: Dispatch<SetStateAction<boolean>>
}

export function AppSidebar({ callBack }: AppSideBar) {
  const [user, setUser] = useState<any>(null)
  const location = useLocation()

  useEffect(() => {
    const userData = localStorage.getItem('user_data')
    if (userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (error) {
        console.error('Error parsing user data:', error)
      }
    }
  }, [])

  const isActive = (path: string) => location.pathname === path || location.search.includes(path.split('?')[1] || '')

  return (
    // 1. Container: Fixed to the left, full viewport height (h-screen), flex column layout
    <div className="fixed top-0 left-0 z-50 w-2/3 lg:w-[280px] max-w-[300px] h-screen flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-xl lg:shadow-none">
      
      {/* Top Section: Logo with proper padding */}
      <div className="p-4 lg:p-6 w-full shrink-0">
        <Link to={'/dashboard'} onClick={() => callBack(() => false)}>
          <h3 className="text-2xl lg:text-3xl hover:bg-[#bec8ff] dark:hover:bg-gray-700 border-[1px] border-black dark:border-gray-600 rounded-3xl px-3 py-2.5 font-semibold flex items-center justify-center">
            NeuroSync
          </h3>
        </Link>
      </div>

      {/* Middle Section: Nav items (flex-1 lets it expand, overflow-y-auto lets it scroll if needed) */}
      <nav className="flex-1 overflow-y-auto w-full px-3 lg:px-4 py-2 flex flex-col gap-2">
        {SidebarItems.map((item, index) => (
          <Link
            key={index}
            to={item.to}
            onClick={() => callBack(() => false)}
            className={`w-full text-left py-2 px-3 rounded-2xl transition-colors ${
              isActive(item.to) ? 'bg-[#1d243c] text-white' : 'text-gray-900 dark:text-white hover:bg-[#e7e9fb] dark:hover:bg-gray-700'
            }`}
          >
            {item.value}
          </Link>
        ))}
      </nav>

      {/* Bottom Section: Profile & Sign Out */}
      {/* mt-auto pushes this to the very bottom. A subtle top border visually separates it. */}
      {user && (
        <section className="mt-auto shrink-0 w-full p-4 lg:p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-4 w-full">
            <Link to="/profile" className="flex items-center gap-2" onClick={() => callBack(() => false)}>
              <div className="w-8 h-8 rounded-full bg-[#1d243c] text-white flex items-center justify-center font-bold text-sm">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="text-sm font-medium dark:text-white">Profile</span>
            </Link>
            <SignOutButton />
          </div>
        </section>
      )}
    </div>
  )
}