"use client";

import React from 'react';
import { Link } from 'react-router-dom'

const adminSideNavItems = [
    { value: "Dashboard", key: "dashboard", href: "/admin/dashboard" },
    { value: "Company Requests", key: "company_requests", href: "/admin/company-requests" },
    { value: "Jobs", key: "jobs", href: "/admin/jobs-dashboard" },
    { value: "Assign Candidates", key: "assign_candidates", href: "/admin/assign-candidates" },
    { value: "Batch Management", key: "batch_management", href: "/admin/batch-management" },
    { value: "Manage Interviews", key: "manage_interviews", href: "/admin/manage-interviews" },
    { value: "Manage Users", key: "manage_users", href: "/admin/manage-users" },
    { value: "Profile", key: "profile", href: "/admin/profile" },
];

export function AppSidebar({ callBack }: { callBack: (value: boolean) => void }) {
    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex lg:hidden">
            <div className="w-64 bg-white dark:bg-gray-900 h-full p-4 shadow-lg">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold">Admin Menu</h2>
                    <button 
                        onClick={() => callBack(false)}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        ✕
                    </button>
                </div>
                
                <nav className="space-y-2">
                    {adminSideNavItems.map((item) => (
                        <Link
                            key={item.key}
                            to={item.href}
                            onClick={() => callBack(false)}
                            className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
                        >
                            {item.value}
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
}
