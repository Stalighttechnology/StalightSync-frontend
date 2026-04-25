// src/pages/company/Jobs.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Briefcase, Search, MapPin, DollarSign, Calendar, Users, Star, XCircle,
  CheckCircle2, Send, Eye, ChevronDown, ChevronUp, Mail, Code2, BookOpen,
  Award, GraduationCap, Clock, Download, Loader2, Plus, Edit, Trash2,
  Target, Building2, FilterX
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface Job {
  id: number;
  title: string;
  description: string;
  job_type: string;
  location: string;
  package: string;
  required_skills: string;
  eligibility: string;
  selection_process: string;
  deadline: string;
  status: "active" | "inactive" | "closed";
  company_name: string;
  applicant_count: number;
  shortlisted_count?: number;
  selected_count?: number;
  rejected_count?: number;
  allowed_batches: { id: number; name: string }[];
  created_at: string;
}

interface Application {
  id: number;
  job: number;
  job_title: string;
  student: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  student_summary: string | null;
  student_education: string | null;
  student_work_experience: string | null;
  student_projects: string | null;
  student_certifications: string | null;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  custom_answers: Record<string, string>;
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
}

interface Stats {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  shortlisted: number;
  selected: number;
  applied: number;
  rejected: number;
}

interface JobFormState {
  title: string;
  description: string;
  job_type: string;
  location: string;
  package: string;
  required_skills: string;
  eligibility: string;
  selection_process: string;
  deadline: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full-time",
  internship: "Internship",
  contract: "Contract",
  part_time: "Part-time",
};

const JOB_TYPE_COLORS: Record<string, string> = {
  full_time:  "bg-violet-50 text-violet-700 border border-violet-200",
  internship: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  contract:   "bg-amber-50 text-amber-700 border border-amber-200",
  part_time:  "bg-cyan-50 text-cyan-700 border border-cyan-200",
};

