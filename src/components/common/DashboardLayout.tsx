import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import Loader from "@/components/ui/loader";
import { Toaster } from "@/components/ui/sonner";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { User, Menu, Bell, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    document.documentElement.classList.add('dashboard-active');
    document.body.classList.add('dashboard-active');
    return () => {
      document.documentElement.classList.remove('dashboard-active');
      document.body.classList.remove('dashboard-active');
    };
  }, []);

  useEffect(() => {
    const load = () => {
      const raw = localStorage.getItem('user_data');
      if (raw) { try { setUser(JSON.parse(raw)); } catch (e) {} }
    };
    load();

    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
        const response = await fetch(`${apiBaseUrl.replace(/\/api\/?$/, '')}/api/admin/announcements/?type=received`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setUnreadCount(data.unread_count || 0);
        }
      } catch (e) {}
    };

    if (roleTitle === 'Admin Portal' || roleTitle === 'Batch Admin') {
      fetchUnread();
    }

    window.addEventListener('storage', load);
    window.addEventListener('user_data:updated', load);
    window.addEventListener('user_data_updated', load);
    window.addEventListener('announcements_read', fetchUnread);

    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => {
      window.removeEventListener('storage', load);
      window.removeEventListener('user_data:updated', load);
      window.removeEventListener('user_data_updated', load);
      window.removeEventListener('announcements_read', fetchUnread);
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
    <div className="bg-muted/30 dark:bg-background text-foreground h-screen h-[100dvh] w-full flex overflow-hidden transition-colors duration-200">

      {/* ── Mobile Sidebar Backdrop Overlay ── */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 dark:bg-black/60 backdrop-blur-xs lg:hidden transition-opacity duration-200"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed left-0 top-0 h-full z-50 bg-sidebar border-r border-sidebar-border transition-transform duration-200 ease-in-out
          ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
        style={{ width: sidebarWidth }}
      >
        <Sidebar callBack={setIsMobileSidebarOpen} />
      </aside>

      {/* ── Main ── */}
      <div className="flex flex-col flex-1 min-h-0 min-w-0 h-full overflow-hidden lg:ml-64 transition-all duration-200">

        {/* ── Header ── */}
        <header
          className="shrink-0 z-30 flex items-center px-4 lg:px-8 bg-card/95 backdrop-blur-sm border-b border-border shadow-xs transition-all duration-200"
          style={{ height: 64 }}
        >
          <div className="w-full flex items-center justify-between">

            {/* LEFT — Welcome block with Hamburger */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-muted-foreground hover:bg-accent rounded-xl w-10 h-10"
                onClick={() => setIsMobileSidebarOpen(true)}
              >
                <Menu className="w-6 h-6" />
              </Button>
              <Navbar />
            </div>

            {/* RIGHT — actions */}
            <div className="flex items-center gap-3.5">

              {/* Date / Time */}
              <div className="hidden md:flex flex-col items-end select-none">
                <span className="text-[13px] font-semibold text-foreground leading-none">
                  {formatDate(currentTime)}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground leading-none mt-0.5">
                  {formatTime(currentTime)}
                </span>
              </div>

              {/* Theme toggle */}
              <ThemeToggle />

              {/* Announcements Bell */}
              {(roleTitle === 'Admin Portal' || roleTitle === 'Batch Admin') && (
                <Link
                  to={roleTitle === 'Batch Admin' ? '/batch-admin/announcements' : '/admin/announcements'}
                  className="relative flex items-center justify-center w-9 h-9 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
                  title="Announcements"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold text-white bg-destructive rounded-full border-2 border-card translate-x-1/4 -translate-y-1/4">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Profile icon button */}
              <Link
                to={profileLink}
                title="View Profile"
                className="flex-shrink-0 w-9 h-9 rounded-full overflow-hidden flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm border-2 border-card"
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
                  className="w-4 h-4 text-primary-foreground"
                  style={{ display: avatarUrl ? 'none' : 'block' }}
                />
              </Link>
            </div>
          </div>
        </header>

        {/* ── Content ── */}
        <main className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
          <div className="px-4 sm:px-6 lg:px-8 py-5 max-w-[1600px] mx-auto">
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
