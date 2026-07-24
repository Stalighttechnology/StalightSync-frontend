"use client";

import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, X, Calendar, Mail,
  Code2, Briefcase, Star, CheckCircle2, Target, GraduationCap,
  BookOpen, Award, Activity, Plus, LogOut,
  UserPlus, Layers, FilePlus, CalendarCheck, ClipboardList,
  User, BarChart, FileText, Video, Building, MonitorPlay, History, Send, Megaphone
} from "lucide-react";
import { SignOutButton } from "@/components/common/SignOutButton";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface SidebarProps {
  role: 'admin' | 'student' | 'batch-admin' | 'company';
  callBack: Dispatch<SetStateAction<boolean>>;
}

// ─────────────────────────────────────────────────────────────────────────────
// NAV ITEMS
// ─────────────────────────────────────────────────────────────────────────────

const ADMIN_NAV = [
  { value: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
  { value: "Company Requests", to: "/admin/company-requests", icon: Building2 },
  { value: "Jobs", to: "/admin/jobs-dashboard", icon: Briefcase },
  { value: "Assign Candidates", to: "/admin/assign-candidates", icon: UserPlus },
  { value: "Batch Management", to: "/admin/batch-management", icon: Layers },
  { value: "Announcements", to: "/admin/announcements", icon: Megaphone },
  { value: "Create Interview", to: "/admin/create-interview", icon: FilePlus },
  { value: "Assign Interview", to: "/admin/assign-interview", icon: CalendarCheck },
  { value: "Manage Interviews", to: "/admin/manage-interviews", icon: ClipboardList },
  { value: "Assessment Results", to: "/admin/assessment-results", icon: BarChart },
  { value: "Manage Users", to: "/admin/manage-users", icon: Users },
  { value: "Profile", to: "/admin/profile", icon: User },
];

const BATCH_ADMIN_NAV = [
  { value: "Dashboard", to: "/batch-admin/dashboard", icon: LayoutDashboard },
  { value: "Create Interview", to: "/batch-admin/create-interview", icon: FilePlus },
  { value: "Assign Interview", to: "/batch-admin/assign-interview", icon: CalendarCheck },
  { value: "Manage Interviews", to: "/batch-admin/manage-interviews", icon: ClipboardList },
  { value: "Manage Students", to: "/batch-admin/manage-students", icon: GraduationCap },
  { value: "Recruitment", to: "/batch-admin/recruitment", icon: Briefcase },
  { value: "Announcements", to: "/batch-admin/announcements", icon: Megaphone },
  { value: "Assessment Results", to: "/batch-admin/assessment-results", icon: BarChart },
  { value: "Profile", to: "/batch-admin/profile", icon: User },
];

const COMPANY_NAV = [
  { value: "Jobs", to: "/company/jobs", icon: Briefcase },
  { value: "Applicants", to: "/company/job-applications", icon: FileText },
  { value: "Candidates", to: "/company/candidates", icon: Users },
  { value: "Create Interview", to: "/company/create-interview", icon: Plus },
  { value: "Assign Interview", to: "/company/assign-interview", icon: Calendar },
  { value: "Manage Interviews", to: "/company/manage-interviews", icon: Users },
  { value: "Interviews", to: "/company/interviews", icon: Calendar },
  { value: "Assessment Results", to: "/company/assessment-results", icon: Activity },
  { value: "Organizations", to: "/company/organizations", icon: Building2 },
  { value: "Profile", to: "/company/dashboard", icon: User },
];

const STUDENT_NAV = [
  { value: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { value: "Attend Interview", to: "/attend-interview", icon: MonitorPlay },
  { value: "Learn & Practice", to: "/learn-practice", icon: BookOpen },
  { value: "Interview History", to: "/interview-history", icon: History },
  { value: "Jobs", to: "/student/jobs", icon: Briefcase },
  { value: "Applications", to: "/student/my-applications", icon: Send },
  { value: "Profile", to: "/profile", icon: User },
];

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export const Sidebar = ({ role, callBack }: SidebarProps) => {
  const location = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try { setUser(JSON.parse(userData)); } catch (e) { console.error(e); }
    }
  }, []);

  const isActive = (path: string) => {
    if (path.includes('?')) {
      const [url, search] = path.split('?');
      return location.pathname === url && location.search.includes(search);
    }
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  let navItems: any[] = [];
  switch (role) {
    case 'admin':
      navItems = ADMIN_NAV;
      break;
    case 'batch-admin':
      navItems = BATCH_ADMIN_NAV;
      break;
    case 'company':
      navItems = COMPANY_NAV;
      break;
    case 'student':
    default:
      navItems = STUDENT_NAV;
      break;
  }

  return (
    <div className="h-full w-full overflow-y-auto no-scrollbar flex flex-col bg-white dark:bg-slate-900">
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      <div className="flex items-center justify-between shrink-0 h-16 border-b border-slate-200 dark:border-slate-800 px-4">
        <div className="flex items-center gap-2">
          <img src="/applogo.png" alt="" className="w-8 h-8 object-contain rounded-lg shadow-sm" />
          <span style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, letterSpacing: '-0.03em' }} className="text-xl tracking-tight text-[#1d243c] dark:text-white select-none">Stalight Sync</span>
        </div>
        <button
          onClick={() => callBack(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 w-full px-3 lg:px-4 py-6 flex flex-col gap-2 overflow-y-auto no-scrollbar">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={index}
              to={item.to}
              onClick={() => callBack(false)}
              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-lg transition-all duration-200 text-sm lg:text-base font-medium ${isActive(item.to)
                ? 'bg-[#9333ea] text-white shadow-md'
                : 'text-[#6B7280] hover:bg-[#F5F6FA] hover:text-[#9333ea] dark:text-gray-300 dark:hover:bg-slate-800'
                }`}
            >
              {Icon && <Icon className="w-5 h-5" />}
              {item.value}
            </Link>
          );
        })}
      </nav>

      <section className="shrink-0 w-full p-4 border-t border-slate-100 dark:border-slate-800/60 bg-transparent">
        <SignOutButton
          variant="ghost"
          className="w-full flex items-center justify-start gap-3 py-2.5 px-4 rounded-lg transition-all duration-200 text-sm lg:text-base font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/30 dark:hover:text-rose-400 h-auto"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </SignOutButton>
      </section>
    </div>
  );
};

export default Sidebar;