const STATUS_CFG = {
  applied:     { label: "Applied",     cls: "bg-amber-50 text-amber-700 border border-amber-200"     },
  shortlisted: { label: "Shortlisted", cls: "bg-violet-50 text-violet-700 border border-violet-200"  },
  rejected:    { label: "Rejected",    cls: "bg-red-50 text-red-600 border border-red-200"            },
  selected:    { label: "Selected",    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200"},
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function ProfileModal({ app, onClose }: { app: Application; onClose: () => void }) {
  const skills = app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border-0 shadow-2xl p-0">
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-6 rounded-t-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-white">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-white font-bold text-lg border border-white/30">
                {app.student_name[0]?.toUpperCase() || "?"}
              </div>
              <div>
                <p className="text-white font-semibold text-lg">{app.student_name}</p>
                <p className="text-violet-200 text-sm flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" /> {app.student_email}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-5">
          {skills.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Code2 className="w-3.5 h-3.5 text-violet-400" /> Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s} className="bg-violet-50 text-violet-700 border border-violet-200 text-xs px-2.5 py-1 rounded-md font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {[
            { label: "Summary",         value: app.student_summary,         icon: BookOpen      },
            { label: "Education",       value: app.student_education,       icon: GraduationCap },
            { label: "Work Experience", value: app.student_work_experience, icon: Briefcase     },
            { label: "Projects",        value: app.student_projects,        icon: Code2         },
            { label: "Certifications",  value: app.student_certifications,  icon: Award         },
          ]
            .filter((s) => s.value)
            .map(({ label, value, icon: Icon }) => (
              <div key={label}>
                <div className="h-px bg-gray-100 mb-4" />
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Icon className="w-3.5 h-3.5 text-violet-400" /> {label}
                </p>
                <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{value}</p>
              </div>
            ))}

          {Object.keys(app.custom_answers || {}).length > 0 && (
            <div>
              <div className="h-px bg-gray-100 mb-4" />
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Custom Answers
              </p>
              {Object.entries(app.custom_answers).map(([k, v]) => (
                <div key={k} className="mb-3">
                  <p className="text-xs text-gray-400 font-medium">{k}</p>
                  <p className="text-sm text-gray-700 mt-0.5">{v}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InterviewDialog({
  app,
  onClose,
  onSend,
}: {
  app: Application;
  onClose: () => void;
  onSend: (details: { date: string; time: string; location: string; message: string }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    date: app.interview_date || "",
    time: app.interview_time || "",
    location: app.interview_location || "",
    message: app.interview_message || "",
  });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedDateTime = new Date(`${form.date}T${form.time}`);
    const now = new Date();
    if (selectedDateTime < now) {
      toast.error("Interview cannot be scheduled in the past");
      return;
    }
    setSending(true);
    try {
      await onSend(form);
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-2xl border-0 shadow-2xl p-0">
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-5 rounded-t-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Calendar className="w-5 h-5" /> Schedule Interview
            </DialogTitle>
            <DialogDescription className="text-violet-200 text-sm mt-0.5">
              For {app.student_name}
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Date *</Label>
              <Input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Time *</Label>
              <Input
                type="time"
                required
                min={
                  form.date === new Date().toISOString().split("T")[0]
                    ? new Date(Date.now() + 60000).toTimeString().slice(0, 5)
                    : undefined
                }
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Location *</Label>
            <Input
              required
              value={form.location}
              placeholder="Google Meet / Office"
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Message</Label>
            <Textarea
              rows={3}
              value={form.message}
              className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
              placeholder="Additional instructions..."
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={sending}
              className="flex-1 h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.02] hover:shadow-md text-white rounded-xl gap-2 transition-all duration-200"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send Details
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function CompanyJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalJobs: 0, activeJobs: 0, totalApplications: 0,
    shortlisted: 0, selected: 0, applied: 0, rejected: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [expandedJob, setExpandedJob] = useState<number | null>(null);
  const [loadingApps, setLoadingApps] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const [profileApp, setProfileApp] = useState<Application | null>(null);
  const [interviewApp, setInterviewApp] = useState<Application | null>(null);
  const [exporting, setExporting] = useState(false);
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [creatingJob, setCreatingJob] = useState(false);
  const [jobForm, setJobForm] = useState<JobFormState>({
    title: "", description: "", job_type: "full_time",
    location: "", package: "", required_skills: "",
    eligibility: "", selection_process: "", deadline: "",
  });

  const fetchJobs = () => {
    setLoading(true);
    API.get("/company/jobs/")
      .then((res) => {
        setJobs(res.data.jobs || []);
        const jobsData = res.data.jobs || [];
        setStats({
          totalJobs: jobsData.length,
          activeJobs: jobsData.filter((j: Job) => j.status === "active").length,
          totalApplications: jobsData.reduce((sum: number, j: Job) => sum + (j.applicant_count || 0), 0),
          shortlisted: jobsData.reduce((sum: number, j: Job) => sum + (j.shortlisted_count || 0), 0),
          selected: jobsData.reduce((sum: number, j: Job) => sum + (j.selected_count || 0), 0),
          applied: jobsData.reduce((sum: number, j: Job) => sum + (j.applicant_count || 0) - (j.shortlisted_count || 0) - (j.rejected_count || 0) - (j.selected_count || 0), 0),
          rejected: jobsData.reduce((sum: number, j: Job) => sum + (j.rejected_count || 0), 0),
        });
      })
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchJobs(); }, []);

  const fetchApplicationsForJob = (jobId: number) => {
    if (expandedJob === jobId) { setExpandedJob(null); return; }
    setExpandedJob(jobId);
    setLoadingApps(true);
    API.get(`/job-applications/?job_id=${jobId}`)
      .then((res) => setApplications(res.data.applications || []))
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoadingApps(false));
  };

  const updateStatus = async (appId: number, newStatus: "shortlisted" | "rejected" | "selected") => {
    setUpdating(appId);
    try {
      await API.post(`/job-applications/${appId}/status/`, { status: newStatus });
      toast.success(`Candidate ${newStatus}`);
      setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a)));
      fetchJobs();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Update failed");
    } finally {
      setUpdating(null);
    }
  };

  const sendInterview = async (details: { date: string; time: string; location: string; message: string }) => {
    if (!interviewApp) return;
    try {
      await API.post(`/job-applications/${interviewApp.id}/interview/`, details);
      toast.success("Interview details sent!");
      setApplications((prev) =>
        prev.map((a) =>
          a.id === interviewApp.id
            ? { ...a, interview_date: details.date, interview_time: details.time, interview_location: details.location, interview_message: details.message }
            : a
        )
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to send interview details");
    }
  };

  const handleViewProfile = async (app: Application) => {
    try {
      const res = await API.get(`/company/job-applications/${app.id}/student-profile/`);
      const raw = res.data || {};
      if (raw.user || raw.student_profile) {
        const u = raw.user || {};
        const sp = raw.student_profile || {};
        const toText = (v: any) => {
          if (v === null || v === undefined) return "";
          if (Array.isArray(v)) return v.join("\n\n");
          if (typeof v === "object") return JSON.stringify(v, null, 2);
          return String(v);
        };
        const skillsArr: string[] = Array.isArray(u.skills) ? u.skills
          : typeof u.skills === "string" && u.skills.trim() ? u.skills.split(",").map((s: string) => s.trim()).filter(Boolean)
          : Array.isArray(sp.skills) ? sp.skills
          : typeof sp.skills === "string" && sp.skills.trim() ? sp.skills.split(",").map((s: string) => s.trim()).filter(Boolean)
          : [];
        const mergedApp: Application = {
          ...app,
          student_name: (u.first_name || u.name || u.username || "") + (u.last_name ? ` ${u.last_name}` : "") || app.student_name,
          student_email: u.email || u.username || app.student_email,
          student_skills: skillsArr.join(", ") || app.student_skills,
          student_summary: toText(u.summary || sp.summary || app.student_summary),
          student_education: toText(sp.education || u.education || app.student_education),
          student_work_experience: toText(sp.work_experience || u.work_experience || app.student_work_experience),
          student_projects: toText(sp.projects || u.projects || app.student_projects),
          student_certifications: toText(sp.certifications || u.certifications || app.student_certifications),
          custom_answers: (raw.application && raw.application.custom_answers) || app.custom_answers,
        };
        setProfileApp(mergedApp);
        return;
      }
      setProfileApp(app);
    } catch (err) {
      console.error("Failed to fetch company student profile", err);
      toast.error("Could not load full student profile");
      setProfileApp(app);
    }
  };

  const exportApplicants = () => {
    if (!expandedJob) { toast.error("Please select a job first"); return; }
    setExporting(true);
    const job = jobs.find((j) => j.id === expandedJob);
    if (!job) return;
    const headers = ["Name", "Email", "Skills", "Status", "Applied Date"];
    const rows = applications.map((app) => [
      app.student_name, app.student_email, app.student_skills || "",
      STATUS_CFG[app.status].label, new Date(app.applied_at).toLocaleDateString(),
    ]);
    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${job.title.replace(/\s+/g, "_")}_applicants.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Applicants exported!");
    setExporting(false);
  };

  const filtered = jobs.filter((j) => {
    const matchSearch = !search || j.title.toLowerCase().includes(search.toLowerCase()) || j.required_skills.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || j.status === statusFilter;
    const matchType = typeFilter === "all" || j.job_type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const updateJobForm = (key: keyof JobFormState, value: string) => setJobForm((prev) => ({ ...prev, [key]: value }));
  const resetJobForm = () => setJobForm({ title: "", description: "", job_type: "full_time", location: "", package: "", required_skills: "", eligibility: "", selection_process: "", deadline: "" });

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    if (!jobForm.deadline) { toast.error("Application deadline is required"); return; }
    if (jobForm.deadline < today) { toast.error("Deadline cannot be in the past"); return; }
    setCreatingJob(true);
    try {
      await API.post("/company/jobs/", { ...jobForm, status: "active" });
      toast.success("Job created successfully");
      setShowCreateJob(false);
      resetJobForm();
      fetchJobs();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to create job");
    } finally {
      setCreatingJob(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 px-6 py-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Jobs & Applications</h2>
          <p className="text-gray-500 text-sm mt-0.5">Manage your job postings and recruitment pipeline</p>
        </div>
        <Button
          className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.03] hover:shadow-md text-white px-4 py-2 rounded-xl gap-2 transition-all duration-200"
          onClick={() => setShowCreateJob(true)}
        >
          <Plus className="w-4 h-4" /> Post New Job
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: "Total Jobs",    value: stats.totalJobs,         icon: Briefcase,   iconBg: "bg-violet-100",  color: "text-violet-600"  },
          { label: "Active Jobs",   value: stats.activeJobs,        icon: CheckCircle2,iconBg: "bg-emerald-100", color: "text-emerald-600" },
          { label: "Total Apps",    value: stats.totalApplications, icon: Users,       iconBg: "bg-blue-100",    color: "text-blue-600"    },
          { label: "Applied",       value: stats.applied,           icon: Send,        iconBg: "bg-amber-100",   color: "text-amber-600"   },
          { label: "Shortlisted",   value: stats.shortlisted,       icon: Star,        iconBg: "bg-indigo-100",  color: "text-indigo-600"  },
          { label: "Selected",      value: stats.selected,          icon: CheckCircle2,iconBg: "bg-emerald-100", color: "text-emerald-600" },
          { label: "Rejected",      value: stats.rejected,          icon: XCircle,     iconBg: "bg-red-100",     color: "text-red-500"     },
        ].map(({ label, value, icon: Icon, iconBg, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
            <div className={`p-2 ${iconBg} rounded-lg w-fit mb-2`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <p className="text-xs text-gray-500 font-medium">{label}</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs..."
            className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
        >
          <option value="all">All Types</option>
          {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        {(search || statusFilter !== "all" || typeFilter !== "all") && (
          <Button
            variant="outline"
            size="sm"
            className="h-10 gap-2 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
            onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); }}
          >
            <FilterX className="w-4 h-4" /> Clear
          </Button>
        )}
      </div>

      {/* Jobs List */}
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-base font-semibold text-gray-900">Your Job Postings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center h-36">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Briefcase className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-gray-500">No jobs found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {filtered.map((job) => {
                const isExpanded = expandedJob === job.id;
                const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
                const jobApps = applications.filter((a) => a.job === job.id);

                return (
                  <div key={job.id}>
                    {/* Job Row */}
                    <div className="p-5 hover:bg-gray-50 transition-colors duration-150">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className="p-2.5 bg-violet-100 rounded-xl flex-shrink-0 mt-0.5">
                            <Briefcase className="w-4 h-4 text-violet-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <h3 className="font-semibold text-gray-900">{job.title}</h3>
                              <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${JOB_TYPE_COLORS[job.job_type] || "bg-gray-100 text-gray-600 border border-gray-200"}`}>
                                {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                              </span>
                              <span className={`text-xs px-2.5 py-1 rounded-md font-medium border ${
                                job.status === "active"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-gray-100 text-gray-600 border-gray-200"
                              }`}>
                                {job.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-1 text-xs text-gray-500 mb-3">
                              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-400" />{job.location}</span>
                              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-gray-400" />{job.package}</span>
                              {job.deadline && (
                                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gray-400" />Due {job.deadline}</span>
                              )}
                              <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-gray-400" />{job.applicant_count || 0} applicants</span>
                            </div>

                            {/* Pipeline Stats */}
                            <div className="flex flex-wrap gap-2 mb-3">
                              <span className="text-xs px-2.5 py-1 rounded-md font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                Applied: {(job.applicant_count || 0) - (job.shortlisted_count || 0) - (job.rejected_count || 0) - (job.selected_count || 0)}
                              </span>
                              <span className="text-xs px-2.5 py-1 rounded-md font-medium bg-violet-50 text-violet-700 border border-violet-200">
                                Shortlisted: {job.shortlisted_count || 0}
                              </span>
                              <span className="text-xs px-2.5 py-1 rounded-md font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Selected: {job.selected_count || 0}
                              </span>
                              <span className="text-xs px-2.5 py-1 rounded-md font-medium bg-red-50 text-red-600 border border-red-200">
                                Rejected: {job.rejected_count || 0}
                              </span>
                            </div>

                            {/* Batches */}
                            {job.allowed_batches && job.allowed_batches.length > 0 && (
                              <div className="flex items-center gap-2 flex-wrap mb-2">
                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                  <Target className="w-3 h-3" /> Batches:
                                </span>
                                {job.allowed_batches.map((b) => (
                                  <span key={b.id} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">{b.name}</span>
                                ))}
                              </div>
                            )}

                            {/* Skills */}
                            {skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {skills.slice(0, 6).map((s) => (
                                  <span key={s} className="text-xs px-2 py-0.5 rounded-md border border-gray-200 bg-gray-50 text-gray-600">{s}</span>
                                ))}
                                {skills.length > 6 && (
                                  <span className="text-xs px-2 py-0.5 rounded-md border border-gray-200 bg-gray-50 text-gray-600">+{skills.length - 6}</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="h-9 text-xs gap-1.5 rounded-xl border-gray-200 text-gray-600 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-300 transition-all duration-200 flex-shrink-0"
                          onClick={() => fetchApplicationsForJob(job.id)}
                        >
                          {isExpanded ? <><ChevronUp className="w-3.5 h-3.5" /> Hide</> : <><ChevronDown className="w-3.5 h-3.5" /> View ({job.applicant_count || 0})</>}
                        </Button>
                      </div>
                    </div>

                    {/* Applications Panel */}
                    {isExpanded && (
                      <div className="bg-gray-50 border-t border-gray-100 p-5">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-semibold text-gray-900 text-sm">Applications for {job.title}</h4>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 h-9 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-100 transition-all duration-200"
                            onClick={exportApplicants}
                            disabled={exporting || jobApps.length === 0}
                          >
                            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            Export CSV
                          </Button>
                        </div>

                        {loadingApps ? (
                          <div className="flex justify-center items-center h-24">
                            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                          </div>
                        ) : jobApps.length === 0 ? (
                          <div className="text-center py-10 text-gray-400">
                            <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                            <p className="text-sm">No applications yet</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {jobApps.map((app) => {
                              const cfg = STATUS_CFG[app.status];
                              const isUpd = updating === app.id;
                              const appSkills = app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

                              return (
                                <div key={app.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-all duration-200">
                                  <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                      <div className="w-9 h-9 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                                        <span className="text-sm font-semibold text-white">
                                          {app.student_name[0]?.toUpperCase() || "?"}
                                        </span>
                                      </div>
                                      <div className="min-w-0">
                                        <p className="font-semibold text-gray-900 text-sm">{app.student_name}</p>
                                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                          <Mail className="w-3 h-3" />{app.student_email}
                                        </p>
                                        {app.interview_date && (
                                          <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5">
                                            <Calendar className="w-3 h-3" />{app.interview_date} · {app.interview_time} · {app.interview_location}
                                          </p>
                                        )}
                                        {appSkills.length > 0 && (
                                          <div className="flex flex-wrap gap-1 mt-1.5">
                                            {appSkills.slice(0, 3).map((s) => (
                                              <span key={s} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">{s}</span>
                                            ))}
                                            {appSkills.length > 3 && (
                                              <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">+{appSkills.length - 3}</span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-shrink-0">
                                      <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${cfg.cls}`}>{cfg.label}</span>
                                      <Button size="sm" variant="outline" className="h-7 text-xs gap-1 rounded-lg border-gray-200 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-300 transition-all duration-200" onClick={() => handleViewProfile(app)}>
                                        <Eye className="w-3 h-3" /> View
                                      </Button>
                                      {app.status === "applied" && (
                                        <Button size="sm" className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white h-7 text-xs gap-1 rounded-lg hover:scale-[1.03] hover:shadow-sm transition-all duration-200" disabled={isUpd} onClick={() => updateStatus(app.id, "shortlisted")}>
                                          <Star className="w-3 h-3" /> Shortlist
                                        </Button>
                                      )}
                                      {app.status === "shortlisted" && (
                                        <>
                                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 rounded-lg border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:scale-[1.03] transition-all duration-200" disabled={isUpd} onClick={() => updateStatus(app.id, "selected")}>
                                            <CheckCircle2 className="w-3 h-3" /> Select
                                          </Button>
                                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 rounded-lg border-gray-200 hover:bg-gray-50 transition-all duration-200" onClick={() => setInterviewApp(app)}>
                                            <Calendar className="w-3 h-3" /> Interview
                                          </Button>
                                        </>
                                      )}
                                      {(app.status === "applied" || app.status === "shortlisted") && (
                                        <Button size="sm" variant="outline" className="h-7 text-xs text-red-500 border-red-200 hover:bg-red-50 hover:scale-[1.03] transition-all duration-200 gap-1 rounded-lg" disabled={isUpd} onClick={() => updateStatus(app.id, "rejected")}>
                                          <XCircle className="w-3 h-3" /> Reject
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {profileApp && <ProfileModal app={profileApp} onClose={() => setProfileApp(null)} />}
      {interviewApp && (
        <InterviewDialog app={interviewApp} onClose={() => setInterviewApp(null)} onSend={sendInterview} />
      )}

      {/* Create Job Dialog */}
      <Dialog open={showCreateJob} onOpenChange={setShowCreateJob}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-0 shadow-2xl p-0">
          <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-5 rounded-t-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-white">
                <Plus className="w-5 h-5" /> Create New Job
              </DialogTitle>
              <DialogDescription className="text-violet-200 text-sm mt-0.5">
                Publish a new job posting for students in assigned batches.
              </DialogDescription>
            </DialogHeader>
          </div>

          <form onSubmit={handleCreateJob} className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Job Title *</Label>
                <Input required value={jobForm.title} onChange={(e) => updateJobForm("title", e.target.value)} placeholder="Software Engineer" className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Description *</Label>
                <Textarea required rows={4} value={jobForm.description} onChange={(e) => updateJobForm("description", e.target.value)} placeholder="Describe the role, work, and expectations" className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Job Type *</Label>
                <select value={jobForm.job_type} onChange={(e) => updateJobForm("job_type", e.target.value)} className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all">
                  {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Location *</Label>
                <Input required value={jobForm.location} onChange={(e) => updateJobForm("location", e.target.value)} placeholder="Bengaluru / Remote" className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Package *</Label>
                <Input required value={jobForm.package} onChange={(e) => updateJobForm("package", e.target.value)} placeholder="8 LPA" className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Application Deadline</Label>
                <Input type="date" min={new Date().toISOString().split("T")[0]} value={jobForm.deadline} onChange={(e) => updateJobForm("deadline", e.target.value)} className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Required Skills *</Label>
                <Textarea required rows={3} value={jobForm.required_skills} onChange={(e) => updateJobForm("required_skills", e.target.value)} placeholder="React, Node.js, PostgreSQL" className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Eligibility</Label>
                <Textarea rows={3} value={jobForm.eligibility} onChange={(e) => updateJobForm("eligibility", e.target.value)} placeholder="CGPA, branch, and other eligibility criteria" className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Selection Process</Label>
                <Textarea rows={3} value={jobForm.selection_process} onChange={(e) => updateJobForm("selection_process", e.target.value)} placeholder="Aptitude test, technical round, HR round" className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400" />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" className="flex-1 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200" onClick={() => { setShowCreateJob(false); resetJobForm(); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={creatingJob} className="flex-1 h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.02] hover:shadow-md text-white rounded-xl gap-2 transition-all duration-200">
                {creatingJob ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create Job
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}