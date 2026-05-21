"use client";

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
  }, []);

  const displayName = (user?.first_name && String(user.first_name).trim())
    ? String(user.first_name).trim()
    : (user?.name ? String(user.name).split(' ')[0] : (userName || 'User'));

  return (
    <div className='flex items-center'>
      <h2 className='student-heading text-xl lg:text-2xl font-bold text-[#6B7280] dark:text-gray-300 m-0'>
        Welcome, <span className='text-[#6C3EF4] dark:text-purple-400'>{displayName}</span>
      </h2>
    </div>
  );
};

export default Navbar;
