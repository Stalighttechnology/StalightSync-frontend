import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Loader from "@/components/ui/loader";
import { Toaster } from "@/components/ui/sonner";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { User } from 'lucide-react';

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
  const setSidebarOpen = () => {};

  const [user, setUser] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const load = () => {
      const raw = localStorage.getItem('user_data');
      if (raw) { try { setUser(JSON.parse(raw)); } catch (e) {} }
    };
    load();

    window.addEventListener('storage', load);
    window.addEventListener('user_data:updated', load);
    window.addEventListener('user_data_updated', load);

    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => {
      window.removeEventListener('storage', load);
      window.removeEventListener('user_data:updated', load);
      window.removeEventListener('user_data_updated', load);
      clearInterval(timer);
    };
  }, []);

  const displayName = (user?.first_name && String(user.first_name).trim())
    ? (user?.last_name ? `${user.first_name} ${user.last_name}` : user.first_name)
    : (user?.name ? user.name : (user?.username ?? 'User'));

  const firstName = String(displayName).split(' ')[0];
  const initial   = String(displayName).charAt(0).toUpperCase();

  const getAvatarUrl = () => {
    const pic = user?.profile_picture_url || user?.profilePictureUrl || user?.image;
    if (!pic) return null;
    if (pic.startsWith('http')) return pic;
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
    const baseUrl = apiBaseUrl.replace(/\/api\/?$/, '');
    return `${baseUrl}${pic}`;
  };

  const avatarUrl = getAvatarUrl();

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });


  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen w-full flex overflow-x-hidden transition-colors duration-300">

      {/* ── Sidebar ── */}
      <aside
        className="fixed left-0 top-0 h-screen z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800"
        style={{ width: sidebarWidth }}
      >
        <Sidebar callBack={setSidebarOpen} />
      </aside>

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 min-h-screen min-w-0" style={{ marginLeft: sidebarWidth }}>

        {/* ── Header ── */}
        <header
          className="fixed top-0 right-0 z-40 flex items-center px-6 lg:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800"
          style={{ left: sidebarWidth, height: 64 }}
        >
          <div className="w-full flex items-center justify-between">

            {/* LEFT — Welcome block */}
            <Navbar />

            {/* RIGHT — actions */}
            <div className="flex items-center gap-4" style={{ marginRight: 'var(--removed-body-scroll-bar-size, 0px)' }}>

              {/* Date / Time */}
              <div className="hidden lg:flex flex-col items-end select-none">
                <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 leading-none">
                  {formatDate(currentTime)}
                </span>
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 leading-none mt-0.5">
                  {formatTime(currentTime)}
                </span>
              </div>

              {/* Theme toggle */}
              <ThemeToggle />

              {/* Profile icon button — dark purple circle, photo or human icon */}
              <Link
                to={profileLink}
                title="View Profile"
                className="flex-shrink-0 w-9 h-9 rounded-full overflow-hidden flex items-center justify-center bg-[#6b21a8] hover:bg-[#7e22ce] transition-colors shadow-md border-2 border-white dark:border-slate-700"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const el = e.target as HTMLImageElement;
                      el.style.display = 'none';
                      (el.nextElementSibling as HTMLElement | null)?.style.setProperty('display', 'flex');
                    }}
                  />
                ) : null}
                <User
                  className="w-5 h-5 text-white"
                  style={{ display: avatarUrl ? 'none' : 'block' }}
                />
              </Link>
            </div>
          </div>
        </header>

        {/* ── Content ── */}
        <main className="flex-1 pt-16" style={{ paddingRight: 'var(--removed-body-scroll-bar-size, 0px)' }}>
          <div className="px-6 lg:px-8 pt-4 pb-6">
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
