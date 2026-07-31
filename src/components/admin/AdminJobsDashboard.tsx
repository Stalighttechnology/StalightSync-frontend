// src/pages/admin/AdminJobsDashboard.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Briefcase, Search, Building2, Users, CheckCircle2,
  Star, XCircle, Send, MapPin, DollarSign, Calendar,
  ArrowLeft, ChevronDown, ChevronUp, Mail, Eye,
  Loader2, RefreshCw, GraduationCap, Plus, Trash2,
  FileText, Award, Code, MessageSquare, ChevronLeft, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

// ── Types ──────────────────────────────────────────────────────────────────
interface BatchMin { id: number; name: string; }
interface Job {
  id: number; title: string; company_name: string; company: number;
  location: string; package: string; job_type: string;
  status: string; applicant_count: number; company_logo_url?: string;
  required_skills: string; created_at: string; deadline: string | null;
  allowed_batches: BatchMin[];
}
interface Application {
  resume_url?: string;
  id: number; student_name: string; student_email: string;
  student_skills: string | null; student_summary: string | null;
  student_education: string | null; student_work_experience: string | null;
  student_projects: string | null; student_certifications: string | null;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  applied_at: string; custom_answers: Record<string, string>;
  student?: any;
}
interface AppStats { total: number; applied: number; shortlisted: number; selected: number; rejected: number; }
interface GlobalStats { totalJobs: number; activeJobs: number; totalApplications: number; shortlisted: number; selected: number; applied: number; rejected: number; }
interface CompanyOption { id: number; name: string; email: string; }

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full-time", internship: "Internship",
  contract: "Contract",  part_time: "Part-time",
};
const STATUS_CFG = {
  applied:     { label: "Applied",     cls: "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/50",   icon: Send        },
  shortlisted: { label: "Shortlisted", cls: "bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 border-purple-200/50 dark:border-purple-900/50",      icon: Star        },
  selected:    { label: "Selected",    cls: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/50",   icon: CheckCircle2 },
  rejected:    { label: "Rejected",    cls: "bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/50",         icon: XCircle     },
} as const;
const JOB_STATUS_CLS: Record<string, string> = {
  active:   "bg-emerald-50 dark:bg-emerald-950/25 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40",
  inactive: "bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-355 border-zinc-200 dark:border-zinc-700",
  closed:   "bg-rose-50 dark:bg-rose-950/25 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40",
};

// ── Application Row (inside job detail) ────────────────────────────────────
// ── Application Row (inside job detail) ────────────────────────────────────
function AppRow({ app }: { app: Application }) {
  const [expanded, setExpanded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const cfg = STATUS_CFG[app.status] || STATUS_CFG.applied;
  const Icon = cfg.icon;
  
  const student = (app.student && typeof app.student === "object") ? app.student : {};
  const sName = app.student_name || student.student_name || student.name || 'Student';
  const sEmail = app.student_email || student.email || 'No email';
  const sPhoto = student.profile_picture_url || student.image;

  const rollNumber = student.roll_number || (app as any).roll_number;
  const branch = student.branch || (app as any).branch;
  const batchName = student.batch_name || (typeof student.batch === 'object' ? student.batch?.name : student.batch) || (app as any).batch_name;
  const cgpa = student.cgpa ?? (app as any).cgpa;
  const phone = student.phone || (app as any).phone;
  const resumeUrl = app.resume_url || student.resume_url;
  const tenth = student.tenth_percentage;
  const twelfth = student.twelfth_percentage;

  let rawSkills = app.student_skills || student.skills;
  const skills = Array.isArray(rawSkills) 
    ? rawSkills 
    : (typeof rawSkills === "string" ? rawSkills.split(",").map((s: string) => s.trim()).filter(Boolean) : []);

  const formatSec = (val: any) => {
    if (!val) return null;
    if (typeof val === "string") return val;
    if (Array.isArray(val)) {
      return val.map((item: any, i: number) => {
        if (typeof item === "string") return item;
        if (typeof item === "object" && item !== null) {
          const title = item.title || item.degree || item.company || item.name || `Item ${i+1}`;
          const desc = item.description || item.field || item.institution || item.summary || JSON.stringify(item);
          return `${title}: ${desc}`;
        }
        return String(item);
      }).join("\n\n");
    }
    if (typeof val === "object") return JSON.stringify(val, null, 2);
    return String(val);
  };

  const summaryVal = formatSec(app.student_summary || student.summary);
  const eduVal = formatSec(app.student_education || student.education);
  const expVal = formatSec(app.student_work_experience || student.work_experience);
  const projVal = formatSec(app.student_projects || student.projects);
  const certVal = formatSec(app.student_certifications || student.certifications);

  return (
    <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 backdrop-blur-md rounded-2xl hover:shadow-lg hover:border-purple-300 dark:hover:border-purple-900/60 transition-all duration-300 overflow-hidden group">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between p-4 sm:p-5 cursor-pointer gap-4 animate-fadeIn" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm bg-gradient-to-tr from-purple-500 to-indigo-600 overflow-hidden">
            {sPhoto && !imgError ? (
              <img src={sPhoto} alt={sName} className="w-full h-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <span className="text-base font-extrabold text-white">
                {sName?.[0]?.toUpperCase() || "?"}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-extrabold text-zinc-900 dark:text-zinc-100 group-hover:text-purple-600 transition-colors text-base truncate">{sName}</p>
              {rollNumber && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                  {rollNumber}
                </span>
              )}
              {cgpa && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  CGPA: {cgpa}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              <span className="flex items-center gap-1.5 truncate"><Mail className="w-3.5 h-3.5 text-zinc-400" />{sEmail}</span>
              {branch && <span className="truncate">· {branch}</span>}
              {batchName && <span className="truncate">· {batchName}</span>}
              {phone && <span className="truncate">· {phone}</span>}
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {skills.slice(0, 5).map((s: string) => (
                  <Badge key={s} variant="secondary" className="text-[10px] font-semibold bg-purple-50 dark:bg-purple-950/20 text-purple-750 dark:text-purple-300 hover:bg-purple-100 border border-purple-100/50 dark:border-purple-900/40 px-2 py-0.5 rounded-lg">
                    {s}
                  </Badge>
                ))}
                {skills.length > 5 && (
                  <Badge variant="secondary" className="text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-300 border-transparent px-2 py-0.5 rounded-lg">
                    +{skills.length - 5} more
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-end flex-wrap gap-2.5 sm:flex-shrink-0 sm:ml-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-100 dark:border-zinc-800 w-full sm:w-auto">
          {resumeUrl && (
            <a 
              href={resumeUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 text-xs font-bold border border-purple-200 dark:border-purple-800 transition-colors shadow-2xs"
            >
              <FileText className="w-3.5 h-3.5" /> Resume
            </a>
          )}
          <Badge className={`border text-xs flex items-center gap-1 px-3 py-1 ${cfg.cls} shadow-2xs whitespace-nowrap`}>
            <Icon className="w-3.5 h-3.5 flex-shrink-0" /><span className="font-bold tracking-wide truncate">{cfg.label}</span>
          </Badge>
          <Button size="sm" variant="ghost" className="h-8 px-2 text-xs font-bold text-purple-600 dark:text-purple-400 gap-1 hover:bg-purple-50 dark:hover:bg-purple-950/30">
            <span>{expanded ? "Hide Details" : "View Details"}</span>
            {expanded ? <ChevronUp className="w-4 h-4 text-purple-600" /> : <ChevronDown className="w-4 h-4 text-purple-600" />}
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-zinc-150 dark:border-zinc-800 p-5 bg-zinc-50/50 dark:bg-zinc-950/40 space-y-4 rounded-b-2xl">
          
          {/* Detailed Info Pills Header */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800 shadow-2xs">
            {rollNumber && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Roll Number</p>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">{rollNumber}</p>
              </div>
            )}
            {branch && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Branch</p>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">{branch}</p>
              </div>
            )}
            {batchName && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Batch</p>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">{batchName}</p>
              </div>
            )}
            {cgpa && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">CGPA</p>
                <p className="text-sm font-bold text-purple-600 dark:text-purple-400 mt-0.5">{cgpa}</p>
              </div>
            )}
            {tenth && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">10th Marks</p>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">{tenth}%</p>
              </div>
            )}
            {twelfth && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">12th Marks</p>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">{twelfth}%</p>
              </div>
            )}
            {phone && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Phone</p>
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">{phone}</p>
              </div>
            )}
            {resumeUrl && (
              <div>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Resume PDF</p>
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 mt-0.5">
                  <FileText className="w-3.5 h-3.5" /> Download File
                </a>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
            {[
              { label: "Summary",         val: summaryVal, icon: FileText,      color: "border-purple-500 bg-purple-500/5 text-purple-750 dark:text-purple-300" },
              { label: "Education",       val: eduVal,     icon: GraduationCap, color: "border-blue-500 bg-blue-500/5 text-blue-750 dark:text-blue-300" },
              { label: "Work Experience", val: expVal,     icon: Briefcase,     color: "border-indigo-500 bg-indigo-500/5 text-indigo-755 dark:text-indigo-300" },
              { label: "Projects",        val: projVal,    icon: Code,          color: "border-pink-500 bg-pink-500/5 text-pink-750 dark:text-pink-300" },
              { label: "Certifications",  val: certVal,    icon: Award,         color: "border-amber-500 bg-amber-500/5 text-amber-750 dark:text-amber-300" },
            ].filter(s => s.val).map(({ label, val, icon: SecIcon, color }) => (
              <div key={label} className={`bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200/65 dark:border-zinc-800 shadow-xs border-l-4 ${color}`}>
                <p className="text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-2 mb-2 opacity-90">
                  <SecIcon className="w-4 h-4" />
                  {label}
                </p>
                <p className="text-sm text-zinc-700 dark:text-zinc-355 whitespace-pre-line leading-relaxed font-medium">{val}</p>
              </div>
            ))}
          </div>

          {Object.keys(app.custom_answers || {}).length > 0 && (
            <div className="bg-white dark:bg-zinc-900 p-4 sm:p-4.5 rounded-xl border border-zinc-200/65 dark:border-zinc-800 shadow-xs border-l-4 border-emerald-500 bg-emerald-500/5 text-emerald-750 dark:text-emerald-355">
              <p className="text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-2 mb-2.5 opacity-90">
                <MessageSquare className="w-4 h-4" />
                Custom Answers
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(app.custom_answers).map(([k, v]) => (
                  <div key={k} className="bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-150 dark:border-zinc-850">
                    <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 mb-1">{k}</p>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 font-medium leading-relaxed">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 font-semibold pl-1 pt-1 border-t border-zinc-100 dark:border-zinc-800">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            <span>Applied on {new Date(app.applied_at).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
        </div>
      )}
    </div>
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
      <DialogContent className="w-[92vw] sm:max-w-md p-0 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <DialogHeader className="p-6 pb-4 border-b border-zinc-100 dark:border-zinc-800 flex-shrink-0">
          <DialogTitle className="flex items-center gap-3 text-xl font-black text-zinc-800 dark:text-zinc-100">
            <div className="p-2.5 bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 rounded-xl text-purple-600 dark:text-purple-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            Assign Batches
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-550 dark:text-zinc-400 mt-2 leading-relaxed">
            Control which student batches can view and apply for <span className="font-bold text-zinc-700 dark:text-zinc-200">"{job.title}"</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 custom-scrollbar bg-zinc-50/40 dark:bg-zinc-950/20">
          {/* Assigned batches */}
          <div>
            <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">Assigned Batches ({assigned.length})</p>
            {assigned.length === 0 ? (
              <div className="bg-zinc-50 dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 text-center">
                <p className="text-sm text-zinc-500 dark:text-zinc-450 italic font-medium">No batches assigned. Job is invisible to students.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {assigned.map(b => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl bg-purple-50 dark:bg-purple-950/25 border border-purple-100 dark:border-purple-900/40 pl-3 pr-1.5 py-1.5 shadow-2xs group hover:border-purple-300 dark:hover:border-purple-800/80 transition-all">
                    <span className="text-xs font-bold text-purple-750 dark:text-purple-350 mr-2 flex items-center gap-1.5">
                      {b.name}
                    </span>
                    <button disabled={saving}
                      className="text-purple-400 hover:text-white hover:bg-rose-500 p-1 rounded-lg transition-colors disabled:opacity-50"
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
            <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest mb-3">Available to Assign</p>
            {available.length === 0 ? (
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-8 text-center">
                <p className="text-sm text-zinc-500 dark:text-zinc-400 font-bold">All batches are assigned</p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Every eligible student batch has access to this job.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {available.map(b => (
                  <div key={b.id}
                    className="flex items-center justify-between rounded-2xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900 px-4 py-3 hover:border-purple-500/40 hover:shadow-sm cursor-pointer transition-all active:scale-[0.99] group"
                    onClick={() => !saving && addBatch(b)}>
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-zinc-200 group-hover:bg-purple-500 transition-colors"></div>
                      {b.name}
                    </span>
                    <button disabled={saving} className="text-purple-600 bg-purple-50 dark:bg-purple-950/20 group-hover:bg-purple-600 group-hover:text-white h-8 w-8 flex items-center justify-center rounded-xl transition-all disabled:opacity-50">
                      {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-850 flex-shrink-0">
          <Button className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-white h-11 rounded-xl font-bold shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all" onClick={() => onClose(assigned)}>Done</Button>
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
  const debouncedSearch = useDebounce(search, 400);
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
  const [appPage, setAppPage]         = useState(1);

  // Batch assign dialog
  const [assignJob, setAssignJob]     = useState<Job | null>(null);

  // Pipeline view
  const [showPipeline, setShowPipeline] = useState(false);

  // Local instant filtering of jobs while typing (case-insensitive, trimmed)
  const filteredJobs = useMemo(() => {
    const s = debouncedSearch.trim().toLowerCase();

    return jobs.filter((j) => {
      // 1) status filter
      if (statusFilter && statusFilter !== "all") {
        const today = new Date().toISOString().split("T")[0];
        const isClosedByDeadline = j.deadline && j.deadline < today;
        
        if (statusFilter === "applications_closed") {
          if (j.status !== "applications_closed" && !isClosedByDeadline) return false;
        } else if (statusFilter === "active") {
          if (j.status !== "active" || isClosedByDeadline) return false;
        } else {
          if (j.status !== statusFilter) return false;
        }
      }

      // 2) local search across title, company_name, location (case-insensitive)
      if (!s) return true;
      const inTitle = (j.title || "").toLowerCase().includes(s);
      const inCompany = (j.company_name || "").toLowerCase().includes(s);
      const inLocation = (j.location || "").toLowerCase().includes(s);
      const inSkills = (j.required_skills || "").toLowerCase().includes(s);
      return inTitle || inCompany || inLocation || inSkills;
    });
  }, [jobs, debouncedSearch, statusFilter]);

  const computedStats = useMemo(() => {
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter(j => j.status === "active").length;
    const totalApplications = jobs.reduce((sum, j) => sum + (j.applicant_count || 0), 0);
    return {
      totalJobs: stats?.totalJobs ?? totalJobs,
      activeJobs: stats?.activeJobs ?? activeJobs,
      totalApplications: stats?.totalApplications ?? totalApplications,
      shortlisted: stats?.shortlisted ?? 0
    };
  }, [stats, jobs]);

  const fetchJobs = (p = 1) => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), page_size: "10" });
    const trimmedDeb = (debouncedSearch || "").trim();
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

  useEffect(() => { setPage(1); fetchJobs(1); }, [debouncedSearch, statusFilter, companyFilter, batchFilter]);

  const openJob = (job: Job) => {
    setSelectedJob(job);
    setApps([]);
    setAppStats(null);
    setAppSearch("");
    setAppStatus("all");
    setAppPage(1);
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

  const filteredApps = useMemo(() => {
    let result = apps;
    if (appSearch) {
      const s = appSearch.toLowerCase();
      result = apps.filter(a => {
        const name = (a.student_name || a.student?.student_name || "").toLowerCase();
        const email = (a.student_email || a.student?.email || "").toLowerCase();
        return name.includes(s) || email.includes(s);
      });
    }
    return result;
  }, [apps, appSearch]);

  const appTotalPages = Math.ceil(filteredApps.length / 10) || 1;
  const paginatedApps = useMemo(() => {
    const start = (appPage - 1) * 10;
    return filteredApps.slice(start, start + 10);
  }, [filteredApps, appPage]);

  // ── Pipeline view ────────────────────────────────────────────────────────
  if (showPipeline) {
    const byCompany: Record<string, { name: string; jobs: Job[] }> = {};
    jobs.forEach(j => {
      if (!byCompany[j.company]) byCompany[j.company] = { name: j.company_name, jobs: [] };
      byCompany[j.company].jobs.push(j);
    });

    return (
      <div className="w-full space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pipeline View</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1.5 font-medium">Company-wise placement pipeline</p>
            </div>
            <Button variant="outline" onClick={() => setShowPipeline(false)} 
              className="w-full sm:w-auto gap-2 border-zinc-250 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850 rounded-xl h-11 px-5 font-bold hover:scale-[1.02] active:scale-[0.98] transition-all bg-transparent">
              <ArrowLeft className="w-4 h-4" /> Back to Jobs
            </Button>
          </div>

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
              {[
                { label: "Total Jobs",   value: stats.totalJobs,        icon: Briefcase,   bg: "bg-purple-50 dark:bg-purple-950/20",  color: "text-purple-650 dark:text-purple-400", border: "border-purple-100/50 dark:border-purple-900/30"   },
                { label: "Applications", value: stats.totalApplications, icon: Users,       bg: "bg-amber-50 dark:bg-amber-950/20",     color: "text-amber-600 dark:text-amber-400",  border: "border-amber-100/50 dark:border-amber-900/30"  },
                { label: "Shortlisted",  value: stats.shortlisted,       icon: Star,        bg: "bg-purple-50 dark:bg-purple-950/20",    color: "text-purple-600 dark:text-purple-400", border: "border-purple-100/50 dark:border-purple-900/30" },
                { label: "Selected",     value: stats.selected,          icon: CheckCircle2,bg: "bg-emerald-50 dark:bg-emerald-950/20",   color: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-100/50 dark:border-emerald-900/30"  },
              ].map(({ label, value, icon: Icon, bg, color, border }) => (
                <Card key={label} className="border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm rounded-2xl overflow-hidden bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                  <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className={`p-3.5 ${bg} ${border} border rounded-2xl`}><Icon className={`w-5.5 h-5.5 ${color}`} /></div>
                    <div>
                      <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{label}</p>
                      <p className="text-3xl font-black text-zinc-800 dark:text-zinc-100 mt-1">{value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Companies List */}
          <div className="space-y-6">
            {Object.entries(byCompany).map(([cId, { name, jobs: cJobs }]) => {
              const totalApps = cJobs.reduce((s, j) => s + j.applicant_count, 0);
              return (
                <Card key={cId} className="border-[#E5E7EB] shadow-sm rounded-2xl bg-white overflow-hidden">
                  <CardHeader className="pb-3 border-b border-[#E5E7EB] bg-[#F5F6FA]/30 px-4 sm:px-6">
                    <CardTitle className="flex flex-col sm:flex-row sm:items-center gap-3 text-lg text-[#1F2937]">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-[#E5E7EB] flex-shrink-0">
                          <Building2 className="w-5 h-5 text-[#6C3EF4]" />
                        </div>
                        <span className="font-bold truncate">{name}</span>
                      </div>
                      <Badge variant="secondary" className="sm:ml-auto w-fit bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 text-zinc-600 dark:text-zinc-350 px-3.5 py-1 font-bold text-xs shadow-2xs rounded-xl">
                        {cJobs.length} {cJobs.length === 1 ? 'job' : 'jobs'} · {totalApps} {totalApps === 1 ? 'applicant' : 'applicants'}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 sm:p-6 bg-transparent">
                    <div className="space-y-4">
                      {cJobs.map(job => (
                        <div key={job.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-[#E5E7EB] rounded-xl hover:border-[#6C3EF4]/30 hover:shadow-sm transition-all bg-white gap-4 min-w-0">
                          <div className="min-w-0 flex-1">
                            <p className="font-extrabold text-[#1F2937] text-[15px] truncate">{job.title}</p>
                            <p className="text-xs sm:text-sm text-[#6B7280] flex flex-wrap items-center gap-3 mt-2 font-medium">
                              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.location}</span>
                              <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-[#6C3EF4]" />{job.package}</span>
                            </p>
                          </div>
                          <div className="flex items-center justify-between md:justify-end flex-wrap md:flex-nowrap gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-zinc-100 dark:border-zinc-850">
                            <div className="flex items-center gap-2">
                              <Badge className={`border text-[10px] font-extrabold uppercase px-2.5 py-0.5 tracking-wider rounded-lg ${JOB_STATUS_CLS[job.status] || ""}`}>{job.status}</Badge>
                              <Badge variant="secondary" className="text-[10px] font-bold px-2.5 py-0.5 bg-purple-50/50 dark:bg-purple-950/20 text-purple-650 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30 rounded-lg flex items-center gap-1"><Users className="w-3 h-3 text-purple-500" />{job.applicant_count}</Badge>
                            </div>
                            <Button size="sm" variant="outline" className="h-9 px-4 text-xs font-bold border-purple-550 dark:border-purple-800/80 text-purple-600 dark:text-purple-400 hover:bg-purple-600 hover:text-white dark:hover:bg-purple-600 dark:hover:text-white transition-all rounded-xl hover:scale-[1.02] active:scale-[0.98] w-full md:w-auto mt-2 md:mt-0 bg-transparent"
                              onClick={() => { setShowPipeline(false); openJob(job); }}>
                              <Eye className="w-3.5 h-3.5 mr-1.5" /> View Applications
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
              <Card className="border-dashed border-zinc-200 dark:border-zinc-800 bg-transparent shadow-none"><CardContent className="py-20 text-center text-zinc-500 dark:text-zinc-400">
                <div className="w-20 h-20 bg-white dark:bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-zinc-200 dark:border-zinc-800">
                  <Building2 className="w-9 h-9 text-purple-600 opacity-40 dark:text-purple-400" />
                </div>
                <p className="font-extrabold text-xl text-zinc-800 dark:text-zinc-150">No pipeline data</p>
                <p className="text-sm text-zinc-400 dark:text-zinc-500 mt-2">There are currently no active placement pipelines to display.</p>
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
          
          {/* Header Card */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
              <Button variant="outline" onClick={() => setSelectedJob(null)} 
                className="h-10 px-4 gap-2 border-zinc-250 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850 rounded-xl flex-shrink-0 w-full sm:w-auto font-bold bg-transparent hover:scale-[1.02] active:scale-[0.98] transition-all">
                <ArrowLeft className="w-4 h-4" /> <span className="sm:inline">Back</span>
              </Button>
              <div className="w-full border-t border-zinc-150 dark:border-zinc-800 sm:hidden pt-4 mt-2" />
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
                  {selectedJob.company_logo_url ? (
                    <img src={selectedJob.company_logo_url} alt={selectedJob.company_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-500/10 to-indigo-500/20 text-purple-655 font-extrabold text-xl flex items-center justify-center dark:from-purple-950/30 dark:to-indigo-950/20 dark:text-purple-400">
                      {selectedJob.company_name ? selectedJob.company_name.charAt(0).toUpperCase() : <Briefcase className="w-6 h-6 text-purple-600" />}
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-zinc-850 dark:text-zinc-100 leading-tight tracking-tight">{selectedJob.title}</h2>
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                    <span className="flex items-center gap-1.5 font-bold text-purple-600 dark:text-purple-400">{selectedJob.company_name}</span>
                    <span className="text-zinc-350 dark:text-zinc-700 hidden sm:inline">•</span> 
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-400" /> {selectedJob.location}</span>
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto pt-4 md:pt-0 border-t border-zinc-100 dark:border-zinc-850 md:border-t-0">
              <div className="flex gap-2">
                <Badge className={`border px-3 py-1 text-xs font-extrabold uppercase tracking-wide rounded-lg shadow-2xs ${JOB_STATUS_CLS[selectedJob.status] || ""}`}>{selectedJob.status}</Badge>
                <Badge variant="secondary" className="px-3 py-1 text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-350 border border-zinc-200 dark:border-zinc-750 shadow-2xs rounded-lg">{JOB_TYPE_LABELS[selectedJob.job_type] || selectedJob.job_type}</Badge>
              </div>
              <Button variant="outline" className="h-10 gap-2 border-zinc-250 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-purple-400 hover:text-purple-600 dark:hover:border-purple-700 dark:hover:text-purple-400 rounded-xl w-full sm:w-auto shadow-sm font-bold text-sm bg-transparent hover:scale-[1.02] active:scale-[0.98] transition-all"
                onClick={() => setAssignJob(selectedJob)}>
                <GraduationCap className="w-4 h-4 text-purple-500" /> Allowed Batches ({selectedJob.allowed_batches?.length || 0})
              </Button>
            </div>
          </div>
          {/* App stats */}
          <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
            {(Object.entries(STATUS_CFG) as [keyof typeof STATUS_CFG, typeof STATUS_CFG[keyof typeof STATUS_CFG]][]).map(([key, cfg]) => {
              const Icon = cfg.icon;
              const isActive = appStatus === key;
              const countVal = (() => {
                const counts = { total: apps.length, applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
                apps.forEach(a => {
                  const st = (a.status || "applied").toLowerCase();
                  if (st === "applied" || st === "pending") counts.applied++;
                  else if (st === "shortlisted" || st === "interview_scheduled") counts.shortlisted++;
                  else if (st === "selected" || st.startsWith("offer")) counts.selected++;
                  else if (st === "rejected" || st === "auto_closed") counts.rejected++;
                  else counts.applied++;
                });
                return counts[key as keyof typeof counts] ?? 0;
              })();

              const leftBarColor = {
                applied: "from-amber-500 to-amber-605",
                shortlisted: "from-purple-500 to-purple-605",
                selected: "from-emerald-500 to-emerald-605",
                rejected: "from-rose-500 to-rose-605",
              }[key] || "from-purple-500 to-purple-605";

              return (
                <Card key={key}
                  className={`cursor-pointer transition-all duration-300 border rounded-2xl overflow-hidden shadow-sm bg-white dark:bg-zinc-900/60 hover:shadow-md hover:-translate-y-0.5 relative backdrop-blur-md ${
                    isActive 
                      ? "border-purple-600 dark:border-purple-500 scale-[1.01] shadow-purple-500/5 ring-1 ring-purple-600/30" 
                      : "border-slate-200/60 dark:border-slate-800/80 hover:border-purple-400/40"
                  }`}
                  onClick={() => {
                    const ns = isActive ? "all" : key;
                    setAppStatus(ns);
                    setAppPage(1);
                    loadApps(selectedJob.id, ns, appSearch);
                  }}>
                  {/* Left accent indicator bar */}
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-[4px] rounded-r-lg bg-gradient-to-b ${leftBarColor}`}
                  />
                  
                  <CardContent className="p-4 pl-6 flex flex-row items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className={`text-[9.5px] font-extrabold uppercase tracking-widest ${isActive ? "text-purple-600 dark:text-purple-400" : "text-zinc-400 dark:text-zinc-500"}`}>{cfg.label}</p>
                      <p className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 mt-1 leading-none">
                        {countVal}
                      </p>
                    </div>
                    <div className={`p-2 rounded-xl shadow-2xs border ${cfg.cls}`}><Icon className="w-4 h-4" /></div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {/* Allowed batches */}
          {(selectedJob.allowed_batches?.length || 0) > 0 && (
            <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md p-3 px-4.5 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm flex flex-col sm:flex-row gap-3.5 sm:items-center">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-550 font-bold uppercase tracking-widest flex-shrink-0">Visible to:</span>
              <div className="flex flex-wrap gap-2">
                {selectedJob.allowed_batches.map(b => (
                  <Badge key={b.id} className="bg-purple-50/50 dark:bg-purple-950/20 text-purple-650 dark:text-purple-300 hover:bg-purple-100 border border-purple-100 dark:border-purple-900/30 text-[10.5px] flex items-center gap-1.5 px-3 py-0.5 shadow-2xs transition-colors rounded-xl font-bold">
                    <GraduationCap className="w-3.5 h-3.5" />{b.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
 
          {/* Applications Section */}
          <Card className="border-zinc-200/50 dark:border-zinc-800/50 shadow-sm rounded-3xl bg-white dark:bg-zinc-900 overflow-hidden">
            <CardHeader className="bg-zinc-50/40 dark:bg-zinc-950/10 border-b border-zinc-100 dark:border-zinc-850 pb-4 px-5 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle className="text-lg font-black text-zinc-850 dark:text-zinc-100 tracking-tight">
                  Applicants <span className="text-zinc-400 dark:text-zinc-500 font-medium text-base ml-1.5">({appStats?.total || 0})</span>
                </CardTitle>
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                  <Input 
                    value={appSearch}
                    onChange={e => { setAppSearch(e.target.value); setAppPage(1); loadApps(selectedJob.id, appStatus, e.target.value); }}
                    placeholder="Search candidate name or email..." 
                    className="pl-10 pr-10 h-10 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-zinc-850 dark:text-zinc-100 shadow-2xs text-sm" 
                  />
                  {appSearch && (
                    <button
                      onClick={() => { setAppSearch(""); setAppPage(1); loadApps(selectedJob.id, appStatus, ""); }}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-650 transition-colors p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      aria-label="Clear search"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {appLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3.5">
                  <Loader2 className="w-9 h-9 animate-spin text-purple-600" />
                  <p className="text-zinc-500 dark:text-zinc-400 font-bold text-sm">Loading applicants...</p>
                </div>
              ) : filteredApps.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-zinc-50 dark:bg-zinc-950 rounded-full flex items-center justify-center mx-auto mb-5 border border-zinc-150 dark:border-zinc-850 shadow-2xs">
                    <Users className="w-8 h-8 text-purple-600 opacity-50 dark:text-purple-400" />
                  </div>
                  <p className="text-lg font-extrabold text-zinc-800 dark:text-zinc-200">{apps.length === 0 ? "No applications yet" : "No applicants found"}</p>
                  <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1.5 max-w-sm mx-auto">{apps.length === 0 ? "When students apply to this job listing, they will appear here." : "Try adjusting your search query or applicant status filter."}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-3 min-w-0">
                    {paginatedApps.map(app => (
                      <AppRow key={app.id} app={app} />
                    ))}
                  </div>
                  {appTotalPages > 1 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-50/50 dark:bg-zinc-950/50 p-3 mt-4 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50">
                      <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500">Page <span className="font-extrabold text-zinc-700 dark:text-zinc-200">{appPage}</span> of <span className="font-extrabold text-zinc-700 dark:text-zinc-200">{appTotalPages}</span></p>
                      <div className="flex gap-2">
                        <Button variant="outline" disabled={appPage <= 1} onClick={() => setAppPage(p => p - 1)} className="h-8 px-3 rounded-lg text-xs font-bold bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">Previous</Button>
                        <Button variant="outline" disabled={appPage >= appTotalPages} onClick={() => setAppPage(p => p + 1)} className="h-8 px-3 rounded-lg text-xs font-bold bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">Next</Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
      </div>
    );
  }
  return (
    <div className="w-full space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Jobs Dashboard</h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-2 text-xs sm:text-sm font-semibold">Monitor all listings, applications, and placement pipeline</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
            <Button className="w-full sm:w-auto gap-2 h-10 px-5 bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-purple-500/25 transition-all rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98]" 
              onClick={() => fetchJobs(page)} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>
        </div>

        {/* Global Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Jobs",     value: computedStats.totalJobs,         icon: Briefcase,   theme: "purple" as const, subtext: "Listed opportunities" },
            { label: "Applications",   value: computedStats.totalApplications, icon: Users,       theme: "blue" as const,   subtext: "Total submissions" },
            { label: "Active Jobs",    value: computedStats.activeJobs,        icon: CheckCircle2,theme: "emerald" as const,subtext: "Live openings" },
            { label: "Shortlisted",    value: computedStats.shortlisted,       icon: Star,        theme: "orange" as const, subtext: "Selected candidates" },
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
                className={`relative rounded-2xl border ${cfg.bg} ${cfg.border}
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

        {/* Filters Panel */}
        <div className="bg-white dark:bg-zinc-900 p-3.5 px-4 rounded-2xl shadow-sm border border-zinc-200/50 dark:border-zinc-800/50 grid grid-cols-12 gap-3 items-center">
          <div className="relative col-span-12 lg:col-span-4 xl:col-span-6">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <Input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Search by job title, company or location..." 
              className="pl-10 pr-10 h-10 bg-zinc-50/50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-zinc-800 dark:text-zinc-100 text-sm font-medium shadow-2xs w-full" 
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-650 transition-colors p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850"
                aria-label="Clear search"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="w-full col-span-12 sm:col-span-4 lg:col-span-2 xl:col-span-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-bold text-zinc-750 dark:text-zinc-300 hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 transition-all outline-none cursor-pointer">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="applications_closed">Applications Closed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full col-span-12 sm:col-span-4 lg:col-span-3 xl:col-span-2">
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger className="h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-bold text-zinc-750 dark:text-zinc-300 hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 transition-all outline-none cursor-pointer">
                <SelectValue placeholder="All Companies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Companies</SelectItem>
                {companies.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full col-span-12 sm:col-span-4 lg:col-span-3 xl:col-span-2">
            <Select value={batchFilter} onValueChange={setBatchFilter}>
              <SelectTrigger className="h-10 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-bold text-zinc-750 dark:text-zinc-300 hover:border-purple-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/25 transition-all outline-none cursor-pointer">
                <SelectValue placeholder="All Batches" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Batches</SelectItem>
                {batches.map(b => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Jobs List */}
        <Card className="border-zinc-200/50 dark:border-zinc-800/50 shadow-sm rounded-2xl bg-white dark:bg-zinc-900 overflow-hidden">
          <CardHeader className="bg-white dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-850 py-5 px-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg font-black text-zinc-855 dark:text-zinc-100 tracking-tight flex items-center gap-3">
                  Existing Listings
                  <Badge variant="secondary" className="bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-purple-900/30 font-extrabold text-xs py-0.5 px-2.5 shadow-2xs rounded-full">
                    Total: {total}
                  </Badge>
                </CardTitle>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 font-semibold">Manage, review, or view applications for all job listings</p>
              </div>
              <span className="text-xs font-extrabold text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-150 dark:border-zinc-850 shadow-2xs w-fit sm:self-center">
                Page {page} of {totalPages}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col justify-center items-center py-20 space-y-3.5">
                <Loader2 className="w-10 h-10 animate-spin text-purple-650" />
                <p className="text-zinc-500 dark:text-zinc-400 font-bold text-sm">Loading jobs...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-20 px-6">
                <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-950 rounded-full flex items-center justify-center mx-auto mb-4 border border-zinc-150 dark:border-zinc-850 shadow-2xs">
                  <Briefcase className="w-8 h-8 text-purple-600 opacity-50 dark:text-purple-400" />
                </div>
                <p className="text-lg font-extrabold text-zinc-800 dark:text-zinc-200">No jobs listed yet</p>
                <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-1.5 max-w-sm mx-auto">When company job openings are active, they will appear here.</p>
              </div>
            ) : (
              <div className="p-4 sm:p-6 space-y-4">
                {filteredJobs.map(job => {
                  const typeLabel = JOB_TYPE_LABELS[job.job_type] || job.job_type;
                  
                  const metaParts = [];
                  if (job.location) metaParts.push(job.location);
                  if (job.package) metaParts.push(job.package);
                  if (typeLabel) metaParts.push(typeLabel);
                  if (job.deadline) metaParts.push(`Deadline: ${job.deadline}`);
                  const metadataStr = metaParts.join(' • ');

                  return (
                    <div key={job.id} className="flex flex-col xl:flex-row xl:items-center justify-between p-5 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80 rounded-2xl gap-5 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-900/50 hover:-translate-y-0.5 transition-all duration-300 group">
                      {/* Job & Company */}
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <div className="w-14 h-14 border border-zinc-200 dark:border-zinc-800 rounded-2xl flex items-center justify-center flex-shrink-0 bg-white dark:bg-zinc-950 overflow-hidden shadow-2xs">
                          {job.company_logo_url ? (
                            <img src={job.company_logo_url} alt={job.company_name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-purple-500/10 to-indigo-500/10 text-purple-655 dark:text-purple-400 font-extrabold text-xl flex items-center justify-center">
                              {job.company_name ? job.company_name.charAt(0).toUpperCase() : <Building2 className="w-6 h-6" />}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-extrabold text-zinc-850 dark:text-zinc-100 group-hover:text-[#6C3EF4] transition-colors truncate max-w-[400px] text-[16px] leading-snug">{job.title}</h3>
                          <p className="text-sm text-zinc-600 dark:text-zinc-300 font-semibold mt-1 truncate">
                            {job.company_name}
                          </p>
                          <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-2 truncate font-medium">
                            {metadataStr}
                          </p>
                        </div>
                      </div>

                      {/* Status & Applicants & Actions */}
                      <div className="flex items-center justify-between xl:justify-end gap-8 pt-4 xl:pt-0 border-t xl:border-t-0 border-zinc-100 dark:border-zinc-800 w-full xl:w-auto">
                        <div className="flex items-center gap-6">
                          {/* Applicants */}
                          <div className="flex flex-col items-center min-w-[70px]">
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mb-1">Applicants</span>
                            <span className="text-[14px] font-bold text-zinc-800 dark:text-zinc-200 leading-none">
                              {job.applicant_count}
                            </span>
                          </div>

                          {/* Status */}
                          <div className="flex flex-col items-center min-w-[70px]">
                            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium mb-1">Status</span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border ${
                              job.status === 'active' 
                                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 border-emerald-250 dark:border-emerald-900/50' 
                                : job.status === 'inactive'
                                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-455 border-zinc-200 dark:border-zinc-700'
                                : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-455 border-rose-250 dark:border-rose-900/50'
                            }`}>
                              {job.status}
                            </span>
                          </div>
                        </div>

                        {/* Button */}
                        <Button 
                          onClick={() => openJob(job)}
                          className="bg-purple-600 hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/10 active:scale-95 text-white font-bold transition-all rounded-xl text-xs h-9 px-4 inline-flex items-center shadow-2xs"
                        >
                          View Applications
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {totalPages >= 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md p-3.5 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500">Page <span className="font-extrabold text-zinc-700 dark:text-zinc-200">{page}</span> of <span className="font-extrabold text-zinc-700 dark:text-zinc-200">{totalPages}</span></p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 w-full sm:w-auto justify-center sm:justify-end">
                <Button variant="outline" disabled={page <= 1} onClick={() => { const np = page - 1; setPage(np); fetchJobs(np); }} 
                  className="h-8 px-2.5 rounded-lg border-zinc-250 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-300 bg-transparent">
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <Button
                    key={n}
                    variant={n === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => { setPage(n); fetchJobs(n); }}
                    className={`w-8 h-8 p-0 rounded-lg text-xs font-bold ${n === page ? "bg-purple-600 text-white hover:bg-purple-700 border-transparent" : "border-zinc-250 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 bg-transparent"}`}
                  >
                    {n}
                  </Button>
                ))}
                <Button variant="outline" disabled={page >= totalPages} onClick={() => { const np = page + 1; setPage(np); fetchJobs(np); }} 
                  className="h-8 px-2.5 rounded-lg border-zinc-250 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-300 bg-transparent">
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
  );
}
