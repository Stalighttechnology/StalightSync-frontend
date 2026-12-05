// src/pages/admin/AdminApplications.tsx
"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Users, Search, Send, Star, CheckCircle2, XCircle,
  Building2, Briefcase, Mail, Calendar, Clock
} from "lucide-react";
import { toast } from "sonner";

interface Application {
  id: number; job: number; job_title: string; company_name: string;
  student: number; student_name: string; student_email: string;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  interview_date: string | null; applied_at: string;
}
interface Company { id: number; company_name: string; job_role: string; }

const STATUS_CFG = {
  applied:     { label: "Applied",     cls: "bg-amber-100 text-amber-700 border-amber-200",  icon: Send        },
  shortlisted: { label: "Shortlisted", cls: "bg-blue-100 text-blue-700 border-blue-200",     icon: Star        },
  selected:    { label: "Selected",    cls: "bg-green-100 text-green-700 border-green-200",  icon: CheckCircle2 },
  rejected:    { label: "Rejected",    cls: "bg-red-100 text-red-700 border-red-200",        icon: XCircle     },
} as const;

export default function AdminApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [stats, setStats] = useState({ total: 0, applied: 0, shortlisted: 0, selected: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [statusFilter, setStatusFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), page_size: "20" });
    if (debouncedSearch) params.append("search", debouncedSearch);
    if (statusFilter !== "all") params.append("status", statusFilter);
    if (companyFilter !== "all") params.append("job_id", companyFilter);

    API.get(`/job-applications/?${params}`)
      .then(r => {
        setApps(r.data.applications || []);
        setStats(r.data.stats || {});
        setTotalPages(r.data.total_pages || 1);
      })
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [debouncedSearch, statusFilter, companyFilter, page]);

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Applications</h2>
        <p className="text-gray-600 dark:text-gray-300">Monitor applications across all companies and jobs</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {(Object.entries(STATUS_CFG) as [keyof typeof STATUS_CFG, typeof STATUS_CFG[keyof typeof STATUS_CFG]][]).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <Card key={key}
              className={`cursor-pointer transition-all border-2 ${statusFilter === key ? "border-blue-500" : "border-transparent"}`}
              onClick={() => { setStatusFilter(statusFilter === key ? "all" : key); setPage(1); }}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${cfg.cls}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{cfg.label}</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{stats[key] || 0}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by student name or email..." className="pl-9" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applications ({stats.total || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : apps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
              <Users className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm font-semibold text-foreground">No applications found</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {apps.map(app => {
                  const cfg = STATUS_CFG[app.status] || STATUS_CFG.applied;
                  const Icon = cfg.icon;
                  return (
                    <div key={app.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                              {app.student_name[0]?.toUpperCase() || "?"}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 dark:text-white">{app.student_name}</p>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <Mail className="w-3 h-3" />{app.student_email}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5 flex-wrap">
                              <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{app.job_title}</span>
                              <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{app.company_name}</span>
                              {app.interview_date && (
                                <span className="flex items-center gap-1 text-green-600"><Calendar className="w-3 h-3" />{app.interview_date}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge className={`border text-xs flex items-center gap-1 ${cfg.cls}`}>
                            <Icon className="w-3 h-3" /> {cfg.label}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {new Date(app.applied_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-3 mt-6">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
                  <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                  <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
