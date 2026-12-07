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

  const isJobPipelineRoute = /^\/company\/jobs\/[^/]+\/pipeline(\/|$)/.test(location.pathname);

  const isActive = (path: string) => {
    if (isJobPipelineRoute) {
      return path === '/company/job-applications';
    }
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
    <div className="h-full w-full overflow-y-auto scrollbar-hide flex flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between shrink-0 h-16 border-b border-sidebar-border px-4">
        <div className="flex items-center gap-2.5">
          <img src="/applogo.png" alt="" className="w-8 h-8 object-contain rounded-lg shadow-sm" />
          <span
            style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, letterSpacing: '-0.03em' }}
            className="text-lg tracking-tight text-foreground select-none"
          >
            Stalight Sync
          </span>
        </div>
        <button
          onClick={() => callBack(false)}
          className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 w-full px-3 py-4 flex flex-col gap-1 overflow-y-auto scrollbar-hide">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={index}
              to={item.to}
              onClick={() => callBack(false)}
              className={`w-full flex items-center gap-3 py-2.5 px-3.5 rounded-lg transition-all duration-150 text-sm font-medium ${
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span className="truncate">{item.value}</span>
            </Link>
          );
        })}
      </nav>

      <section className="shrink-0 w-full p-3 border-t border-sidebar-border bg-transparent">
        <SignOutButton
          variant="ghost"
          className="w-full flex items-center justify-start gap-3 py-2.5 px-3.5 rounded-lg transition-all duration-150 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive h-auto"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sign Out
        </SignOutButton>
      </section>
    </div>
  );
};

export default Sidebar;
