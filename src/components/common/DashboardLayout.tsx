import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Loader from "@/components/ui/loader";
import { Toaster } from "@/components/ui/sonner";
import { ThemeToggle } from '@/components/ui/theme-toggle';

interface DashboardLayoutProps {
  Sidebar: React.ComponentType<{ callBack: React.Dispatch<React.SetStateAction<boolean>> }>;
  Navbar: React.ComponentType;
  roleTitle: string;
  profileLink: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  Sidebar,
  Navbar,
  roleTitle,
  profileLink
}) => {
  const sidebarWidth = 256;

  // Dummy callback since we removed toggleability
  const setSidebarOpen = () => {};

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch (e) { console.error(e); }
    }
  }, []);

  const displayName = user?.name ? user.name : 'User';

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen w-full flex overflow-x-hidden transition-colors duration-300">
      {/* Fixed Sidebar */}
      <aside
        className="fixed left-0 top-0 h-screen z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800"
        style={{ width: sidebarWidth }}
      >
        <Sidebar callBack={setSidebarOpen} />
      </aside>

      {/* Main Content Area */}
      <div 
        className="flex flex-col flex-1 min-h-screen"
        style={{ marginLeft: sidebarWidth }}
      >
        {/* Fixed Header */}
        <header 
          className="fixed top-0 right-0 h-20 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center px-6 lg:px-8"
          style={{ left: sidebarWidth }}
        >
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Navbar />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden xs:block">
                <ThemeToggle />
              </div>
              <Link to={profileLink} className="relative group flex items-center gap-3 pl-4 py-1.5 pr-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700">
                <div className="hidden md:flex flex-col items-end justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-none mb-1">{roleTitle}</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white leading-none">{displayName}</span>
                </div>
                <div className="relative w-9 h-9 rounded-full border-2 border-white dark:border-slate-600 overflow-hidden shadow-sm">
                   <img 
                    src="/images/profileicon1.png" 
                    alt="Profile" 
                    className="w-full h-full object-cover" 
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=User&background=random' }}
                   />
                </div>
              </Link>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 pt-20">
          <div className='p-4 pt-0 mt-3'>
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          </div>
          <Toaster />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
