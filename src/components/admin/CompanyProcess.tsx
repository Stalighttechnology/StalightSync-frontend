// src/pages/admin/CompanyProcess.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Building2, Users, Search, Star, XCircle,
  CheckCircle2, Send, Calendar, Clock,
  MapPin, MessageSquare, RefreshCw, ChevronDown, ChevronUp, Mail,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface Application {
  id: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  company_name: string;
  job_title: string;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
}

interface Stats {
  total: number;
  applied: number;
  shortlisted: number;
  selected: number;
  rejected: number;
}

interface CompanyOption {
  name: string;
}

const STATUS_CONFIG = {
  applied:     { label: "Applied",     classes: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-700",  icon: Send         },
  shortlisted: { label: "Shortlisted", classes: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-700",         icon: Star         },
  rejected:    { label: "Rejected",    classes: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-red-200 dark:border-red-700",               icon: XCircle      },
  selected:    { label: "Selected",    classes: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-700",   icon: CheckCircle2 },
} as const;

function ApplicationRow({ app }: { app: Application }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[app.status];
  const StatusIcon = cfg.icon;
  const hasInterview = !!app.interview_date;

  return (
    <>
      <div
        className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {app.student_name[0]?.toUpperCase() || "?"}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-900 dark:text-white">{app.student_name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 flex-wrap">
              <Mail className="w-3 h-3" />
              <span className="truncate max-w-[140px]">{app.student_email}</span>
              <span className="mx-1 hidden sm:inline">·</span>
              <Building2 className="w-3 h-3 hidden sm:inline" />
              <span className="hidden sm:inline">{app.company_name}</span>
              <span className="mx-1 hidden md:inline">·</span>
              <span className="hidden md:inline text-gray-400">{app.job_title}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
          {hasInterview && (
            <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 border border-purple-200 dark:border-purple-700 text-xs gap-1 hidden sm:inline-flex">
              <Calendar className="w-3 h-3" /> Scheduled
            </Badge>
          )}
          <Badge className={`border text-xs flex items-center gap-1 ${cfg.classes}`}>
            <StatusIcon className="w-3 h-3" />
            <span className="hidden sm:inline">{cfg.label}</span>
          </Badge>
          <Badge variant="secondary" className="text-xs hidden md:inline-flex">
            {new Date(app.applied_at).toLocaleDateString()}
          </Badge>
          <div className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border border-gray-200 dark:border-gray-700 border-t-0 rounded-b-lg bg-gray-50 dark:bg-gray-900/50 p-5 -mt-1 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-400 mb-1">Company</p>
              <p className="font-medium text-gray-900 dark:text-white">{app.company_name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Job Title</p>
              <p className="font-medium text-gray-900 dark:text-white">{app.job_title}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Status</p>
              <Badge className={`border text-xs ${cfg.classes}`}>{cfg.label}</Badge>
            </div>
          </div>

          {app.student_skills && (
            <div>
              <p className="text-xs text-gray-400 mb-1.5">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {app.student_skills.split(",").map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs">
                    {s.trim()}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="h-px bg-gray-200 dark:bg-gray-700" />

          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Interview Details
            </p>
            {hasInterview ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Calendar className="w-3.5 h-3.5 text-blue-500" /> {app.interview_date}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <Clock className="w-3.5 h-3.5 text-blue-500" /> {app.interview_time}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" /> {app.interview_location}
                </div>
                {app.interview_message && (
                  <div className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 sm:col-span-2">
                    <MessageSquare className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
                    {app.interview_message}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">Not scheduled yet</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function deriveStats(apps: Application[]): Stats {
  return apps.reduce(
    (acc, app) => {
      acc.total += 1;
      if (app.status in acc) (acc as any)[app.status] += 1;
      return acc;
    },
    { total: 0, applied: 0, shortlisted: 0, selected: 0, rejected: 0 } as Stats,
  );
}

export default function CompanyProcess() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, applied: 0, shortlisted: 0, selected: 0, rejected: 0 });
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalApplications, setTotalApplications] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");

  // Consolidated fetch function with consistent pagination (10 per page always)
  const fetchApplications = useCallback(
    (pageNumber: number = 1) => {
      setLoading(true);
      const params = new URLSearchParams();
      
      // Always use page_size=10 for consistent pagination
      params.append("page", String(pageNumber));
      params.append("page_size", "10");
      
      // Apply filters
      if (statusFilter !== "all")  params.append("status", statusFilter);
      if (companyFilter !== "all") params.append("company", companyFilter);
      if (search.trim())           params.append("search", search.trim());

      API.get(`/job-applications/?${params.toString()}`)
        .then((res) => {
          const mapped: Application[] = (res.data.applications || []).map((app: any) => ({
            id:                 app.id,
            student_name:       app.student_name,
            student_email:      app.student_email,
            student_skills:     app.student_skills,
            company_name:       app.company_name,
            job_title:          app.job_title,
            status:             app.status,
            interview_date:     app.interview_date,
            interview_time:     app.interview_time,
            interview_location: app.interview_location,
            interview_message:  app.interview_message,
            applied_at:         app.applied_at,
          }));
          
          setApplications(mapped);
          if (res.data.page)        setPage(res.data.page);
          if (res.data.total_pages) setTotalPages(res.data.total_pages);
          if (typeof res.data.total === "number") setTotalApplications(res.data.total);
          
          // Update stats from backend
          const backendStats: Stats | undefined = res.data.stats;
          const hasValidStats =
            backendStats &&
            typeof backendStats.applied === "number" &&
            typeof backendStats.shortlisted === "number" &&
            typeof backendStats.selected === "number" &&
            typeof backendStats.rejected === "number";
          setStats(hasValidStats ? backendStats! : deriveStats(mapped));
          
          // Extract unique companies for filter dropdown
          const seen = new Set<string>();
          const uniqueCompanies: CompanyOption[] = [];
          mapped.forEach((app) => {
            if (!seen.has(app.company_name)) {
              seen.add(app.company_name);
              uniqueCompanies.push({ name: app.company_name });
            }
          });
          setCompanies(uniqueCompanies);
        })
        .catch(() => toast.error("Failed to load pipeline data"))
        .finally(() => setLoading(false));
    },
    [statusFilter, companyFilter, search],
  );

  // Fetch on component mount and when filters change
  useEffect(() => {
    setPage(1);
    fetchApplications(1);
  }, [statusFilter, companyFilter, search, fetchApplications]);

  const handleRefresh = () => { fetchApplications(page); };
  const handlePageChange = (next: number) => { setPage(next); fetchApplications(next); };

  // ── Stat card config (display only — no onClick) ──────────────────────
  const STAT_CARDS = [
    { key: "applied"     as const, label: "Applied",     bg: "bg-amber-100 dark:bg-amber-900",  color: "text-amber-600 dark:text-amber-400",  icon: Send         },
    { key: "shortlisted" as const, label: "Shortlisted", bg: "bg-blue-100 dark:bg-blue-900",    color: "text-blue-600 dark:text-blue-400",    icon: Star         },
    { key: "selected"    as const, label: "Selected",    bg: "bg-green-100 dark:bg-green-900",  color: "text-green-600 dark:text-green-400",  icon: CheckCircle2 },
    { key: "rejected"    as const, label: "Rejected",    bg: "bg-red-100 dark:bg-red-900",      color: "text-red-600 dark:text-red-400",      icon: XCircle      },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Job Applications Pipeline
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Full pipeline overview of all job applications
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* ── Stat cards — display only, no click filtering ── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ key, label, bg, color, icon: Icon }) => (
          <Card key={key}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 ${bg} rounded-lg`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats[key]}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Filters row — search + company + status all together ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student or company…"
            className="pl-9"
          />
        </div>

        {/* Company filter */}
        <Select value={companyFilter} onValueChange={setCompanyFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Companies" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Companies</SelectItem>
            {companies.map((c) => (
              <SelectItem key={c.name} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status filter — moved here from the cards */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="applied">Applied</SelectItem>
            <SelectItem value="shortlisted">Shortlisted</SelectItem>
            <SelectItem value="selected">Selected</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Pipeline list */}
      <Card>
        <CardHeader>
          <CardTitle>
            Job Applications
            {statusFilter !== "all" && (
              <span className="ml-2 text-sm font-normal text-gray-400 capitalize">
                — {statusFilter}
              </span>
            )}
            {companyFilter !== "all" && (
              <span className="ml-2 text-sm font-normal text-gray-400">
                · {companyFilter}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">
                {totalApplications === 0
                  ? "No applications in the pipeline yet"
                  : "No results match your filters"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <ApplicationRow key={app.id} app={app} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
          {totalApplications !== null ? ` — ${totalApplications} applications total` : ""}
        </p>
        <div className="flex gap-2">
          <Button onClick={() => handlePageChange(page - 1)} disabled={page <= 1 || loading}>
            Previous
          </Button>
          <Button onClick={() => handlePageChange(page + 1)} disabled={page >= totalPages || loading}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
