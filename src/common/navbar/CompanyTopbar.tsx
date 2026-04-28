// Theme toggle intentionally removed per request
import { Link } from 'react-router-dom'
import { useAuth, getDefaultRedirectPath } from '@/context/AuthContext'

const CompanyTopbar = () => {
  const { user } = useAuth()
  // For company users we want to go to the company profile/dashboard page
  const profilePath =
    user?.role === 'student'
      ? '/profile'
      : user?.role === 'company'
      ? '/company/dashboard'
      : getDefaultRedirectPath(user?.role)

  return (
    // Desktop topbar only; starts after the sidebar (lg:left-64)
    <div className="hidden lg:flex fixed top-0 left-0 right-0 lg:left-64 h-16 bg-white border-b border-gray-200 z-40 items-center px-6">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <Link to="/company/dashboard" className="text-sm font-medium text-gray-700">
            <span className="text-sm font-large">Welcome,</span>
            <span className="ml-2 font-semibold bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">
              Company
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link to={profilePath} className="block">
            <img
              src="/images/profileicon1.png"
              alt="profile"
              className="w-12 h-12 rounded-full object-cover cursor-pointer"
            />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CompanyTopbar
