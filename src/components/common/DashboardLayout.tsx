import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Loader from "@/components/ui/loader";
import { Toaster } from "@/components/ui/sonner";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Bell } from "lucide-react";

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
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch (e) { console.error(e); }
    }

    const handleUserUpdate = () => {
      const freshData = localStorage.getItem('user_data');
      if (freshData) {
        try { setUser(JSON.parse(freshData)); } catch (e) { console.error(e); }
      }
    };
    window.addEventListener('storage', handleUserUpdate);
    window.addEventListener('user_data:updated', handleUserUpdate);
    window.addEventListener('user_data_updated', handleUserUpdate);

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => {
      window.removeEventListener('storage', handleUserUpdate);
      window.removeEventListener('user_data:updated', handleUserUpdate);
      window.removeEventListener('user_data_updated', handleUserUpdate);
      clearInterval(timer);
    };
  }, []);

  const getAvatarUrl = () => {
    const pic = user?.profile_picture_url || user?.profilePictureUrl || user?.image;
    if (!pic) return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`;
    if (pic.startsWith('http')) return pic;
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
    const baseUrl = apiBaseUrl.replace(/\/api\/?$/, '');
    return `${baseUrl}${pic}`;
  };

  const displayName = (user?.first_name && String(user.first_name).trim())
    ? (user?.last_name ? `${user.first_name} ${user.last_name}` : user.first_name)
    : (user?.name ? user.name : (user?.username ? user.username : 'User'));

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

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
        className="flex flex-col flex-1 min-h-screen min-w-0"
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

            <div className="flex items-center gap-3 md:gap-5">
              {/* Real-time Date and Time */}
              <div className="hidden lg:flex flex-col items-end justify-center select-none text-right mr-1">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-none mb-1">
                  {formatDate(currentTime)}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 leading-none">
                  {formatTime(currentTime)}
                </span>
              </div>

              {/* Theme Toggle Button */}
              <ThemeToggle />

              {/* Notification Bell Button */}
              <button 
                className="relative p-2 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-md hover:scale-[1.02] transition-all duration-200 text-slate-500 dark:text-slate-400"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse"></span>
              </button>

              {/* Profile Card */}
              <Link to={profileLink} className="relative group flex items-center gap-3 pl-4 py-1.5 pr-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700">
                <div className="hidden md:flex flex-col items-end justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-none mb-1">{roleTitle}</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white leading-none">{displayName}</span>
                </div>
                <div className="relative w-9 h-9 rounded-full border-2 border-white dark:border-slate-600 overflow-hidden shadow-sm">
                   <img 
                    src={getAvatarUrl()} 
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
