import React, { useEffect, useState } from 'react'
import { Outlet } from "react-router-dom"
import { Suspense } from "react"
import BatchAdminNavbarWrapper from "@/common/navbar/BatchAdminNavbarWrapper"
import Loader from "@/components/ui/loader"
import { Toaster } from '@/components/ui/sonner'
import { Link } from 'react-router-dom'

const BatchAdminLayout = () => {
  return (
    <div className="admin-theme bg-white dark:bg-gray-900 min-h-screen w-full flex">

      {/* Left Sidebar + mobile handlers */}
      <BatchAdminNavbarWrapper />

      {/* Top Navbar (fixed, to the right of the sidebar on large screens) */}
      <header className="fixed top-0 left-0 lg:left-64 right-0 h-20 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center px-4 sm:px-6 md:px-8">
        <div className="w-full flex items-center justify-between">
          <div>
            <Link to="/batch-admin/dashboard" className="text-lg md:text-xl font-semibold student-heading text-[#1d243c] dark:text-white">
              Welcome Batch Admin!
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <BatchAdminProfile />
          </div>
        </div>
      </header>

      {/* Main content area (scrollable) */}
      <main className="flex-1 pt-20 min-h-0 overflow-y-auto">
        <div className="p-4 sm:p-6 md:p-8">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
          <Toaster />
        </div>
      </main>

    </div>
  )
}

export default BatchAdminLayout

function BatchAdminProfile() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user_data')
      if (raw) setUser(JSON.parse(raw))
    } catch (e) { }
  }, [])

  const initials = (user?.name || 'B').split(' ').map((n: string) => n[0]).slice(0,2).join('').toUpperCase()

  return (
    <Link to="/batch-admin/profile" title={user?.name || 'Profile'} className="rounded-full overflow-hidden w-10 h-10 flex items-center justify-center transition-transform duration-150 hover:scale-105">
      {user?.image ? (
        <img src={user.image} alt={user?.name || 'Profile'} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = '/profile-image.png' }} />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white font-semibold" style={{ background: 'linear-gradient(135deg, var(--admin-primary), var(--admin-accent))' }}>
          <span className="text-sm">{initials}</span>
        </div>
      )}
    </Link>
  )
}