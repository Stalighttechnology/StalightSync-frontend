import { Outlet } from "react-router-dom"
import { Suspense } from "react"
import BatchAdminNavbarWrapper from "@/common/navbar/BatchAdminNavbarWrapper"
import Loader from "@/components/ui/loader"

const BatchAdminLayout = () => {
  return (
    <div className="relative isolate h-full w-full bg-white dark:bg-gray-900">

      {/* Background blobs */}
      <div className="pointer-events-none absolute -z-10 right-0 top-0 h-[500px] w-[500px] -translate-x-[10%] translate-y-[20%] bg-[#898da5] dark:bg-gray-700 brightness-200 rounded-full opacity-50 blur-[80px]" />
      <div className="pointer-events-none absolute -z-10 right-0 top-0 h-[500px] w-[500px] -translate-x-[220%] translate-y-[30%] bg-[#5a5f7a] dark:bg-gray-600 brightness-200 rounded-full opacity-50 blur-[80px]" />

      {/* ✅ MAIN CONTAINER (MATCH STUDENT) */}
      <div className="relative z-10 w-full px-4 sm:px-6 md:px-8 max-w-full sm:max-w-[540px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1280px] mx-auto">

        {/* Navbar */}
        <BatchAdminNavbarWrapper />

        {/* Content */}
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>

      </div>
    </div>
  )
}

export default BatchAdminLayout