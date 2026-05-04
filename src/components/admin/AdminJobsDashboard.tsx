// src/pages/admin/AdminJobsDashboard.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Briefcase, Search, Building2, Users, CheckCircle2,
  Star, XCircle, Send, MapPin, DollarSign, Calendar,
  ArrowLeft, ChevronDown, ChevronUp, Mail, Eye,
  Loader2, RefreshCw, GraduationCap, Plus, Trash2,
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
  applied:     { label: "Applied",     cls: "bg-amber-50 text-amber-700 border-amber-200",   icon: Send        },
  shortlisted: { label: "Shortlisted", cls: "bg-[#6C3EF4]/10 text-[#6C3EF4] border-[#6C3EF4]/20",      icon: Star        },
  selected:    { label: "Selected",    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",   icon: CheckCircle2 },
  rejected:    { label: "Rejected",    cls: "bg-rose-50 text-rose-700 border-rose-200",         icon: XCircle     },
} as const;
const JOB_STATUS_CLS: Record<string, string> = {
  active:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-50 text-[#6B7280] border-[#E5E7EB]",
  closed:   "bg-rose-50 text-rose-700 border-rose-200",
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
      <div className="border border-[#E5E7EB] dark:border-gray-800 bg-[#FFFFFF] rounded-xl hover:shadow-md transition-all duration-200 group overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 cursor-pointer gap-4" onClick={() => setExpanded(!expanded)}>
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="w-10 h-10 bg-[#6C3EF4]/10 dark:bg-[#6C3EF4]/20 rounded-full flex items-center justify-center flex-shrink-0 border border-[#6C3EF4]/10">
              <span className="text-sm font-bold text-[#6C3EF4] dark:text-purple-400">
                {app.student_name[0]?.toUpperCase() || "?"}
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[#1F2937] dark:text-white group-hover:text-[#6C3EF4] transition-colors truncate">{app.student_name}</p>
              <p className="text-xs text-[#6B7280] flex items-center gap-1.5 mt-0.5 truncate">
                <Mail className="w-3 h-3 flex-shrink-0" />{app.student_email}
              </p>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {skills.slice(0, 3).map(s => <Badge key={s} variant="secondary" className="text-[10px] bg-[#F5F6FA] text-[#6B7280] hover:bg-[#E5E7EB] border-transparent px-1.5 py-0">{s}</Badge>)}
                  {skills.length > 3 && <Badge variant="secondary" className="text-[10px] bg-[#F5F6FA] text-[#6B7280] border-transparent px-1.5 py-0">+{skills.length - 3}</Badge>}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-end flex-wrap gap-2 sm:flex-shrink-0 sm:ml-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#E5E7EB] w-full sm:w-auto">
            <Badge className={`border text-[11px] flex items-center gap-1 px-2.5 py-1 ${cfg.cls} shadow-sm`}>
              <Icon className="w-3 h-3" /><span className="font-semibold tracking-wide">{cfg.label}</span>
            </Badge>
            {app.status === "applied" && (
              <Button size="sm" disabled={updating}
                className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white h-7 px-3 text-xs gap-1 shadow-sm transition-all rounded-lg"
                onClick={e => { e.stopPropagation(); update("shortlisted"); }}>
                <Star className="w-3 h-3" /> Shortlist
              </Button>
            )}
            {app.status === "shortlisted" && (
              <Button size="sm" variant="outline" disabled={updating}
                className="h-7 px-3 text-xs border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 gap-1 bg-white rounded-lg shadow-sm"
                onClick={e => { e.stopPropagation(); update("selected"); }}>
                <CheckCircle2 className="w-3 h-3" /> Select
              </Button>
            )}
            {(app.status === "applied" || app.status === "shortlisted") && (
              <Button size="sm" variant="outline" disabled={updating}
                className="h-7 px-3 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 gap-1 bg-white rounded-lg shadow-sm"
                onClick={e => { e.stopPropagation(); update("rejected"); }}>
                <XCircle className="w-3 h-3" /> Reject
              </Button>
            )}
            <div className="p-1 rounded-full hover:bg-[#F5F6FA] transition-colors ml-1">
              {expanded ? <ChevronUp className="w-4 h-4 text-[#6B7280]" /> : <ChevronDown className="w-4 h-4 text-[#6B7280]" />}
            </div>
          </div>
        </div>

        {expanded && (
          <div className="border-t border-[#E5E7EB] dark:border-gray-800 p-4 sm:p-5 bg-[#F5F6FA]/50 dark:bg-gray-900/50 space-y-4 rounded-b-xl">
            {[
              { label: "Summary",         val: app.student_summary         },
              { label: "Education",       val: app.student_education       },
              { label: "Work Experience", val: app.student_work_experience  },
              { label: "Projects",        val: app.student_projects        },
              { label: "Certifications",  val: app.student_certifications  },
            ].filter(s => s.val).map(({ label, val }) => (
              <div key={label} className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-[#E5E7EB]/70 dark:border-gray-700 shadow-sm">
                <p className="text-[11px] font-bold text-[#6C3EF4] uppercase tracking-wider mb-1.5">{label}</p>
                <p className="text-sm text-[#1F2937] dark:text-gray-300 whitespace-pre-line leading-relaxed">{val}</p>
              </div>
            ))}
            {Object.keys(app.custom_answers || {}).length > 0 && (
              <div className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-[#E5E7EB]/70 dark:border-gray-700 shadow-sm">
                <p className="text-[11px] font-bold text-[#6C3EF4] uppercase tracking-wider mb-2.5">Custom Answers</p>
                <div className="space-y-2.5">
                  {Object.entries(app.custom_answers).map(([k, v]) => (
                    <div key={k}>
                      <p className="text-xs font-semibold text-[#6B7280] mb-0.5">{k}</p>
                      <p className="text-sm text-[#1F2937] dark:text-gray-300 bg-[#F5F6FA] dark:bg-gray-900 p-2 rounded-lg border border-[#E5E7EB]/70 dark:border-gray-700">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="text-xs text-[#6B7280] font-medium pl-1">Applied on {new Date(app.applied_at).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}</p>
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
      toast.success(`Added ${batch.name}`);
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
      toast.success(`Removed ${batch.name}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to remove");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={() => onClose(assigned)}>
      <DialogContent className="w-[92vw] sm:max-w-sm p-0 bg-white border-[#E5E7EB] rounded-[24px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <DialogHeader className="p-5 pb-4 border-b border-[#F5F6FA] bg-white flex-shrink-0">
          <DialogTitle className="flex items-center gap-3 text-lg font-extrabold text-[#1F2937]">
            <div className="p-2 bg-[#6C3EF4]/10 rounded-xl">
              <GraduationCap className="w-5 h-5 text-[#6C3EF4]" />
            </div>
            Assign Batches
          </DialogTitle>
          <DialogDescription className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
            Control which batches can see <span className="font-semibold text-[#1F2937]">"{job.title}"</span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 custom-scrollbar bg-[#F5F6FA]/30">
          {/* Assigned batches */}
          <div>
            <p className="text-[11px] font-bold text-[#1F2937] uppercase tracking-wider mb-2.5">Assigned ({assigned.length})</p>
            {assigned.length === 0 ? (
              <div className="bg-[#F5F6FA] border border-dashed border-[#E5E7EB] rounded-xl p-3.5 text-center">
                <p className="text-[13px] text-[#6B7280] italic">Job is invisible to students.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {assigned.map(b => (
                  <div key={b.id} className="flex items-center justify-between rounded-full bg-[#6C3EF4]/10 border border-[#6C3EF4]/20 pl-3 pr-1 py-1 shadow-sm">
                    <span className="text-xs font-bold text-[#6C3EF4] mr-2 flex items-center gap-1.5">
                      {b.name}
                    </span>
                    <button disabled={saving}
                      className="text-[#6C3EF4] hover:text-white hover:bg-rose-500 p-1 rounded-full transition-colors disabled:opacity-50"
                      onClick={() => removeBatch(b)}>
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available batches */}
          <div>
            <p className="text-[11px] font-bold text-[#1F2937] uppercase tracking-wider mb-2.5">Available to Add</p>
            {available.length === 0 ? (
              <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F6FA] px-4 py-6 text-center">
                <p className="text-[13px] text-[#6B7280] font-medium">All available batches assigned.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {available.map(b => (
                  <div key={b.id}
                    className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5 hover:border-[#6C3EF4]/40 hover:shadow-sm cursor-pointer transition-all active:scale-[0.98]"
                    onClick={() => !saving && addBatch(b)}>
                    <span className="text-xs font-semibold text-[#1F2937] flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#E5E7EB]"></div>
                      {b.name}
                    </span>
                    <button disabled={saving} className="text-[#6C3EF4] bg-[#6C3EF4]/10 hover:bg-[#6C3EF4]/20 h-7 w-7 flex items-center justify-center rounded-lg transition-colors disabled:opacity-50">
                      {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#F5F6FA] flex-shrink-0">
          <Button className="w-full bg-[#1F2937] hover:bg-black text-white h-11 rounded-xl font-bold shadow-md" onClick={() => onClose(assigned)}>Done</Button>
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
      <div className="w-full bg-[#F5F6FA] min-h-screen pb-12">
        <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-[#E5E7EB] gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F2937]">Pipeline View</h2>
              <p className="text-[#6B7280] text-sm sm:text-base mt-1">Company-wise placement pipeline</p>
            </div>
            <Button variant="outline" onClick={() => setShowPipeline(false)} className="w-full sm:w-auto gap-2 border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] rounded-xl h-11 px-5 font-semibold">
              <ArrowLeft className="w-4 h-4" /> Back to Jobs
            </Button>
          </div>

          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: "Total Jobs",   value: stats.totalJobs,        icon: Briefcase,   bg: "bg-[#6C3EF4]/10",  color: "text-[#6C3EF4]"   },
                { label: "Applications", value: stats.totalApplications, icon: Users,       bg: "bg-amber-100",     color: "text-amber-600"  },
                { label: "Shortlisted",  value: stats.shortlisted,       icon: Star,        bg: "bg-purple-100",    color: "text-purple-600" },
                { label: "Selected",     value: stats.selected,          icon: CheckCircle2,bg: "bg-emerald-100",   color: "text-emerald-600"  },
              ].map(({ label, value, icon: Icon, bg, color }) => (
                <Card key={label} className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden bg-white">
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                    <div className={`p-3 ${bg} rounded-xl`}><Icon className={`w-5 h-5 ${color}`} /></div>
                    <div>
                      <p className="text-[11px] sm:text-xs font-bold text-[#6B7280] uppercase tracking-wide">{label}</p>
                      <p className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] mt-0.5">{value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="space-y-4 sm:space-y-6">
            {Object.entries(byCompany).map(([cId, { name, jobs: cJobs }]) => {
              const totalApps = cJobs.reduce((s, j) => s + j.applicant_count, 0);
              return (
                <Card key={cId} className="border-[#E5E7EB] shadow-sm rounded-2xl bg-white overflow-hidden">
                  <CardHeader className="pb-3 border-b border-[#E5E7EB] bg-[#F5F6FA]/30 px-4 sm:px-6">
                    <CardTitle className="flex flex-col sm:flex-row sm:items-center gap-3 text-lg text-[#1F2937]">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-[#E5E7EB]">
                          <Building2 className="w-5 h-5 text-[#6C3EF4]" />
                        </div>
                        <span className="font-bold">{name}</span>
                      </div>
                      <Badge variant="secondary" className="sm:ml-auto w-fit bg-white border border-[#E5E7EB] text-[#1F2937] px-3 py-1 font-semibold text-xs shadow-sm">
                        {cJobs.length} jobs · {totalApps} applicants
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-5">
                    <div className="space-y-3">
                      {cJobs.map(job => (
                        <div key={job.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-[#E5E7EB] rounded-xl hover:border-[#6C3EF4]/30 hover:shadow-sm transition-all bg-white gap-4">
                          <div>
                            <p className="font-extrabold text-[#1F2937] text-[15px]">{job.title}</p>
                            <p className="text-xs sm:text-sm text-[#6B7280] flex flex-wrap items-center gap-3 mt-2 font-medium">
                              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.location}</span>
                              <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.package}</span>
                            </p>
                          </div>
                          <div className="flex items-center flex-wrap gap-2.5">
                            <Badge className={`border text-[11px] px-2.5 py-0.5 ${JOB_STATUS_CLS[job.status] || ""}`}>{job.status}</Badge>
                            <Badge variant="secondary" className="text-[11px] px-2.5 py-0.5 bg-[#F5F6FA] text-[#1F2937] border border-[#E5E7EB]"><Users className="w-3 h-3 mr-1.5 text-[#6B7280]" />{job.applicant_count}</Badge>
                            <Button size="sm" variant="outline" className="h-8 px-4 text-xs font-bold border-[#6C3EF4] text-[#6C3EF4] hover:bg-[#6C3EF4] hover:text-white transition-colors rounded-lg w-full sm:w-auto mt-2 sm:mt-0"
                              onClick={() => { setShowPipeline(false); openJob(job); }}>
                              <Eye className="w-3.5 h-3.5 mr-1.5" /> View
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
              <Card className="border-dashed border-[#E5E7EB] bg-transparent shadow-none"><CardContent className="py-16 text-center text-[#6B7280]">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-[#E5E7EB]">
                  <Building2 className="w-8 h-8 text-[#6C3EF4] opacity-50" />
                </div>
                <p className="font-bold text-lg text-[#1F2937]">No pipeline data</p>
                <p className="text-sm mt-1">There are currently no active pipelines to display.</p>
              </CardContent></Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Job detail view ────────────────────────────────────────────────────
  if (selectedJob) {
    return (
      <div className="w-full bg-[#F5F6FA] min-h-screen pb-12">
        <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          
          <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-[#E5E7EB] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
              <Button variant="outline" onClick={() => setSelectedJob(null)} className="h-10 px-4 gap-2 border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] rounded-xl flex-shrink-0 w-full sm:w-auto font-semibold">
                <ArrowLeft className="w-4 h-4" /> <span className="sm:inline">Back</span>
              </Button>
              <div className="w-full border-t border-[#E5E7EB] sm:hidden pt-4 mt-2" />
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F2937] leading-tight">{selectedJob.title}</h2>
                <p className="text-[#6B7280] font-medium mt-1.5 flex flex-wrap items-center gap-2 text-sm sm:text-base">
                  <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-[#6C3EF4]" /> {selectedJob.company_name}</span>
                  <span className="text-[#E5E7EB] hidden sm:inline">|</span> 
                  <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#6C3EF4]" /> {selectedJob.location}</span>
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto pt-4 md:pt-0 border-t border-[#E5E7EB] md:border-t-0">
              <div className="flex gap-2">
                <Badge className={`border px-3 py-1 text-xs shadow-sm ${JOB_STATUS_CLS[selectedJob.status] || ""}`}>{selectedJob.status}</Badge>
                <Badge variant="secondary" className="px-3 py-1 text-xs bg-[#F5F6FA] text-[#1F2937] border border-[#E5E7EB] shadow-sm">{JOB_TYPE_LABELS[selectedJob.job_type] || selectedJob.job_type}</Badge>
              </div>
              <Button variant="outline" className="h-10 gap-2 border-[#E5E7EB] text-[#1F2937] hover:border-[#6C3EF4] hover:text-[#6C3EF4] rounded-xl w-full sm:w-auto shadow-sm font-semibold text-sm"
                onClick={() => setAssignJob(selectedJob)}>
                <GraduationCap className="w-4 h-4" /> Batches ({selectedJob.allowed_batches?.length || 0})
              </Button>
            </div>
          </div>

          {/* App stats */}
          {appStats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {(Object.entries(STATUS_CFG) as [keyof typeof STATUS_CFG, typeof STATUS_CFG[keyof typeof STATUS_CFG]][]).map(([key, cfg]) => {
                const Icon = cfg.icon;
                const isActive = appStatus === key;
                return (
                  <Card key={key}
                    className={`cursor-pointer transition-all duration-200 border-2 rounded-2xl overflow-hidden ${isActive ? "border-[#6C3EF4] shadow-md bg-white scale-[1.02]" : "border-transparent border-[#E5E7EB] bg-white hover:border-[#6C3EF4]/40"}`}
                    onClick={() => {
                      const ns = isActive ? "all" : key;
                      setAppStatus(ns);
                      loadApps(selectedJob.id, ns, appSearch);
                    }}>
                    <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                      <div className={`p-2.5 rounded-xl shadow-sm border ${cfg.cls}`}><Icon className="w-5 h-5" /></div>
                      <div>
                        <p className={`text-[11px] sm:text-xs font-bold uppercase tracking-wide ${isActive ? "text-[#6C3EF4]" : "text-[#6B7280]"}`}>{cfg.label}</p>
                        <p className="text-xl sm:text-2xl font-extrabold text-[#1F2937] mt-0.5">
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
            <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-sm flex flex-col sm:flex-row gap-3 sm:items-center">
              <span className="text-xs text-[#1F2937] font-extrabold uppercase tracking-widest flex-shrink-0">Visible to:</span>
              <div className="flex flex-wrap gap-2">
                {selectedJob.allowed_batches.map(b => (
                  <Badge key={b.id} className="bg-[#6C3EF4]/10 text-[#6C3EF4] hover:bg-[#6C3EF4]/20 border border-[#6C3EF4]/20 text-[11px] flex items-center gap-1.5 px-2.5 py-0.5 shadow-sm transition-colors rounded-md font-semibold">
                    <GraduationCap className="w-3 h-3" />{b.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Applications Section */}
          <Card className="border-[#E5E7EB] shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardHeader className="bg-[#F5F6FA]/50 border-b border-[#E5E7EB] pb-5 px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle className="text-lg sm:text-xl font-extrabold text-[#1F2937]">Applicants <span className="text-[#6B7280] font-medium text-base">({appStats?.total || 0})</span></CardTitle>
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
                  <Input 
                    value={appSearch}
                    onChange={e => { setAppSearch(e.target.value); loadApps(selectedJob.id, appStatus, e.target.value); }}
                    placeholder="Search name or email..." 
                    className="pl-9 pr-9 h-10 bg-white border-[#E5E7EB] rounded-xl focus:border-[#6C3EF4] focus:ring-2 focus:ring-[#6C3EF4]/20 transition-all text-[#1F2937] shadow-sm text-sm" 
                  />
                  {appSearch && (
                    <button
                      onClick={() => { setAppSearch(""); loadApps(selectedJob.id, appStatus, ""); }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#1F2937] transition-colors p-1.5 rounded-full hover:bg-[#F5F6FA]"
                      aria-label="Clear search"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              {appLoading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#6C3EF4]" />
                  <p className="text-[#6B7280] font-medium text-sm">Loading applicants...</p>
                </div>
              ) : filteredApps.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-[#F5F6FA] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E5E7EB]">
                    <Users className="w-7 h-7 text-[#6C3EF4] opacity-60" />
                  </div>
                  <p className="text-base font-bold text-[#1F2937]">{apps.length === 0 ? "No applications yet" : "No applicants found"}</p>
                  <p className="text-[#6B7280] text-sm mt-1">{apps.length === 0 ? "When students apply, they will appear here." : "Try adjusting your search or filters."}</p>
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
      </div>
    );
  }

  // ── Main jobs list ─────────────────────────────────────────────────────
  return (
    <div className="w-full bg-[#F5F6FA] min-h-screen pb-12">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-5 bg-white p-5 sm:p-7 rounded-3xl shadow-sm border border-[#E5E7EB]">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] tracking-tight">Jobs Dashboard</h2>
            <p className="text-[#6B7280] mt-1.5 text-sm sm:text-base font-medium">Monitor all jobs, applications, and placement pipeline</p>
          </div>
          <div className="flex flex-col xs:flex-row items-center gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={() => setShowPipeline(true)} className="w-full sm:w-auto gap-2 h-11 px-5 border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] hover:text-[#6C3EF4] hover:border-[#6C3EF4] transition-all rounded-xl shadow-sm font-bold">
              <Building2 className="w-4 h-4" /> Pipeline
            </Button>
            <Button className="w-full sm:w-auto gap-2 h-11 px-6 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white shadow-md transition-all rounded-xl font-bold" onClick={() => fetchJobs(page)} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>
        </div>

        {/* Global Stats */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[
              { label: "Total Jobs",     value: stats.totalJobs,         icon: Briefcase,   bg: "bg-[#6C3EF4]/10",  color: "text-[#6C3EF4]"  },
              { label: "Applications",   value: stats.totalApplications, icon: Users,       bg: "bg-amber-100",     color: "text-amber-600"  },
              { label: "Active Jobs",    value: stats.activeJobs,        icon: CheckCircle2,bg: "bg-emerald-100",   color: "text-emerald-600"},
              { label: "Shortlisted",    value: stats.shortlisted,       icon: Star,        bg: "bg-purple-100",    color: "text-purple-600" },
            ].map(({ label, value, icon: Icon, bg, color }) => (
              <Card key={label} className="border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden bg-white hover:shadow-md transition-shadow">
                <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                  <div className={`p-3 ${bg} rounded-xl`}><Icon className={`w-5 h-5 ${color}`} /></div>
                  <div>
                    <p className="text-[11px] sm:text-xs font-bold text-[#6B7280] uppercase tracking-wide">{label}</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] mt-0.5">{value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Filters Panel */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row gap-3">
          <div className="relative flex-1 lg:min-w-[280px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] pointer-events-none" />
            <Input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Search jobs..." 
              className="pl-9 pr-9 h-11 bg-[#F5F6FA] border-transparent rounded-xl focus:bg-white focus:border-[#6C3EF4] focus:ring-2 focus:ring-[#6C3EF4]/20 transition-all text-[#1F2937] text-sm" 
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#1F2937] transition-colors p-1.5 rounded-full hover:bg-[#E5E7EB]"
                aria-label="Clear search"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="h-11 w-full lg:w-auto min-w-[130px] rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#1F2937] focus:border-[#6C3EF4] focus:ring-2 focus:ring-[#6C3EF4]/20 transition-all outline-none cursor-pointer">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="closed">Closed</option>
          </select>
          <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
            className="h-11 w-full lg:w-auto min-w-[150px] rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#1F2937] focus:border-[#6C3EF4] focus:ring-2 focus:ring-[#6C3EF4]/20 transition-all outline-none cursor-pointer">
            <option value="all">All Companies</option>
            {companies.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
          </select>
          <select value={batchFilter} onChange={e => setBatchFilter(e.target.value)}
            className="h-11 w-full lg:w-auto min-w-[150px] rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#1F2937] focus:border-[#6C3EF4] focus:ring-2 focus:ring-[#6C3EF4]/20 transition-all outline-none cursor-pointer">
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b.id} value={String(b.id)}>{b.name}</option>)}
          </select>
        </div>

        {/* Jobs List */}
        <Card className="border-[#E5E7EB] shadow-sm rounded-3xl bg-white overflow-hidden">
          <CardHeader className="bg-white border-b border-[#E5E7EB] py-4 px-5 sm:px-6">
            <CardTitle className="flex items-center justify-between text-lg sm:text-xl font-extrabold text-[#1F2937]">
              <span>Listings <Badge variant="secondary" className="ml-2 bg-[#F5F6FA] text-[#1F2937] border-transparent font-bold">{total}</Badge></span>
              <span className="text-xs sm:text-sm font-semibold text-[#6B7280] bg-[#F5F6FA] px-3 py-1.5 rounded-lg border border-[#E5E7EB]">Page {page} of {totalPages}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col justify-center items-center py-20 space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#6C3EF4]" />
                <p className="text-[#6B7280] font-medium text-sm">Loading jobs...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="w-16 h-16 bg-[#F5F6FA] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E5E7EB]">
                  <Briefcase className="w-7 h-7 text-[#6B7280] opacity-60" />
                </div>
                <p className="text-lg font-extrabold text-[#1F2937]">No jobs found</p>
                <p className="text-sm text-[#6B7280] mt-1">Try adjusting your filters or search.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {filteredJobs.map(job => (
                  <div key={job.id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-5 sm:p-6 hover:bg-[#F5F6FA]/50 transition-colors group gap-5">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4 min-w-0 flex-1">
                      <div className="w-12 h-12 bg-[#F5F6FA] border border-[#E5E7EB] rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-white group-hover:border-[#6C3EF4]/30 group-hover:shadow-sm transition-all">
                        <Briefcase className="w-5 h-5 text-[#6C3EF4]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                          <h3 className="text-base sm:text-lg font-extrabold text-[#1F2937] truncate group-hover:text-[#6C3EF4] transition-colors">{job.title}</h3>
                          <Badge className={`border text-[10px] sm:text-xs px-2 py-0.5 shadow-sm ${JOB_STATUS_CLS[job.status] || ""}`}>{job.status}</Badge>
                          <Badge variant="outline" className="text-[10px] sm:text-xs px-2 py-0.5 text-[#6B7280] border-[#E5E7EB] bg-white font-semibold">{JOB_TYPE_LABELS[job.job_type] || job.job_type}</Badge>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-[#1F2937] flex items-center gap-1.5 mb-3">
                          <Building2 className="w-4 h-4 text-[#6C3EF4]" />{job.company_name}
                        </p>
                        <div className="flex flex-wrap gap-2.5 text-xs sm:text-sm font-semibold text-[#6B7280]">
                          <span className="flex items-center gap-1.5 bg-white border border-[#E5E7EB] px-2 py-1 rounded-md shadow-sm"><MapPin className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.location}</span>
                          <span className="flex items-center gap-1.5 bg-white border border-[#E5E7EB] px-2 py-1 rounded-md shadow-sm"><DollarSign className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.package}</span>
                          <span className="flex items-center gap-1.5 bg-white border border-[#E5E7EB] px-2 py-1 rounded-md shadow-sm"><Users className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.applicant_count} apps</span>
                          {job.deadline && <span className="flex items-center gap-1.5 bg-white border border-[#E5E7EB] px-2 py-1 rounded-md shadow-sm text-rose-600"><Calendar className="w-3.5 h-3.5" />Due {job.deadline}</span>}
                        </div>
                        
                        {/* Batch pills */}
                        <div className="mt-3.5">
                          {(job.allowed_batches?.length || 0) > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {job.allowed_batches.map(b => (
                                <Badge key={b.id} className="bg-[#6C3EF4]/10 text-[#6C3EF4] hover:bg-[#6C3EF4]/20 border border-[#6C3EF4]/20 text-[10px] sm:text-xs flex items-center gap-1 px-2 py-0.5 shadow-sm transition-colors rounded-md">
                                  <GraduationCap className="w-3 h-3" />{b.name}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] sm:text-xs font-bold text-amber-600 flex items-center gap-1.5 bg-amber-50 px-2 py-1 rounded-md border border-amber-200 inline-flex">
                              <GraduationCap className="w-3.5 h-3.5" /> Invisible (No Batches)
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row md:flex-col justify-end gap-2.5 flex-shrink-0 md:w-36">
                      <Button size="sm" onClick={() => openJob(job)}
                        className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white shadow-md transition-all font-bold gap-1.5 w-full h-9 rounded-xl">
                        <Eye className="w-3.5 h-3.5" /> View Apps
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1.5 border-[#E5E7EB] text-[#1F2937] hover:border-[#6C3EF4] hover:text-[#6C3EF4] transition-all font-bold w-full h-9 shadow-sm bg-white rounded-xl"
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
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E5E7EB] shadow-sm">
            <p className="text-sm font-medium text-[#6B7280]">Page <span className="font-extrabold text-[#1F2937]">{page}</span> of <span className="font-extrabold text-[#1F2937]">{totalPages}</span></p>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" disabled={page <= 1} onClick={() => { const np = page - 1; setPage(np); fetchJobs(np); }} className="flex-1 sm:flex-none border-[#E5E7EB] text-[#1F2937] font-bold hover:bg-[#F5F6FA] h-10 px-4 rounded-xl">Previous</Button>
              <Button variant="outline" disabled={page >= totalPages} onClick={() => { const np = page + 1; setPage(np); fetchJobs(np); }} className="flex-1 sm:flex-none border-[#E5E7EB] text-[#1F2937] font-bold hover:bg-[#F5F6FA] h-10 px-4 rounded-xl">Next</Button>
            </div>
          </div>
        )}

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
    </div>
  );
}
