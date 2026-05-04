"use client";

import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Building2, X, Calendar, Mail, 
  Code2, Briefcase, Star, CheckCircle2, Target, GraduationCap, 
  BookOpen, Award, Activity, Plus
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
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
  { value: "Assign Candidates", to: "/admin/assign-candidates", icon: Users },
  { value: "Batch Management", to: "/admin/batch-management", icon: Target },
  { value: "Manage Interviews", to: "/admin/manage-interviews", icon: Calendar },
  { value: "Manage Users", to: "/admin/manage-users", icon: Users },
  { value: "Profile", to: "/admin/profile", icon: LayoutDashboard },
];

const BATCH_ADMIN_NAV = [
  { value: "Dashboard", to: "/batch-admin/dashboard", icon: LayoutDashboard },
  { value: "Create Interview", to: "/batch-admin/create-interview", icon: Plus },
  { value: "Assign Interview", to: "/batch-admin/assign-interview", icon: Calendar },
  { value: "Manage Interviews", to: "/batch-admin/manage-interviews", icon: Users },
  { value: "Manage Students", to: "/batch-admin/manage-students", icon: GraduationCap },
  { value: "Recruitment", to: "/batch-admin/recruitment", icon: Briefcase },
  { value: "Assessment Results", to: "/batch-admin/assessment-results", icon: Activity },
  { value: "Profile", to: "/batch-admin/profile", icon: LayoutDashboard },
];

const COMPANY_NAV = [
  { value: "Jobs", to: "/company/jobs", icon: Building2 },
  { value: "Applicants", to: "/company/job-applications", icon: Users },
  { value: "Candidates", to: "/company/candidates", icon: Users },
  { value: "Interviews", to: "/company/interviews", icon: Calendar },
  { value: "Profile", to: "/company/dashboard", icon: LayoutDashboard },
];

const STUDENT_NAV = [
  { value: "Dashboard", to: "/dashboard?tab=dashboard", icon: LayoutDashboard },
  { value: "Attend Interview", to: "/dashboard?tab=attend_interview", icon: Calendar },
  { value: "Learn & Practice", to: "/dashboard?tab=learn_practice", icon: BookOpen },
  { value: "Interview History", to: "/dashboard?tab=interview_history", icon: Activity },
  { value: "Jobs", to: "/dashboard?tab=jobs", icon: Briefcase },
  { value: "Applications", to: "/dashboard?tab=applications", icon: Code2 },
  { value: "Profile", to: "/dashboard?tab=complete_profile", icon: LayoutDashboard },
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
    <div className="h-full w-full overflow-y-auto flex flex-col bg-white dark:bg-slate-900">
      <div className="flex items-center justify-center shrink-0 h-20 border-b border-slate-200 dark:border-slate-800 gap-3">
        <img src="/images/neurostudentcap.png" alt="NeuroSync" className="w-10 h-10 object-contain" />
        <span className="text-2xl font-extrabold tracking-tight text-[#1d243c] dark:text-white select-none">NeuroSync</span>
      </div>
      
      <nav className="flex-1 w-full px-3 lg:px-4 py-6 flex flex-col gap-2 overflow-y-auto">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={index}
              to={item.to}
              onClick={() => callBack(false)}
              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-lg transition-all duration-200 text-sm lg:text-base font-medium ${
                isActive(item.to)
                  ? 'bg-[#5236B4] text-white shadow-md'
                  : 'text-[#515464] hover:bg-[#ADA6DD] hover:text-[#5236B4] dark:text-gray-300 dark:hover:bg-slate-800'
              }`}
            >
              {Icon && <Icon className="w-5 h-5" />}
              {item.value}
            </Link>
          );
        })}
      </nav>
      
      <section className="shrink-0 w-full p-6 border-t border-[#ADA6DD] bg-[#FAFAFC] dark:bg-slate-900 flex justify-center">
        <SignOutButton className="w-full max-w-[200px] py-3 text-lg font-semibold rounded-xl bg-[#5236B4] text-white hover:bg-[#ADA6DD] hover:text-[#5236B4] transition-all duration-200 shadow-lg" />
      </section>
    </div>
  );
};

export default Sidebar;
