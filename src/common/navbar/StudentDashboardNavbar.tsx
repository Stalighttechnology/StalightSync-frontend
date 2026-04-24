"use client";

import React from 'react'
import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SignOutButton } from '@/common/auth/SignOutButton';


const DashboardNavBar = () => {
    const { pathname } = useLocation();
    const isProfilePage = pathname === '/profile';

    return (
        <div className='pt-10 pb-5 hidden lg:flex flex-row justify-between z-10'>
            <Link to={"/"}>
                <h3 className='text-3xl hover:bg-[#bec8ff] dark:hover:bg-gray-700 border-[1px] border-black dark:border-gray-600 rounded-3xl px-3 py-2.5 font-semibold flex items-center'>NeuroSync</h3>
            </Link>
            <div className='flex flex-row items-center gap-2.5'>
                <ThemeToggle />
                <div className='ml-2'>
                    <SignOutButton />
                </div>
            </div>
        </div>
    )
}

export default DashboardNavBar

