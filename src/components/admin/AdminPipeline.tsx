// src/pages/admin/AdminPipeline.tsx
"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Building2, Briefcase, Users, CheckCircle2, Star,
  TrendingUp, ChevronRight, Send, XCircle, Search, ChevronLeft
} from "lucide-react";
import { toast } from "sonner";

interface PipelineRow {
  companyId: number; companyName: string; email: string;
  totalJobs: number; activeJobs: number; totalApps: number;
  applied: number; shortlisted: number; selected: number; rejected: number;
}
interface Summary {
  totalCompanies: number; totalJobs: number; activeJobs: number;
  totalApplications: number; shortlisted: number; selected: number;
}

export default function AdminPipeline() {
  const [pipeline, setPipeline] = useState<PipelineRow[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Pagination states
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filter states
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [jobStatus, setJobStatus] = useState("all");

  const fetchPipeline = (pageNum: number, searchVal: string = "", status: string = "all") => {
    setLoading(true);
    const params = new URLSearchParams();
    params.append('page', String(pageNum));
    params.append('page_size', String(pageSize));
    if (searchVal.trim()) params.append('search', searchVal);
    if (status !== 'all') params.append('job_status', status);

    API.get(`/admin/recruitment-pipeline/?${params.toString()}`)
      .then(r => {
        setPipeline(r.data.pipeline || []);
        setSummary(r.data.summary || null);
        setTotal(r.data.total || 0);
        setTotalPages(r.data.total_pages || 1);
        setPage(pageNum);
      })
      .catch(() => toast.error("Failed to load pipeline"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPipeline(1, debouncedSearch, jobStatus);
  }, [debouncedSearch, jobStatus]);

  // Smart pagination indexing (show up to 5 page numbers)
  const getPageNumbers = () => {
    const pages: number[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (page <= 3) {
      for (let i = 1; i <= 5; i++) pages.push(i);
    } else if (page >= totalPages - 2) {
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
    } else {
      for (let i = page - 2; i <= page + 2; i++) pages.push(i);
    }
    return pages;
  };

  const handleSearch = (val: string) => {
    setSearch(val);
    fetchPipeline(1, val, jobStatus);
  };

  const handleJobStatus = (val: string) => {
    setJobStatus(val);
    fetchPipeline(1, search, val);
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recruitment Pipeline</h2>
        <p className="text-gray-600 dark:text-gray-300">Full view of recruitment activity across all companies</p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {[
            { label: "Companies",       value: summary.totalCompanies,    icon: Building2,   bg: "bg-blue-100 dark:bg-blue-900",    color: "text-blue-600"   },
            { label: "Total Jobs",      value: summary.totalJobs,         icon: Briefcase,   bg: "bg-indigo-100 dark:bg-indigo-900",color: "text-indigo-600" },
            { label: "Active Jobs",     value: summary.activeJobs,        icon: TrendingUp,  bg: "bg-green-100 dark:bg-green-900",  color: "text-green-600"  },
            { label: "Applications",    value: summary.totalApplications, icon: Send,        bg: "bg-amber-100 dark:bg-amber-900",  color: "text-amber-600"  },
            { label: "Shortlisted",     value: summary.shortlisted,       icon: Star,        bg: "bg-purple-100 dark:bg-purple-900",color: "text-purple-600" },
            { label: "Selected",        value: summary.selected,          icon: CheckCircle2,bg: "bg-emerald-100 dark:bg-emerald-900",color:"text-emerald-600"},
          ].map(({ label, value, icon: Icon, bg, color }) => (
            <Card key={label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2 ${bg} rounded-lg flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Per-Company Pipeline */}
      <Card>
        <CardHeader>
          <div className="space-y-4">
            <CardTitle>Company-wise Pipeline</CardTitle>
            
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Search Box */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search by company name or email..."
                  className="pl-9"
                />
              </div>

              {/* Job Status Filter */}
              <Select value={jobStatus} onValueChange={handleJobStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by job status..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Job Statuses</SelectItem>
                  <SelectItem value="active">Active Jobs Only</SelectItem>
                  <SelectItem value="inactive">Inactive Jobs Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Result Counter */}
            {total > 0 && (
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold">{(page - 1) * pageSize + 1}</span> to{" "}
                <span className="font-semibold">{Math.min(page * pageSize, total)}</span> of{" "}
                <span className="font-semibold">{total}</span> companies
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : pipeline.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
              <Building2 className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm font-semibold text-foreground">No companies found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pipeline.map(row => {
                const conversionRate = row.totalApps > 0
                  ? Math.round((row.selected / row.totalApps) * 100)
                  : 0;

                return (
                  <div key={row.companyId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg flex-shrink-0">
                          <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white">{row.companyName}</p>
                          <p className="text-xs text-gray-500">{row.email}</p>
                          <div className="flex items-center gap-4 mt-2 flex-wrap">
                            <span className="text-sm text-gray-600 flex items-center gap-1">
                              <Briefcase className="w-3.5 h-3.5" /> {row.totalJobs} jobs ({row.activeJobs} active)
                            </span>
                            <span className="text-sm text-gray-600 flex items-center gap-1">
                              <Users className="w-3.5 h-3.5" /> {row.totalApps} applicants
                            </span>
                          </div>
                          {/* Pipeline bar */}
                          {row.totalApps > 0 && (
                            <div className="mt-3 flex gap-2 flex-wrap">
                              {[
                                { key: "applied",     label: "Applied",     value: row.applied,     cls: "bg-amber-100 text-amber-700 border-amber-200"  },
                                { key: "shortlisted", label: "Shortlisted", value: row.shortlisted, cls: "bg-blue-100 text-blue-700 border-blue-200"     },
                                { key: "selected",    label: "Selected",    value: row.selected,    cls: "bg-green-100 text-green-700 border-green-200"  },
                                { key: "rejected",    label: "Rejected",    value: row.rejected,    cls: "bg-red-100 text-red-700 border-red-200"        },
                              ].filter(s => s.value > 0).map(s => (
                                <Badge key={s.key} className={`border text-xs ${s.cls}`}>
                                  {s.label}: {s.value}
                                </Badge>
                              ))}
                              {conversionRate > 0 && (
                                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">
                                  {conversionRate}% conversion
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && pipeline.length > 0 && totalPages > 1 && (
            <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4 flex items-center justify-between">
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Page <span className="font-semibold">{page}</span> of <span className="font-semibold">{totalPages}</span>
              </div>

              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchPipeline(Math.max(1, page - 1), search, jobStatus)}
                  disabled={page <= 1}
                  className="h-7 w-7 p-0"
                >
                  <ChevronLeft className="w-3 h-3" />
                </Button>

                {/* Indexed Page Numbers */}
                {getPageNumbers().map(pageNum => (
                  <Button
                    key={pageNum}
                    variant={pageNum === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => fetchPipeline(pageNum, search, jobStatus)}
                    className="h-7 w-7 p-0 text-xs"
                  >
                    {pageNum}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchPipeline(Math.min(totalPages, page + 1), search, jobStatus)}
                  disabled={page >= totalPages}
                  className="h-7 w-7 p-0"
                >
                  <ChevronRight className="w-3 h-3" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
