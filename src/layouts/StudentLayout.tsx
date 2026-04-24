import { Outlet } from "react-router-dom"
import { Suspense } from "react"
import { AppSidebar as StudentSidebar } from '@/common/sidebar/StudentSidebar'
import Loader from "@/components/ui/loader"

const StudentLayout = () => {
  return (
    <div className="relative min-h-screen w-full bg-white dark:bg-gray-900">
      <div className="pointer-events-none absolute z-0 right-0 top-0 h-[500px] w-[500px] -translate-x-[10%] translate-y-[20%] bg-[#898da5] dark:bg-gray-700 brightness-200 rounded-full opacity-50 blur-[80px]" />
      <div className="pointer-events-none absolute z-0 right-0 top-0 h-[500px] w-[500px] -translate-x-[20%] translate-y-[30%] bg-[#5a5f7a] dark:bg-gray-600 brightness-200 rounded-full opacity-50 blur-[80px]" />

      <div className="relative z-10 w-full">
        <div className="flex gap-6">
          <div className="hidden lg:block flex-shrink-0">
            <StudentSidebar callBack={() => {}} />
          </div>

          <main className="flex-1 w-full min-w-0">
            <div className="w-full flex flex-col gap-5 pb-10 xl:pb-0 p-4 lg:pl-[280px] lg:pr-8 lg:py-8 min-w-0 max-w-full box-border">
              <Suspense fallback={<Loader />}>
                <Outlet />
              </Suspense>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default StudentLayout

