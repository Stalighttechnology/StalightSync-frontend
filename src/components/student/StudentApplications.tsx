// src/pages/student/StudentApplications.tsx
"use client";

import { useEffect, useState } from "react";
import {API} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Building2, Briefcase, Search, Calendar,
  Clock, MapPin, MessageSquare, ChevronDown, ChevronUp,
  CheckCircle2, XCircle, Star, Send
} from "lucide-react";
import { toast } from "sonner";

interface Application {
  id: number;
  company_request: number;
  companyName: string;
  jobRole: string;
  requiredSkills: string;
  package: string;
  jobDescription: string;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
}

const STATUS_CONFIG = {
  applied:     { label: "Applied",     classes: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-700",  icon: Send },
  shortlisted: { label: "Shortlisted", classes: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-700",         icon: Star },
  rejected:    { label: "Rejected",    classes: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-red-200 dark:border-red-700",               icon: XCircle },
  selected:    { label: "Selected",    classes: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-700",   icon: CheckCircle2 },
} as const;

function ApplicationRow({ app }: { app: Application }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[app.status];
  const StatusIcon = cfg.icon;
  const hasInterview =
    app.interview_date || app.interview_time || app.interview_location;

  return (
    <>
      <div
        className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Left: company info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
            <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-900 dark:text-white">
              {app.companyName}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <Briefcase className="w-3 h-3" /> {app.jobRole}
              <span className="mx-1">·</span>
              {app.package}
            </p>
          </div>
        </div>

        {/* Right: status + date + toggle */}
        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
          {hasInterview && (
            <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 border border-purple-200 dark:border-purple-700 text-xs hidden sm:inline-flex gap-1">
              <Calendar className="w-3 h-3" /> Interview Scheduled
            </Badge>
          )}
          <Badge className={`border text-xs flex items-center gap-1 ${cfg.classes}`}>
            <StatusIcon className="w-3 h-3" />
            {cfg.label}
          </Badge>
          <Badge variant="secondary" className="text-xs hidden md:inline-flex">
            {new Date(app.applied_at).toLocaleDateString()}
          </Badge>
          <div className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border border-gray-200 dark:border-gray-700 border-t-0 rounded-b-lg bg-gray-50 dark:bg-gray-900/50 p-5 -mt-1 space-y-4">
          {/* Job description */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Job Description
            </p>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {app.jobDescription}
            </p>
          </div>

          {/* Required Skills */}
          {app.requiredSkills && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Required Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {app.requiredSkills
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs">
                      {s}
                    </Badge>
                  ))}
              </div>
            </div>
          )}

          <div className="h-px bg-gray-200 dark:bg-gray-700" />

          {/* Interview Details */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Interview Details
            </p>
            {hasInterview ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {app.interview_date && (
                  <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>{app.interview_date}</span>
                  </div>
                )}
                {app.interview_time && (
                  <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>{app.interview_time}</span>
                  </div>
                )}
                {app.interview_location && (
                  <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <span>{app.interview_location}</span>
                  </div>
                )}
                {app.interview_message && (
                  <div className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 sm:col-span-2">
                    <MessageSquare className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span>{app.interview_message}</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                Not scheduled yet
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default function StudentApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    API.get("/student/applications/")
      .then((res) => setApplications(res.data.applications || []))
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    all:         applications.length,
    applied:     applications.filter((a) => a.status === "applied").length,
    shortlisted: applications.filter((a) => a.status === "shortlisted").length,
    selected:    applications.filter((a) => a.status === "selected").length,
    rejected:    applications.filter((a) => a.status === "rejected").length,
  };

  const filtered = applications.filter((a) => {
  const matchSearch =
    (a.companyName || "").toLowerCase().includes(search.toLowerCase()) ||
    (a.jobRole || "").toLowerCase().includes(search.toLowerCase());

  const matchStatus =
    statusFilter === "all" || a.status === statusFilter;

  return matchSearch && matchStatus;
});

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Applications
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Track your recruitment applications and interview schedule
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {(
          [
            { key: "applied",     label: "Applied",     bg: "bg-amber-100 dark:bg-amber-900",  icon: Send,         color: "text-amber-600 dark:text-amber-400"  },
            { key: "shortlisted", label: "Shortlisted", bg: "bg-blue-100 dark:bg-blue-900",    icon: Star,         color: "text-blue-600 dark:text-blue-400"    },
            { key: "selected",    label: "Selected",    bg: "bg-green-100 dark:bg-green-900",  icon: CheckCircle2, color: "text-green-600 dark:text-green-400"  },
            { key: "rejected",    label: "Rejected",    bg: "bg-red-100 dark:bg-red-900",      icon: XCircle,      color: "text-red-600 dark:text-red-400"      },
          ] as const
        ).map(({ key, label, bg, icon: Icon, color }) => (
          <Card
            key={key}
            className={`cursor-pointer transition-all border-2 ${
              statusFilter === key ? "border-blue-500 dark:border-blue-400" : "border-transparent"
            }`}
            onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 ${bg} rounded-lg`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {counts[key]}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company or role…"
          className="pl-9"
        />
      </div>

      {/* Applications List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Application History
            {statusFilter !== "all" && (
              <span className="ml-2 text-sm font-normal text-gray-400 capitalize">
                — {statusFilter}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Send className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">
                {applications.length === 0
                  ? "No applications yet"
                  : "No applications match your filter"}
              </p>
              {applications.length === 0 && (
                <p className="text-sm mt-1">
                  Go to Companies to apply to available positions
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((app) => (
                <ApplicationRow key={app.id} app={app} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
