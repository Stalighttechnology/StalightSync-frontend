"use client";

import React, { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LayoutDashboard, Calendar, Users, FilePlus } from 'lucide-react'
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SignOutButton } from '@/common/auth/SignOutButton';

const NAV_LINKS = [
    { label: 'Dashboard', href: '/batch-admin/dashboard', icon: LayoutDashboard },
    { label: 'Create Interview', href: '/batch-admin/create-interview', icon: FilePlus },
    { label: 'Assign Interview', href: '/batch-admin/assign-interview', icon: Users },
    { label: 'Manage Interviews', href: '/batch-admin/manage-interviews', icon: Calendar },
    { label: 'Manage Students', href: '/batch-admin/manage-students', icon: Users },
    { label: 'Recruitment', href: '/batch-admin/recruitment', icon: FilePlus },
    { label: 'Assessment Results', href: '/batch-admin/assessment-results', icon: LayoutDashboard },
    { label: 'Profile', href: '/batch-admin/profile', icon: LayoutDashboard },
];

const BatchAdminNavBar = () => {
    useEffect(() => {
        const prevPadding = document.body.style.paddingLeft || '';
        const apply = () => {
            if (window.innerWidth >= 1024) {
                document.body.style.paddingLeft = '16rem';
            } else {
                document.body.style.paddingLeft = '';
            }
        };

        apply();
        window.addEventListener('resize', apply);
        return () => {
            document.body.style.paddingLeft = prevPadding;
            window.removeEventListener('resize', apply);
        };
    }, []);

    return (
        <div className="hidden lg:flex lg:w-64 fixed left-0 top-0 bottom-0 flex-col border-r border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-gray-900/60 z-30">
            <div className="flex flex-col h-full px-4 py-6 gap-6">
                <div>
                    <Link to="/batch-admin/dashboard">
                        <h3 className="text-2xl font-semibold flex items-center gap-2">
                            <LayoutDashboard className="w-5 h-5" />
                            NeuroSync Batch Admin
                        </h3>
                    </Link>
                </div>

                <nav className="flex flex-col gap-1">
                    {NAV_LINKS.map((item) => (
                        <NavLink
                            key={item.href}
                            to={item.href}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                    isActive
                                        ? 'bg-[#1d243c] text-white'
                                        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800'
                                }`
                            }
                        >
                            <item.icon className="w-4 h-4" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="flex-1" />

                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                    </div>
                    <div>
                        <SignOutButton />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BatchAdminNavBar

