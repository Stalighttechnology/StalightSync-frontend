import { Outlet } from "react-router-dom"
import { Suspense } from "react"
import AdminNavbarWrapper from "@/common/navbar/AdminNavbarWrapper"
import Loader from "@/components/ui/loader"
import { Toaster } from "@/components/ui/sonner"

const AdminLayout = () => {
  return (
    <div className="relative h-full w-full bg-white dark:bg-gray-900">

      {/* Blur */}
      <div className="pointer-events-none absolute z-0 right-0 top-0 h-[500px] w-[500px] -translate-x-[10%] translate-y-[20%] bg-[#898da5] dark:bg-gray-700 brightness-200 rounded-full opacity-50 blur-[80px]" />
      <div className="pointer-events-none absolute z-0 right-0 top-0 h-[500px] w-[500px] -translate-x-[220%] translate-y-[30%] bg-[#5a5f7a] dark:bg-gray-600 brightness-200 rounded-full opacity-50 blur-[80px]" />

      {/* Content */}
      <div className="relative z-10 w-full max-h-screen px-4 sm:px-6 md:px-8 max-w-full sm:max-w-[540px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1280px] mx-auto">
        <AdminNavbarWrapper />
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
        <Toaster />
      </div>
    </div>
  )
}

export default AdminLayout

