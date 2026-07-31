// src/pages/student/MyApplications.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import {
  Briefcase, Building2, MapPin, DollarSign, Calendar, Clock, CheckCircle2,
  Star, XCircle, Send, MessageSquare, TrendingUp, Target, Award, AlertCircle,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface Application {
  id: number;
  job: number;
  job_title: string;
  company_name: string;
  company_logo_url?: string | null;
  job_location?: string | null;
  job_package?: string | null;
  job_type?: string | null;
  status: "applied" | "shortlisted" | "rejected" | "selected" | "offer_released" | "offer_accepted" | "offer_declined" | "offer_expired" | "auto_closed";
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
  offer_expired_at?: string | null;
  offer_joining_date?: string | null;
  offer_letter_url?: string | null;
  offer_ctc?: string | null;
  offer_location?: string | null;
  auto_closed_reason?: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_CFG = {
  applied: {
    label: "Applied",
    icon: Send,
    badgeCls: "bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
    iconCls: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
    message: "Application under review. You'll be notified of any updates.",
    progressBg: "bg-amber-500",
  },
  shortlisted: {
    label: "Shortlisted",
    icon: Star,
    badgeCls: "bg-blue-50 text-blue-700 border-blue-200/60 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    iconCls: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    message: "You've been shortlisted! Prepare for the next round.",
    progressBg: "bg-blue-500",
  },
  selected: {
    label: "Selected",
    icon: CheckCircle2,
    badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    iconCls: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
    message: "Congratulations! You have been selected for this role.",
    progressBg: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    badgeCls: "bg-rose-50 text-rose-700 border-rose-200/60 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
    iconCls: "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400",
    message: "Application not selected. Keep applying to other opportunities!",
    progressBg: "bg-rose-500",
  },
  offer_released: {
    label: "Offer",
    icon: Award,
    badgeCls: "bg-blue-50 text-blue-700 border-blue-200/60 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    iconCls: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    message: "Offer response required. Please check offer details.",
    progressBg: "bg-blue-500",
  },
  offer_accepted: {
    label: "Offer Accepted",
    icon: CheckCircle2,
    badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200/60 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
    iconCls: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
    message: "You have accepted the offer. Congratulations!",
    progressBg: "bg-emerald-500",
  },
  offer_declined: {
    label: "Offer Declined",
    icon: XCircle,
    badgeCls: "bg-gray-50 text-gray-700 border-gray-200/60 dark:bg-gray-500/10 dark:text-gray-400 dark:border-gray-500/20",
    iconCls: "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400",
    message: "You have declined this offer.",
    progressBg: "bg-gray-500",
  },
  offer_expired: {
    label: "Offer Expired",
    icon: AlertCircle,
    badgeCls: "bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
    iconCls: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
    message: "The deadline to respond to this offer has passed.",
    progressBg: "bg-amber-500",
  },
  auto_closed: {
    label: "Auto Closed",
    icon: AlertCircle,
    badgeCls: "bg-gray-50 text-gray-700 border-gray-200/60 dark:bg-gray-500/10 dark:text-gray-400 dark:border-gray-500/20",
    iconCls: "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400",
    message: "Application automatically closed.",
    progressBg: "bg-gray-500",
  },
} as const;

const STATUS_ORDER = ["applied", "shortlisted", "selected", "offer_released"] as const;

const formatInterviewDate = (value: string | null) => {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function StatusTimeline({ status }: { status: Application["status"] }) {
  const isOfferStatus = ["offer_released", "offer_accepted", "offer_declined", "offer_expired"].includes(status);
  const normalizedStatus = isOfferStatus ? "offer_released" : (status as string).toLowerCase();
  
  if (normalizedStatus === "rejected" || normalizedStatus === "auto_closed") return null;

  const currentIndex = STATUS_ORDER.indexOf(normalizedStatus as typeof STATUS_ORDER[number]);

  return (
    <div className="flex items-center w-full max-w-md mx-auto sm:mx-0 sm:ml-auto py-2">
      {STATUS_ORDER.map((s, idx) => {
        const Icon = STATUS_CFG[s].icon;
        const isActive = idx <= currentIndex;
        const isCurrent = s === normalizedStatus;

        return (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center relative z-10 group cursor-default">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isActive
                    ? `${STATUS_CFG[s].progressBg} shadow-sm border-transparent`
                    : "bg-[#F5F6FA] dark:bg-gray-800 border border-[#E5E7EB] dark:border-gray-700"
                } ${isCurrent ? "ring-4 ring-blue-50 dark:ring-blue-900/20" : ""}`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-[#9CA3AF] dark:text-gray-500"}`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <p
                className={`absolute top-9 text-[10px] font-semibold tracking-wide uppercase whitespace-nowrap transition-colors ${
                  isActive ? "text-[#1F2937] dark:text-gray-200" : "text-[#9CA3AF] dark:text-gray-500"
                }`}
              >
                {STATUS_CFG[s].label}
              </p>
            </div>
            {idx < STATUS_ORDER.length - 1 && (
              <div
                className={`flex-1 h-[2px] mx-1.5 rounded-full transition-colors duration-300 ${
                  idx < currentIndex ? STATUS_CFG[s].progressBg : "bg-[#E5E7EB] dark:bg-gray-800"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function StudentMyApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInterviewApp, setSelectedInterviewApp] = useState<Application | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState("All");
  const itemsPerPage = 10;

  const fetchApps = () => {
    setLoading(true);
    API.get("/student/job-applications/")
      .then((r) => {
        const applications: Application[] = r.data.applications || [];
        setApps(applications);
        // Auto-log views for any newly released offers that haven't been viewed
        applications.forEach((app) => {
          if (app.status === 'offer_released' && !(app as any).offer_viewed_at) {
            API.post(`/student/job-applications/${app.id}/view-offer/`).catch((err) => console.error("View log failed:", err));
          }
        });
      })
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApps();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter]);

  const handleOfferResponse = (appId: number, action: "accept-offer" | "decline-offer") => {
    API.post(`/student/job-applications/${appId}/${action}/`)
      .then(() => {
        toast.success(`Offer ${action === "accept-offer" ? "accepted" : "declined"} successfully`);
        fetchApps();
      })
      .catch((err) => {
        toast.error(err.response?.data?.error || `Failed to ${action.split('-')[0]} offer`);
      });
  };

  const counts: Record<string, number> = { 
    applied: 0, 
    shortlisted: 0, 
    selected: 0, 
    rejected: 0,
    offer_released: 0,
    offer_accepted: 0,
    offer_declined: 0,
    offer_expired: 0,
    auto_closed: 0
  };
  apps.forEach((a) => {
    if (counts[a.status] !== undefined) {
      counts[a.status]++;
    }
  });

  const filterOptions = ["All", "Applied", "Shortlisted", "Scheduled", "Selected", "Offers", "Rejected"];

  const filteredApps = apps.filter(app => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Applied") return app.status === "applied";
    if (activeFilter === "Shortlisted") return app.status === "shortlisted";
    if (activeFilter === "Scheduled") return app.interview_date && ["applied", "shortlisted"].includes(app.status);
    if (activeFilter === "Selected") return app.status === "selected";
    if (activeFilter === "Offers") return ["offer_released", "offer_accepted", "offer_declined", "offer_expired"].includes(app.status);
    if (activeFilter === "Rejected") return app.status === "rejected";
    return true;
  });

  const totalPages = Math.ceil(filteredApps.length / itemsPerPage);
  const currentApps = filteredApps.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB] dark:bg-gray-950 font-sans antialiased pb-16">
      <div className="w-full space-y-6 px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white">My Applications</h2>
            <p className="text-sm font-medium text-[#6B7280] dark:text-gray-400">
              Track and manage the status of your job applications.
            </p>
          </div>
        </div>

        {/* Dashboard Grid - Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-5 duration-700">
          {[
            { label: "Total Applications", value: apps.length, icon: Briefcase, theme: "blue" as const, subtext: "Submitted applications" },
            { label: "In Progress", value: counts.applied + counts.shortlisted, icon: TrendingUp, theme: "orange" as const, subtext: "Active evaluations" },
            { label: "Selected", value: counts.selected, icon: CheckCircle2, theme: "emerald" as const, subtext: "Shortlisted by company" },
            { label: "Offers", value: counts.offer_released + counts.offer_accepted + counts.offer_declined + counts.offer_expired, icon: Award, theme: "purple" as const, subtext: "Released offers" },
          ].map(({ label, value, icon: Icon, theme, subtext }) => {
            const themeClasses = {
              blue: {
                bg: "bg-blue-50/40 dark:bg-blue-950/10",
                border: "border-blue-100 dark:border-blue-900/30",
                text: "text-blue-600 dark:text-blue-400",
                iconBg: "bg-blue-100/60 dark:bg-blue-900/30",
                iconColor: "text-blue-600 dark:text-blue-400"
              },
              orange: {
                bg: "bg-orange-50/40 dark:bg-orange-950/10",
                border: "border-orange-100 dark:border-orange-900/30",
                text: "text-orange-600 dark:text-orange-400",
                iconBg: "bg-orange-100/60 dark:bg-orange-900/30",
                iconColor: "text-orange-600 dark:text-orange-400"
              },
              emerald: {
                bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
                border: "border-emerald-100 dark:border-emerald-900/30",
                text: "text-emerald-600 dark:text-emerald-400",
                iconBg: "bg-emerald-100/60 dark:bg-emerald-900/30",
                iconColor: "text-emerald-600 dark:text-emerald-400"
              },
              purple: {
                bg: "bg-purple-50/40 dark:bg-purple-950/10",
                border: "border-purple-100 dark:border-purple-900/30",
                text: "text-purple-600 dark:text-purple-400",
                iconBg: "bg-purple-100/60 dark:bg-purple-900/30",
                iconColor: "text-purple-600 dark:text-purple-400"
              }
            };
            const cfg = themeClasses[theme] || themeClasses.blue;
            return (
              <div
                key={label}
                className={`relative rounded-2xl border ${cfg.bg} ${cfg.border} bg-white dark:bg-slate-900/60
                  shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group backdrop-blur-md`}
              >
                <div className="p-5 pl-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                        {label}
                      </p>
                      <div className={`text-3xl font-black ${cfg.text} tracking-tight leading-none`}>
                        {value}
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-3.5 font-medium">
                        {subtext}
                      </p>
                    </div>

                    <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
                      <span className="flex items-center justify-center w-4 h-4" style={{ color: "currentColor" }}>
                        <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Applications List */}
        <div className="space-y-4 pt-4 animate-in fade-in slide-in-from-bottom-7 duration-700">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-lg font-bold text-[#1F2937] dark:text-white">Application History</h3>
            <div className="flex items-center gap-2">
              <Select value={activeFilter} onValueChange={setActiveFilter}>
                <SelectTrigger className="w-[180px] bg-white dark:bg-gray-900 border-[#E5E7EB] dark:border-gray-800 focus:ring-[#9333ea]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  {filterOptions.map((filter) => (
                    <SelectItem key={filter} value={filter}>
                      {filter}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-48 border border-[#E5E7EB] dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-sm">
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin w-6 h-6 border-2 border-[#9333ea] border-t-transparent rounded-full" />
                <span className="text-sm font-semibold text-[#6B7280]">Loading your applications...</span>
              </div>
            </div>
          ) : filteredApps.length === 0 ? (
            <Card className="border border-dashed border-[#E5E7EB] dark:border-gray-800 bg-transparent shadow-none rounded-xl">
              <CardContent className="py-16 text-center flex flex-col items-center">
                <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-2xl border border-[#E5E7EB] dark:border-gray-700 flex items-center justify-center mb-4 shadow-sm">
                  <Briefcase className="w-6 h-6 text-[#6B7280]" />
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-1">No applications yet</h3>
                <p className="text-[#6B7280] text-sm font-medium">Browse the job board and apply to get started.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-5">
              {currentApps.map((app) => {
                const cfg = STATUS_CFG[app.status];
                const Icon = cfg.icon;

                return (
                  <Card
                    key={app.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 shadow-sm rounded-2xl hover:shadow-md hover:border-[#9333ea]/30 transition-all duration-300 overflow-hidden group"
                  >
                    <CardContent className="p-0">
                      
                      {/* Main Application Info Row */}
                      <div className="p-5 sm:p-6 flex flex-col lg:flex-row gap-6 justify-between lg:items-center">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-[#F3F0FF] to-[#E9D5FF] dark:from-[#9333ea]/20 dark:to-[#7e22ce]/20 border border-[#D8B4FE] dark:border-[#9333ea]/30 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-300 overflow-hidden shadow-sm">
                            {app.company_logo_url ? (
                              <img src={app.company_logo_url} alt={app.company_name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xl font-black text-[#9333ea] dark:text-[#a855f7]">
                                {app.company_name?.[0]?.toUpperCase() || <Building2 className="w-6 h-6" />}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex flex-col justify-center">
                            <h3 className="text-[17px] font-bold tracking-tight text-[#1F2937] dark:text-white truncate">
                              {app.job_title}
                            </h3>
                            <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-sm font-semibold text-[#6B7280] dark:text-gray-400">
                              <span className="text-[#1F2937] dark:text-white flex items-center gap-1.5">
                                <Building2 className="w-3.5 h-3.5 text-[#9333ea] dark:text-[#a855f7]" />
                                {app.company_name}
                              </span>
                              {app.job_location && (
                                <>
                                  <span className="w-1 h-1 rounded-full bg-[#D1D5DB] dark:bg-gray-600 flex-shrink-0"></span>
                                  <span className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-[#9333ea] dark:text-[#a855f7]" />
                                    {app.job_location}
                                  </span>
                                </>
                              )}
                              {app.job_package && (
                                <>
                                  <span className="w-1 h-1 rounded-full bg-[#D1D5DB] dark:bg-gray-600 flex-shrink-0"></span>
                                  <span className="flex items-center gap-1.5">
                                    <DollarSign className="w-3.5 h-3.5 text-[#9333ea] dark:text-[#a855f7]" />
                                    {app.job_package}
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-2.5">
                              {app.job_type && (
                                <Badge variant="outline" className="text-[10px] sm:text-xs px-2.5 py-0.5 text-[#6B7280] dark:text-gray-300 border-[#E5E7EB] dark:border-gray-700 bg-[#F9FAFB] dark:bg-gray-800 font-bold uppercase tracking-wider">
                                  {app.job_type.replace('_', ' ')}
                                </Badge>
                              )}
                              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] dark:text-gray-400 ml-1">
                                <Clock className="w-3.5 h-3.5" />
                                Applied on {new Date(app.applied_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                              </span>
                            </div>
                            
                            {/* Mobile Badge View */}
                            <div className="mt-3 xl:hidden flex flex-wrap gap-2 items-center">
                              <Badge className={`border px-2.5 py-1 text-[11px] font-bold tracking-wide shadow-none flex items-center gap-1.5 w-fit ${cfg.badgeCls}`}>
                                <Icon className="w-3.5 h-3.5" strokeWidth={2.5} />
                                {cfg.label}
                              </Badge>
                              {app.interview_date && ["applied", "shortlisted"].includes(app.status) && (
                                <Badge className="border px-2.5 py-1 text-[11px] font-bold tracking-wide bg-violet-50 text-violet-700 border-violet-205 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20 shadow-none flex items-center gap-1.5 w-fit">
                                  <Calendar className="w-3.5 h-3.5 text-violet-600" />
                                  Scheduled
                                </Badge>
                              )}
                              {app.interview_date && ["applied", "shortlisted"].includes(app.status) && (
                                <Button
                                  size="sm"
                                  className="h-7 text-[10px] gap-1 px-2.5 rounded-md bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white hover:opacity-90 transition-all duration-200"
                                  onClick={() => setSelectedInterviewApp(app)}
                                >
                                  <Calendar className="w-3 h-3" />
                                  View Schedule
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Desktop Right Side: Badge & Timeline */}
                        <div className="hidden xl:flex flex-col items-end gap-4 w-full max-w-[340px]">
                          <div className="flex gap-2">
                            <Badge className={`border px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase shadow-none flex items-center gap-1.5 ${cfg.badgeCls}`}>
                              <Icon className="w-3.5 h-3.5" strokeWidth={2.5} />
                              {cfg.label}
                            </Badge>
                            {app.interview_date && ["applied", "shortlisted"].includes(app.status) && (
                              <Badge className="border px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase bg-violet-50 text-violet-700 border-violet-205 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20 shadow-none flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-violet-600" />
                                Scheduled
                              </Badge>
                            )}
                          </div>
                          {app.status !== "rejected" && (
                            <div className="w-full pb-2">
                              <StatusTimeline status={app.status} />
                            </div>
                          )}
                          {app.interview_date && ["applied", "shortlisted"].includes(app.status) && (
                            <Button
                              size="sm"
                              className="h-8 text-xs gap-1.5 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white hover:scale-[1.03] hover:shadow-sm transition-all duration-200"
                              onClick={() => setSelectedInterviewApp(app)}
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              View Interview Schedule
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Mobile Timeline View */}
                      {app.status !== "rejected" && (
                        <div className="px-5 pb-6 xl:hidden border-b border-[#E5E7EB] dark:border-gray-800/60">
                          <StatusTimeline status={app.status} />
                        </div>
                      )}

                      {/* Interview Details or Offer Details or Alert Box */}
                      {["offer_released", "offer_accepted", "offer_declined", "offer_expired"].includes(app.status) ? (
                        <div className="px-5 sm:px-6 pb-6 pt-0 lg:pt-2">
                          <div className="rounded-xl bg-[#F5F6FA] dark:bg-gray-800/40 border border-[#E5E7EB] dark:border-gray-700/60 p-4 sm:p-5">
                            <div className="flex items-center justify-between mb-3.5">
                              <div className="flex items-center gap-2">
                                <Award className="w-4 h-4 text-[#9333ea] dark:text-[#a855f7]" />
                                <h4 className="text-sm font-bold text-[#1F2937] dark:text-gray-100">
                                  Offer Information
                                </h4>
                              </div>
                              {app.status === "offer_released" && app.offer_expired_at && (
                                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800">
                                  Expires in {Math.max(0, Math.ceil((new Date(app.offer_expired_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} days
                                </Badge>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {app.offer_ctc && (
                                <div className="bg-white dark:bg-gray-900 rounded-lg border border-[#E5E7EB] dark:border-gray-700 p-3 shadow-sm">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">CTC</p>
                                  <p className="text-sm font-semibold text-[#1F2937] dark:text-white mt-1">
                                    {app.offer_ctc}
                                  </p>
                                </div>
                              )}
                              {app.offer_joining_date && (
                                <div className="bg-white dark:bg-gray-900 rounded-lg border border-[#E5E7EB] dark:border-gray-700 p-3 shadow-sm">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Joining Date</p>
                                  <p className="text-sm font-semibold text-[#1F2937] dark:text-white mt-1">
                                    {formatInterviewDate(app.offer_joining_date)}
                                  </p>
                                </div>
                              )}
                              {app.offer_location && (
                                <div className="bg-white dark:bg-gray-900 rounded-lg border border-[#E5E7EB] dark:border-gray-700 p-3 shadow-sm">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">Location</p>
                                  <p className="text-sm font-semibold text-[#1F2937] dark:text-white mt-1 truncate">
                                    {app.offer_location}
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="mt-5 p-4 sm:p-5 bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-slate-50 dark:from-emerald-950/20 dark:via-teal-950/10 dark:to-slate-900/40 border border-emerald-200/80 dark:border-emerald-900/40 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                              <div className="flex flex-col gap-2 min-w-0">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4.5 h-4.5" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight">Job Offer Received</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Please review details and respond to this offer.</p>
                                  </div>
                                </div>
                                
                                {app.offer_letter_url ? (
                                  <div className="mt-1">
                                    <a 
                                      href={app.offer_letter_url} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      onClick={() => {
                                        API.post(`/student/job-applications/${app.id}/download-offer/`).catch((err) => console.error("Download log failed:", err));
                                      }}
                                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 font-bold text-xs transition-colors border border-emerald-300/40 dark:border-emerald-800/40 w-fit"
                                    >
                                      <Award className="w-3.5 h-3.5" /> View Official Offer Letter (PDF)
                                    </a>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                    <span>No offer letter PDF attached by company.</span>
                                  </div>
                                )}
                              </div>

                              {app.status === "offer_released" && (
                                <div className="flex items-center gap-2.5 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-emerald-200/50 dark:border-emerald-900/30">
                                  <Button 
                                    onClick={() => {
                                      Swal.fire({
                                        title: 'Accept Offer?',
                                        text: "Are you sure you want to ACCEPT this offer? All other active applications will be automatically closed.",
                                        icon: 'warning',
                                        showCancelButton: true,
                                        confirmButtonColor: '#059669',
                                        cancelButtonColor: '#6b7280',
                                        confirmButtonText: 'Yes, Accept Offer!'
                                      }).then((result) => {
                                        if (result.isConfirmed) {
                                          handleOfferResponse(app.id, 'accept-offer');
                                        }
                                      });
                                    }} 
                                    className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Accept Offer
                                  </Button>
                                  <Button 
                                    onClick={() => {
                                      Swal.fire({
                                        title: 'Decline Offer?',
                                        text: "Are you sure you want to DECLINE this offer? This action cannot be undone.",
                                        icon: 'warning',
                                        showCancelButton: true,
                                        confirmButtonColor: '#e11d48',
                                        cancelButtonColor: '#6b7280',
                                        confirmButtonText: 'Yes, Decline Offer'
                                      }).then((result) => {
                                        if (result.isConfirmed) {
                                          handleOfferResponse(app.id, 'decline-offer');
                                        }
                                      });
                                    }} 
                                    variant="outline" 
                                    className="h-10 px-4 rounded-xl border-rose-200 text-rose-600 hover:text-rose-700 hover:bg-rose-50/80 dark:border-rose-900/50 dark:hover:bg-rose-950/30 font-bold text-xs transition-all"
                                  >
                                    <XCircle className="w-3.5 h-3.5 mr-1.5" /> Decline Offer
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (app.status === "rejected" || app.status === "selected" || app.status === "auto_closed") && (
                        <div className="px-5 sm:px-6 pb-6 pt-0 lg:pt-2">
                          {app.status === "auto_closed" ? (
                            <div className="rounded-xl border border-gray-200/60 dark:border-gray-800/50 bg-gray-50/50 dark:bg-gray-900/50 p-4 flex items-start gap-3">
                              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-gray-500 dark:text-gray-400" />
                              <div>
                                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                                  Auto Closed
                                </p>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mt-1">
                                  {app.auto_closed_reason || cfg.message}
                                </p>
                              </div>
                            </div>
                          ) : app.status === "selected" ? (
                            <div className="rounded-xl border border-emerald-200/60 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-900/10 p-4 flex items-start gap-3">
                              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-450" />
                              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-450">
                                {cfg.message}
                              </p>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-rose-200/60 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-900/10 p-4 flex items-start gap-3">
                              <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                              <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
                                {cfg.message}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                    </CardContent>
                  </Card>
                );
              })}

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1 hidden sm:flex">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 p-0 ${pageNum === currentPage ? 'bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white border-transparent' : ''}`}
                      >
                        {pageNum}
                      </Button>
                    ))}
                  </div>
                  <span className="sm:hidden text-sm font-medium text-gray-500">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* View Schedule Dialog */}
        <Dialog
          open={!!selectedInterviewApp}
          onOpenChange={() => setSelectedInterviewApp(null)}
        >
          {selectedInterviewApp && (
            <DialogContent className="max-w-md rounded-2xl border-0 shadow-2xl p-0 overflow-hidden">
              <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-5">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-white">
                    <Calendar className="w-5 h-5" />
                    Interview Schedule
                  </DialogTitle>
                  <DialogDescription className="text-violet-200 text-sm mt-0.5">
                    For {selectedInterviewApp.job_title} at {selectedInterviewApp.company_name}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">
                      {formatInterviewDate(selectedInterviewApp.interview_date)}
                    </p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Time</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">
                      {selectedInterviewApp.interview_time}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Location / Mode</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1 select-all">
                    {selectedInterviewApp.interview_location}
                  </p>
                </div>

                {selectedInterviewApp.interview_message && (
                  <div className="flex items-start gap-3 bg-blue-50/80 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-100 dark:border-blue-800/30">
                    <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 mb-1">Recruiter Message</p>
                      <p className="text-xs font-medium text-blue-900 dark:text-blue-200 leading-relaxed">
                        {selectedInterviewApp.interview_message}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <Button
                    type="button"
                    className="w-full h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white rounded-xl font-semibold hover:opacity-90 transition-all duration-200"
                    onClick={() => setSelectedInterviewApp(null)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </div>
  );
}
