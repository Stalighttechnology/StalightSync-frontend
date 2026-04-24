// src/pages/admin/AdminJobsDashboard.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Briefcase, Search, Building2, Users, CheckCircle2,
  Star, XCircle, Send, MapPin, DollarSign, Calendar,
  ArrowLeft, ChevronDown, ChevronUp, Mail, Eye,
  Filter, Loader2, RefreshCw, GraduationCap, Plus, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

// ── Types ──────────────────────────────────────────────────────────────────
interface BatchMin { id: number; name: string; }
interface Job {
  id: number; title: string; company_name: string; company: number;
  location: string; package: string; job_type: string;
  status: string; applicant_count: number;
  required_skills: string; created_at: string; deadline: string | null;
  allowed_batches: BatchMin[];
}
interface Application {
  id: number; student_name: string; student_email: string;
  student_skills: string | null; student_summary: string | null;
  student_education: string | null; student_work_experience: string | null;
  student_projects: string | null; student_certifications: string | null;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  applied_at: string; custom_answers: Record<string, string>;
}
interface AppStats { total: number; applied: number; shortlisted: number; selected: number; rejected: number; }
interface GlobalStats { totalJobs: number; activeJobs: number; totalApplications: number; shortlisted: number; selected: number; applied: number; rejected: number; }
interface CompanyOption { id: number; name: string; email: string; }

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full-time", internship: "Internship",
  contract: "Contract",  part_time: "Part-time",
};
const STATUS_CFG = {
  applied:     { label: "Applied",     cls: "bg-amber-100 text-amber-700 border-amber-200",   icon: Send        },
  shortlisted: { label: "Shortlisted", cls: "bg-blue-100 text-blue-700 border-blue-200",      icon: Star        },
  selected:    { label: "Selected",    cls: "bg-green-100 text-green-700 border-green-200",   icon: CheckCircle2 },
  rejected:    { label: "Rejected",    cls: "bg-red-100 text-red-700 border-red-200",         icon: XCircle     },
} as const;
const JOB_STATUS_CLS: Record<string, string> = {
  active:   "bg-green-100 text-green-700 border-green-200",
  inactive: "bg-gray-100 text-gray-600 border-gray-200",
  closed:   "bg-red-100 text-red-700 border-red-200",
};

