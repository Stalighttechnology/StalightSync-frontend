import React, { useEffect, useState } from 'react';

interface NavbarProps {
  role: 'admin' | 'student' | 'batch-admin' | 'company';
  userName?: string;
}

export const Navbar = ({ role, userName }: NavbarProps) => {
  const [user, setUser] = useState<any>(null);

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
    return () => {
      window.removeEventListener('storage', handleUserUpdate);
      window.removeEventListener('user_data:updated', handleUserUpdate);
    };
  }, []);

  const displayName = (user?.first_name && String(user.first_name).trim())
    ? String(user.first_name).trim()
    : (user?.name ? String(user.name).split(' ')[0] : (userName || 'Student'));

  // Role subtitle based on user role
  const subtitle = role === 'student' ? 'STUDENT DASHBOARD' : `${role.replace('-', ' ').toUpperCase()} PORTAL`;

  return (
    <div className="flex flex-col items-start select-none">
      <h2 className="student-heading text-xl lg:text-2xl font-extrabold text-slate-800 dark:text-slate-200 m-0 leading-tight">
        Welcome, <span className="text-[#6C3EF4] dark:text-indigo-400">{displayName}</span>
      </h2>
      <span className="text-[9px] md:text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">
        {subtitle}
      </span>
    </div>
  );
};

export default Navbar;
