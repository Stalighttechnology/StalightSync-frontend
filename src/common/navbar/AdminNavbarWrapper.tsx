"use client";

import { Menu } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import AdminNavbar from './AdminNavbar';
import { AppSidebar as AdminSidebar } from '@/common/sidebar/AdminSidebar';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SignOutButton } from '@/common/auth/SignOutButton';
import { Link } from 'react-router-dom';

const AdminNavBarContainer = () => {
    const [isMenuSelected, setInMenuSelected] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);

    const handleMenuSelect = () => {
        setInMenuSelected(prev => !prev);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                setInMenuSelected(false);
            }
        };

        if (isMenuSelected) {
            document.addEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = 'hidden';
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = '';
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = '';
        };
    }, [isMenuSelected]);

    return (
        <article>
            <div className="visible pt-10 lg:hidden transition duration-700">
                <div className="flex items-center justify-between gap-4">
                    <Menu onClick={handleMenuSelect} className="cursor-pointer" />
                    <Link to="/">
                        <h3 className='text-lg hover:bg-[#bec8ff] dark:hover:bg-gray-700 border-[1px] border-black dark:border-gray-600 rounded-3xl px-3 py-2 font-semibold flex items-center'>NeuroSync Admin</h3>
                    </Link>
                    <div className='flex flex-row items-center gap-2.5'>
                        <ThemeToggle />
                        <div className='ml-1'>
                            <SignOutButton />
                        </div>
                    </div>
                </div>
            </div>
            {isMenuSelected && (
                <div ref={sidebarRef} className='    '>
                    <AdminSidebar callBack={setInMenuSelected} />
                </div>
            )}
            <AdminNavbar />
        </article>
    );
};

export default AdminNavBarContainer;

