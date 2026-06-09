import React, { useEffect, useState } from 'react';

interface NavbarProps {
  role: 'admin' | 'student' | 'batch-admin' | 'company';
  userName?: string;
}

export const Navbar = ({ role, userName }: NavbarProps) => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const load = () => {
      const raw = localStorage.getItem('user_data');
      if (raw) { try { setUser(JSON.parse(raw)); } catch (e) {} }
    };
    load();
    window.addEventListener('storage', load);
    window.addEventListener('user_data:updated', load);
    return () => {
      window.removeEventListener('storage', load);
      window.removeEventListener('user_data:updated', load);
    };
  }, []);

  const displayName = (user?.first_name && String(user.first_name).trim())
    ? String(user.first_name).trim()
    : (user?.name ? String(user.name).split(' ')[0] : (userName || 'Student'));

  const subtitle = role === 'student'
    ? 'STUDENT DASHBOARD'
    : `${role.replace('-', ' ').toUpperCase()} PORTAL`;

  return (
    <div className="flex flex-col items-start select-none">
      {/* Matches image: "Welcome, admin" — "Welcome," light, name bold purple */}
      <p className="m-0 text-[15px] font-semibold text-slate-800 dark:text-slate-100 leading-snug">
        Welcome,{' '}
        <span className="text-[#9333ea] dark:text-purple-400">{displayName}</span>
      </p>
      {/* Subtitle: small caps, muted */}
      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mt-0.5">
        {subtitle}
      </span>
    </div>
  );
};

export default Navbar;
