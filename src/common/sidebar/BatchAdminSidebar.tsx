"use client";

import React from 'react';
import { Link } from 'react-router-dom'

const batchAdminSideNavItems = [
    { value: "Dashboard", key: "dashboard", href: "/batch-admin/dashboard" },
    { value: "Create Interview", key: "create_interview", href: "/batch-admin/create-interview" },
    { value: "Assign Interview", key: "assign_interview", href: "/batch-admin/assign-interview" },
    { value: "Manage Interviews", key: "manage_interviews", href: "/batch-admin/manage-interviews" },
    { value: "Manage Students", key: "manage_students", href: "/batch-admin/manage-students" },
    { value: "Recruitment", key: "recruitment", href: "/batch-admin/recruitment" },
    { value: "Assessment Results", key: "assessment_results", href: "/batch-admin/assessment-results" },
    { value: "Profile", key: "profile", href: "/batch-admin/profile" },
];

export function BatchAdminSidebar({ callBack }: { callBack: (value: boolean) => void }) {
    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex lg:hidden">
            <div className="w-64 h-full p-4 shadow-lg" style={{ backgroundColor: 'var(--admin-card-bg)', color: 'var(--admin-text-primary)' }}>
                <div className="flex justify-between items-center mb-6">
                    <Link to="/" className="text-xl font-bold batch-admin-mobile-link">
                        NeuroSync Batch Admin
                    </Link>
                    <button
                        onClick={() => callBack(false)}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        ✕
                    </button>
                </div>

                <nav className="space-y-2">
                    {batchAdminSideNavItems.map((item) => (
                        <Link
                            key={item.key}
                            to={item.href}
                            onClick={() => callBack(false)}
                            className="block px-0 py-2 rounded-md transition-colors batch-admin-mobile-link"
                        >
                            {item.value}
                        </Link>
                    ))}
                </nav>
            </div>
        </div>
    );
}
