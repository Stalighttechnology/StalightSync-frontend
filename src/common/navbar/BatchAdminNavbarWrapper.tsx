"use client";

import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import BatchAdminNavbar from './BatchAdminNavbar';
import { BatchAdminSidebar } from '@/common/sidebar/BatchAdminSidebar';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { SignOutButton } from '@/common/auth/SignOutButton';
import { Link } from 'react-router-dom';

const BatchAdminNavBarContainer = () => {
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
        <>
            <div className="visible pt-10 lg:hidden transition duration-700 px-4">
                <div className="flex justify-between items-center">
                    <Menu onClick={handleMenuSelect} className="w-6 h-6 cursor-pointer" />
                    <Link to="/">
                        <h3 className='text-lg rounded-3xl px-3 py-2 font-semibold flex items-center batch-admin-mobile-link' style={{ backgroundColor: 'transparent', border: '1px solid var(--admin-border)' }}>NeuroSync Batch Admin</h3>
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
                <div ref={sidebarRef}>
                    <BatchAdminSidebar callBack={setInMenuSelected} />
                </div>
            )}

            <BatchAdminNavbar />
        </>
    );
};

export default BatchAdminNavBarContainer