// ── Application Row (inside job detail) ────────────────────────────────────
function AppRow({ app, onStatusChange }: {
  app: Application;
  onStatusChange: (id: number, status: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);
  const cfg = STATUS_CFG[app.status] || STATUS_CFG.applied;
  const Icon = cfg.icon;
  const skills = app.student_skills?.split(",").map(s => s.trim()).filter(Boolean) || [];

  const update = async (status: string) => {
    setUpdating(true);
    try {
      await API.post(`/admin/job-applications/${app.id}/status/`, { status });
      toast.success(`Marked as ${status}`);
      onStatusChange(app.id, status);
    } catch {
      toast.error("Update failed");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
        <div className="flex items-center justify-between p-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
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
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {skills.slice(0, 3).map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                  {skills.length > 3 && <Badge variant="secondary" className="text-xs">+{skills.length - 3}</Badge>}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 ml-2">
            <Badge className={`border text-xs flex items-center gap-1 ${cfg.cls}`}>
              <Icon className="w-3 h-3" /><span className="hidden sm:inline">{cfg.label}</span>
            </Badge>
            {app.status === "applied" && (
              <Button size="sm" disabled={updating}
                className="bg-blue-600 hover:bg-blue-700 text-white h-7 text-xs gap-1"
                onClick={e => { e.stopPropagation(); update("shortlisted"); }}>
                <Star className="w-3 h-3" /> Shortlist
              </Button>
            )}
            {app.status === "shortlisted" && (
              <Button size="sm" variant="outline" disabled={updating}
                className="h-7 text-xs border-green-600 text-green-600 hover:bg-green-50 gap-1"
                onClick={e => { e.stopPropagation(); update("selected"); }}>
                <CheckCircle2 className="w-3 h-3" /> Select
              </Button>
            )}
            {(app.status === "applied" || app.status === "shortlisted") && (
              <Button size="sm" variant="outline" disabled={updating}
                className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50 gap-1"
                onClick={e => { e.stopPropagation(); update("rejected"); }}>
                <XCircle className="w-3 h-3" /> Reject
              </Button>
            )}
            {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </div>
        </div>

        {expanded && (
          <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900/50 space-y-3 rounded-b-lg">
            {[
              { label: "Summary",         val: app.student_summary         },
              { label: "Education",       val: app.student_education       },
              { label: "Work Experience", val: app.student_work_experience  },
              { label: "Projects",        val: app.student_projects        },
              { label: "Certifications",  val: app.student_certifications  },
            ].filter(s => s.val).map(({ label, val }) => (
              <div key={label}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">{val}</p>
              </div>
            ))}
            {Object.keys(app.custom_answers || {}).length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Custom Answers</p>
                {Object.entries(app.custom_answers).map(([k, v]) => (
                  <div key={k} className="mb-1.5">
                    <p className="text-xs text-gray-400">{k}</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{v}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-400">Applied {new Date(app.applied_at).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}</p>
          </div>
        )}
      </div>
    </>
  );
}

// ── Assign Batches Dialog ──────────────────────────────────────────────────
function AssignBatchesDialog({ job, allBatches, onClose }: {
  job: Job; allBatches: BatchMin[];
  onClose: (updated?: BatchMin[]) => void;
}) {
  const [assigned, setAssigned] = useState<BatchMin[]>(job.allowed_batches || []);
  const [saving, setSaving] = useState(false);
  const assignedIds = new Set(assigned.map(b => b.id));
  const available   = allBatches.filter(b => !assignedIds.has(b.id));

  const addBatch = async (batch: BatchMin) => {
    setSaving(true);
    try {
      await API.post("/admin/assign-batches/", { jobId: job.id, batchIds: [batch.id] });
      const updated = [...assigned, batch];
      setAssigned(updated);
      toast.success(`Batch "${batch.name}" assigned`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to assign");
    } finally {
      setSaving(false);
    }
  };

  const removeBatch = async (batch: BatchMin) => {
    setSaving(true);
    try {
      await API.delete("/admin/assign-batches/", { data: { jobId: job.id, batchId: batch.id } });
      const updated = assigned.filter(b => b.id !== batch.id);
      setAssigned(updated);
      toast.success(`Batch "${batch.name}" removed`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to remove");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={() => onClose(assigned)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-500" /> Assign Batches
          </DialogTitle>
          <DialogDescription>Control which student batches can see and apply to "{job.title}"</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Assigned batches */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Currently Assigned ({assigned.length})</p>
            {assigned.length === 0 ? (
              <p className="text-sm text-gray-500 italic">No batches assigned — job invisible to students</p>
            ) : (
              <div className="space-y-1.5">
                {assigned.map(b => (
                  <div key={b.id} className="flex items-center justify-between rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 px-3 py-2">
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200 flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5" />{b.name}
                    </span>
                    <Button size="sm" variant="ghost" disabled={saving}
                      className="text-red-500 hover:text-red-700 h-6 w-6 p-0"
                      onClick={() => removeBatch(b)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available batches */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Select Batches to Add</p>
            {available.length === 0 ? (
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-6 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">All batches are already assigned</p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {available.map(b => (
                  <div key={b.id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                    onClick={() => !saving && addBatch(b)}>
                    <span className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-gray-400" />{b.name}
                    </span>
                    <Button size="sm" variant="ghost" disabled={saving} className="text-blue-600 h-6 gap-1 text-xs">
                      {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button className="w-full" onClick={() => onClose(assigned)}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function AdminJobsDashboard() {
  const [jobs, setJobs]           = useState<Job[]>([]);
  const [stats, setStats]         = useState<GlobalStats | null>(null);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [batches, setBatches]     = useState<BatchMin[]>([]);
  const [loading, setLoading]     = useState(true);
  const [page, setPage]           = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]         = useState(0);

  const [search, setSearch]       = useState("");
  const [debSearch, setDebSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [batchFilter, setBatchFilter]   = useState("all");

  // Job detail view
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [apps, setApps]               = useState<Application[]>([]);
  const [appStats, setAppStats]       = useState<AppStats | null>(null);
  const [appLoading, setAppLoading]   = useState(false);
  const [appSearch, setAppSearch]     = useState("");
  const [appStatus, setAppStatus]     = useState("all");

  // Batch assign dialog
  const [assignJob, setAssignJob]     = useState<Job | null>(null);

  // Pipeline view
  const [showPipeline, setShowPipeline] = useState(false);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Local instant filtering of jobs while typing (case-insensitive, trimmed)
  const filteredJobs = useMemo(() => {
    const s = search.trim().toLowerCase();

    return jobs.filter((j) => {
      // 1) status filter
      if (statusFilter && statusFilter !== "all" && j.status !== statusFilter) return false;

      // 2) local search across title, company_name, location (case-insensitive)
      if (!s) return true;
      const inTitle = (j.title || "").toLowerCase().includes(s);
      const inCompany = (j.company_name || "").toLowerCase().includes(s);
      const inLocation = (j.location || "").toLowerCase().includes(s);
      return inTitle || inCompany || inLocation;
    });
  }, [jobs, search, statusFilter]);

  const fetchJobs = (p = 1) => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), page_size: "15" });
    const trimmedDeb = (debSearch || "").trim();
    if (trimmedDeb)                    params.append("search",   trimmedDeb);
    if (statusFilter  !== "all")       params.append("status",   statusFilter);
    if (companyFilter !== "all")       params.append("company",  companyFilter);
    if (batchFilter   !== "all")       params.append("batch_id", batchFilter);

    API.get(`/admin/jobs/?${params}`)
      .then(res => {
        setJobs(res.data.jobs || []);
        setStats(res.data.stats || null);
        setCompanies(res.data.companies || []);
        setBatches(res.data.batches || []);
        setPage(res.data.page || 1);
        setTotalPages(res.data.total_pages || 1);
        setTotal(res.data.total || 0);
      })
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { setPage(1); fetchJobs(1); }, [debSearch, statusFilter, companyFilter, batchFilter]);

  const openJob = (job: Job) => {
    setSelectedJob(job);
    setApps([]);
    setAppStats(null);
    setAppSearch("");
    setAppStatus("all");
    loadApps(job.id, "all", "");
  };

  const loadApps = (jobId: number, status: string, search: string) => {
    setAppLoading(true);
    const params = new URLSearchParams();
    if (status && status !== "all") params.append("status", status);
    if (search) params.append("search", search);
    API.get(`/admin/jobs/${jobId}/applications/?${params}`)
      .then(res => {
        setApps(res.data.applications || []);
        setAppStats(res.data.stats || null);
      })
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setAppLoading(false));
  };

  const handleAppStatusChange = (appId: number, newStatus: string) => {
    setApps(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus as any } : a));
    if (appStats) {
      setAppStats(prev => {
        if (!prev) return prev;
        const old = apps.find(a => a.id === appId)?.status || "applied";
        return {
          ...prev,
          [old]:      (prev[old as keyof AppStats] as number) - 1,
          [newStatus]:(prev[newStatus as keyof AppStats] as number) + 1,
        };
      });
    }
  };

  const filteredApps = useMemo(() => {
    if (!appSearch) return apps;
    const s = appSearch.toLowerCase();
    return apps.filter(a =>
      a.student_name.toLowerCase().includes(s) ||
      a.student_email.toLowerCase().includes(s)
    );
  }, [apps, appSearch]);

  // ── Pipeline view ────────────────────────────────────────────────────────
  if (showPipeline) {
    const byCompany: Record<string, { name: string; jobs: Job[] }> = {};
    jobs.forEach(j => {
      if (!byCompany[j.company]) byCompany[j.company] = { name: j.company_name, jobs: [] };
      byCompany[j.company].jobs.push(j);
    });

    return (
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pipeline View</h2>
            <p className="text-gray-500">Company-wise job and application stats</p>
          </div>
          <Button variant="outline" onClick={() => setShowPipeline(false)} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </Button>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Jobs",    value: stats.totalJobs,        icon: Briefcase,   bg: "bg-blue-100 dark:bg-blue-900",   color: "text-blue-600"   },
              { label: "Applications", value: stats.totalApplications, icon: Users,       bg: "bg-amber-100 dark:bg-amber-900", color: "text-amber-600"  },
              { label: "Shortlisted",  value: stats.shortlisted,       icon: Star,        bg: "bg-purple-100 dark:bg-purple-900",color:"text-purple-600" },
              { label: "Selected",     value: stats.selected,          icon: CheckCircle2,bg: "bg-green-100 dark:bg-green-900", color: "text-green-600"  },
            ].map(({ label, value, icon: Icon, bg, color }) => (
              <Card key={label}>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`p-3 ${bg} rounded-lg`}><Icon className={`w-5 h-5 ${color}`} /></div>
                  <div>
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {Object.entries(byCompany).map(([cId, { name, jobs: cJobs }]) => {
            const totalApps = cJobs.reduce((s, j) => s + j.applicant_count, 0);
            return (
              <Card key={cId}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Building2 className="w-5 h-5 text-blue-500" />{name}
                    <Badge variant="secondary" className="ml-auto">{cJobs.length} jobs · {totalApps} applicants</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {cJobs.map(job => (
                      <div key={job.id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white text-sm">{job.title}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                            <MapPin className="w-3 h-3" />{job.location}
                            <span>·</span><DollarSign className="w-3 h-3" />{job.package}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`border text-xs ${JOB_STATUS_CLS[job.status] || ""}`}>{job.status}</Badge>
                          <Badge variant="secondary" className="text-xs"><Users className="w-3 h-3 mr-1" />{job.applicant_count}</Badge>
                          <Button size="sm" variant="outline" className="h-7 text-xs"
                            onClick={() => { setShowPipeline(false); openJob(job); }}>
                            <Eye className="w-3 h-3" /> View
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {Object.keys(byCompany).length === 0 && (
            <Card><CardContent className="py-12 text-center text-gray-500">
              <Building2 className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>No company pipeline data available</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    );
  }

  // ── Job detail view ────────────────────────────────────────────────────
  if (selectedJob) {
    return (
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setSelectedJob(null)} className="gap-2">
              <ArrowLeft className="w-4 h-4" /> Back to Jobs
            </Button>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selectedJob.title}</h2>
              <p className="text-sm text-gray-500">{selectedJob.company_name} · {selectedJob.location}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={`border ${JOB_STATUS_CLS[selectedJob.status] || ""}`}>{selectedJob.status}</Badge>
            <Badge variant="secondary">{JOB_TYPE_LABELS[selectedJob.job_type] || selectedJob.job_type}</Badge>
            <Button variant="outline" size="sm" className="gap-1"
              onClick={() => setAssignJob(selectedJob)}>
              <GraduationCap className="w-4 h-4" /> Manage Batches ({selectedJob.allowed_batches?.length || 0})
            </Button>
          </div>
        </div>

        {/* App stats */}
        {appStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {(Object.entries(STATUS_CFG) as [keyof typeof STATUS_CFG, typeof STATUS_CFG[keyof typeof STATUS_CFG]][]).map(([key, cfg]) => {
              const Icon = cfg.icon;
              return (
                <Card key={key}
                  className={`cursor-pointer border-2 transition-all ${appStatus === key ? "border-blue-500" : "border-transparent"}`}
                  onClick={() => {
                    const ns = appStatus === key ? "all" : key;
                    setAppStatus(ns);
                    loadApps(selectedJob.id, ns, appSearch);
                  }}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${cfg.cls}`}><Icon className="w-4 h-4" /></div>
                    <div>
                      <p className="text-xs text-gray-500">{cfg.label}</p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {appStats[key as keyof AppStats] || 0}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Allowed batches */}
        {(selectedJob.allowed_batches?.length || 0) > 0 && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-gray-400 font-medium">Visible to:</span>
            {selectedJob.allowed_batches.map(b => (
              <Badge key={b.id} className="bg-blue-100 text-blue-700 border border-blue-200 text-xs flex items-center gap-1">
                <GraduationCap className="w-3 h-3" />{b.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <Input 
            value={appSearch}
            onChange={e => { setAppSearch(e.target.value); loadApps(selectedJob.id, appStatus, e.target.value); }}
            placeholder="Search applicants by name or email..." 
            className="pl-9 pr-9 h-11 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all" 
          />
          {appSearch && (
            <button
              onClick={() => { setAppSearch(""); loadApps(selectedJob.id, appStatus, ""); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Clear search"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Applications */}
        <Card>
          <CardHeader>
            <CardTitle>Applications ({appStats?.total || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {appLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
            ) : filteredApps.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>{apps.length === 0 ? "No applications yet" : "No applicants match your filters"}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredApps.map(app => (
                  <AppRow key={app.id} app={app} onStatusChange={handleAppStatusChange} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {assignJob && (
          <AssignBatchesDialog
            job={assignJob}
            allBatches={batches}
            onClose={updated => {
              if (updated && assignJob.id === selectedJob.id) {
                setSelectedJob(prev => prev ? { ...prev, allowed_batches: updated } : prev);
              }
              setAssignJob(null);
            }}
          />
        )}
      </div>
    );
  }

  // ── Main jobs list ─────────────────────────────────────────────────────
  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Jobs Dashboard</h2>
          <p className="text-gray-500">Monitor all jobs, applications, and placement pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setShowPipeline(true)} className="gap-2">
            <Building2 className="w-4 h-4" /> Pipeline View
          </Button>
          <Button variant="outline" onClick={() => fetchJobs(page)} disabled={loading} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </div>

      {/* Global Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Jobs",     value: stats.totalJobs,         icon: Briefcase,   bg: "bg-blue-100 dark:bg-blue-900",    color: "text-blue-600"   },
            { label: "Applications",   value: stats.totalApplications, icon: Users,       bg: "bg-amber-100 dark:bg-amber-900",  color: "text-amber-600"  },
            { label: "Active Jobs",    value: stats.activeJobs,        icon: CheckCircle2,bg: "bg-green-100 dark:bg-green-900",  color: "text-green-600"  },
            { label: "Shortlisted",    value: stats.shortlisted,       icon: Star,        bg: "bg-purple-100 dark:bg-purple-900",color: "text-purple-600" },
          ].map(({ label, value, icon: Icon, bg, color }) => (
            <Card key={label}>
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`p-3 ${bg} rounded-lg`}><Icon className={`w-6 h-6 ${color}`} /></div>
                <div>
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <Input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search jobs by title, company, location..." 
            className="pl-9 pr-9 h-11 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all" 
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-label="Clear search"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="h-11 rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="closed">Closed</option>
        </select>
        <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
          className="h-11 rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all">
          <option value="all">All Companies</option>
          {companies.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>
        <select value={batchFilter} onChange={e => setBatchFilter(e.target.value)}
          className="h-11 rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 transition-all">
          <option value="all">All Batches</option>
          {batches.map(b => <option key={b.id} value={String(b.id)}>{b.name}</option>)}
        </select>
      </div>

      {/* Jobs List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Jobs ({total})</span>
            <span className="text-sm font-normal text-gray-400">Page {page}/{totalPages}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-10 h-10 animate-spin text-blue-600" /></div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No jobs found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredJobs.map(job => (
                <div key={job.id}
                  className="flex items-start justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="p-2.5 bg-blue-100 dark:bg-blue-900 rounded-lg flex-shrink-0">
                      <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                        <Badge className={`border text-xs ${JOB_STATUS_CLS[job.status] || ""}`}>{job.status}</Badge>
                        <Badge variant="secondary" className="text-xs">{JOB_TYPE_LABELS[job.job_type] || job.job_type}</Badge>
                      </div>
                      <p className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-1 mb-1">
                        <Building2 className="w-3.5 h-3.5" />{job.company_name}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{job.package}</span>
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.applicant_count} applicants</span>
                        {job.deadline && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Due {job.deadline}</span>}
                      </div>
                      {/* Batch pills */}
                      {(job.allowed_batches?.length || 0) > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {job.allowed_batches.map(b => (
                            <Badge key={b.id} className="bg-blue-50 text-blue-600 border border-blue-200 text-xs flex items-center gap-0.5">
                              <GraduationCap className="w-2.5 h-2.5" />{b.name}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                          <GraduationCap className="w-3 h-3" /> No batches assigned — invisible to students
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0 ml-3">
                    <Button size="sm" onClick={() => openJob(job)}
                      className="bg-blue-600 hover:bg-blue-700 text-white h-8 gap-1">
                      <Eye className="w-3.5 h-3.5" /> Applications
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 gap-1"
                      onClick={() => setAssignJob(job)}>
                      <GraduationCap className="w-3.5 h-3.5" /> Batches
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{total} jobs · Page {page} of {totalPages}</p>
        <div className="flex gap-2">
          <Button variant="outline" disabled={page <= 1} onClick={() => { const np = page - 1; setPage(np); fetchJobs(np); }}>Previous</Button>
          <Button variant="outline" disabled={page >= totalPages} onClick={() => { const np = page + 1; setPage(np); fetchJobs(np); }}>Next</Button>
        </div>
      </div>

      {/* Assign Batches Dialog */}
      {assignJob && (
        <AssignBatchesDialog
          job={assignJob}
          allBatches={batches}
          onClose={updated => {
            if (updated) {
              setJobs(prev => prev.map(j => j.id === assignJob.id ? { ...j, allowed_batches: updated } : j));
            }
            setAssignJob(null);
          }}
        />
      )}
    </div>
  );
}