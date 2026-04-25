"use client";

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SignOutButton } from '@/common/auth/SignOutButton';

interface DashboardNavBarProps {
    userName?: string;
}

const DashboardNavBar = (props: DashboardNavBarProps) => {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const userData = localStorage.getItem('user_data')
        if (userData) {
            try {
                setUser(JSON.parse(userData))
            } catch (error) {
                console.error('Error parsing user data:', error)
            }
        }
    }, [])

    // ✅ THE FIX: Grab the name from local storage first. If it's not there, try props. If that fails, default to 'User'.
    const displayName = user?.name ? user.name.split(' ')[0] : (props.userName || 'User');

    return (
        <div className='w-full px-4 sm:px-6 md:px-8 py-4'>
            <div className='flex items-center justify-between gap-4'>


                {/* Center: Welcome Message */}
                <div className='flex flex-1 items-center justify-start'>
                    <h2 className='student-heading text-2xl lg:text-3xl z-10 text-[#515464] m-0'>
                        Welcome in, <span className='text-[#5236B4]'>{displayName}</span>
                    </h2>
                </div>
                
                {/* Right: Theme Toggle & Profile Icon as Link */}
                <div className='flex items-center gap-2 lg:gap-4 flex-shrink-0'>
                    <ThemeToggle />
                    <Link to="/dashboard?tab=complete_profile" className="ml-2">
                        <div className="w-10 h-10 rounded-full bg-[#5236B4] text-white flex items-center justify-center font-bold text-base lg:text-lg hover:ring-2 hover:ring-[#ADA6DD] hover:bg-[#ADA6DD] hover:text-[#5236B4] transition-all duration-200 cursor-pointer">
                            {displayName.charAt(0).toUpperCase()}
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default DashboardNavBar;