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
    <div className="w-full h-full flex flex-col">
      {/* Logo at Top (only one, larger, good looking) */}
      <div className="flex items-center justify-center h-24 border-b border-gray-200 dark:border-gray-700 gap-3">
        <img src={`/images/${encodeURIComponent('neurostudentcap.png')}`} alt="NeuroSync logo" className="w-12 h-12 object-contain" />
        <span className="text-3xl font-extrabold tracking-tight text-[#1d243c] dark:text-white select-none">NeuroSync</span>
      </div>
      {/* Navigation Items */}
      <nav className="flex-1 w-full px-3 lg:px-4 py-6 flex flex-col gap-2">
        {SidebarItems.map((item, index) => (
          <Link
            key={index}
            to={item.to}
            onClick={() => callBack(false)}
            className={`w-full text-left py-2 px-4 rounded-lg transition-all duration-200 text-sm lg:text-base font-medium ${
              isActive(item.to)
                ? 'bg-[#5236B4] text-white shadow-md'
                : 'text-[#515464] hover:bg-[#ADA6DD] hover:text-[#5236B4]'
            }`}
          >
            {item.value}
          </Link>
        ))}
      </nav>
      {/* Bottom Section: Only Sign Out Button (large and styled) */}
      <section className="shrink-0 w-full p-6 border-t border-[#ADA6DD] bg-[#FAFAFC] flex justify-center">
        <SignOutButton className="w-full max-w-[200px] py-3 text-lg font-semibold rounded-xl bg-[#5236B4] text-white hover:bg-[#ADA6DD] hover:text-[#5236B4] transition-all duration-200 shadow-lg" />
      </section>
    </div>
  )
}