"use client";

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';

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
            <div className='flex items-center justify-start gap-4'>
                {/* Center: Welcome Message (left-aligned; profile lives in layout to ensure right-side placement) */}
                <div className='flex items-center'>
                    <h2 className='student-heading text-2xl lg:text-3xl z-10 text-[#515464] m-0'>
                        Welcome in, <span className='text-[#5236B4]'>{displayName}</span>
                    </h2>
                </div>
            </div>
        </div>
    )
}

export default DashboardNavBar;