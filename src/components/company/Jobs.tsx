// src/pages/company/Jobs.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Briefcase, Search, MapPin, DollarSign, Calendar, Users, Star, XCircle,
  CheckCircle2, Send, Eye, ChevronDown, ChevronUp, Mail, Code2, BookOpen,
  Award, GraduationCap, Download, Loader2, Plus, Target, FilterX, Activity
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
  organization_ids: number[];
}

interface OrganizationOption {
  id: number;
  name: string;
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
  full_time:  "bg-[#F5F6FA] text-[#1F2937] border border-[#E5E7EB]",
  internship: "bg-blue-50 text-blue-700 border border-blue-200",
  contract:   "bg-amber-50 text-amber-700 border border-amber-200",
  part_time:  "bg-cyan-50 text-cyan-700 border border-cyan-200",
};

const STATUS_CFG = {
  applied:     { label: "Applied",     cls: "bg-blue-50 text-blue-700 border border-blue-200"     },
  shortlisted: { label: "Shortlisted", cls: "bg-amber-50 text-amber-700 border border-amber-200"  },
  rejected:    { label: "Rejected",    cls: "bg-red-50 text-red-700 border border-red-200"        },
  selected:    { label: "Selected",    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200"},
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function ProfileModal({ app, onClose }: { app: Application; onClose: () => void }) {
  const skills = app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border border-[#E5E7EB] shadow-2xl p-0 bg-white">
        <div className="p-6 border-b border-[#E5E7EB] bg-[#F5F6FA]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-4 text-[#1F2937]">
              <div className="w-14 h-14 bg-white text-[#6C3EF4] rounded-full flex items-center justify-center font-bold text-xl border border-[#E5E7EB] shadow-sm">
                {app.student_name[0]?.toUpperCase() || "?"}
              </div>
              <div>
                <p className="text-[#1F2937] font-semibold text-xl tracking-tight">{app.student_name}</p>
                <p className="text-[#6B7280] text-sm flex items-center gap-1.5 mt-1 font-medium">
                  <Mail className="w-4 h-4 text-[#9CA3AF]" /> {app.student_email}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="p-7 space-y-7">
          {skills.length > 0 && (
            <div>
              <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-2 mb-3">
                <Code2 className="w-4 h-4 text-[#6C3EF4]" /> Technical Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s} className="bg-[#F5F6FA] text-[#1F2937] border border-[#E5E7EB] text-xs px-3 py-1.5 rounded-md font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {[
            { label: "Professional Summary", value: app.student_summary,         icon: BookOpen      },
            { label: "Education",            value: app.student_education,       icon: GraduationCap },
            { label: "Work Experience",      value: app.student_work_experience, icon: Briefcase     },
            { label: "Projects",             value: app.student_projects,        icon: Code2         },
            { label: "Certifications",       value: app.student_certifications,  icon: Award         },
          ]
            .filter((s) => s.value)
            .map(({ label, value, icon: Icon }) => (
              <div key={label}>
                <div className="h-px bg-[#E5E7EB] mb-5" />
                <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-[#6C3EF4]" /> {label}
                </p>
                <p className="text-sm text-[#1F2937] whitespace-pre-line leading-relaxed">{value}</p>
              </div>
            ))}

          {Object.keys(app.custom_answers || {}).length > 0 && (
            <div>
              <div className="h-px bg-[#E5E7EB] mb-5" />
              <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-4">
                Screening Questions
              </p>
              <div className="space-y-4">
                {Object.entries(app.custom_answers).map(([k, v]) => (
                  <div key={k} className="bg-[#F5F6FA] p-4 rounded-lg border border-[#E5E7EB]">
                    <p className="text-sm text-[#4B5563] font-medium mb-1.5">{k}</p>
                    <p className="text-sm text-[#1F2937]">{v}</p>
                  </div>
                ))}
              </div>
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
      <DialogContent className="max-w-md rounded-xl border border-[#E5E7EB] shadow-2xl p-0 bg-white">
        <div className="p-6 border-b border-[#E5E7EB] bg-[#F5F6FA]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5 text-[#1F2937] text-lg font-bold tracking-tight">
              <Calendar className="w-5 h-5 text-[#6C3EF4]" /> Schedule Interview
            </DialogTitle>
            <DialogDescription className="text-[#6B7280] text-sm mt-1.5">
              Set up a meeting with <span className="font-semibold text-[#1F2937]">{app.student_name}</span>
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">Date *</Label>
              <Input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">Time *</Label>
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
                className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">Location *</Label>
            <Input
              required
              value={form.location}
              placeholder="e.g. Google Meet Link / Office Address"
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold text-[#4B5563] uppercase tracking-wider">Message (Optional)</Label>
            <Textarea
              rows={3}
              value={form.message}
              className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm"
              placeholder="Any specific instructions for the candidate..."
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-11 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] hover:text-[#1F2937] transition-all font-semibold shadow-sm"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={sending}
              className="flex-1 h-11 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white rounded-lg gap-2 transition-all font-semibold shadow-sm"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4 text-white" />}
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
  const [approvedOrganizations, setApprovedOrganizations] = useState<OrganizationOption[]>([]);
  const [jobForm, setJobForm] = useState<JobFormState>({
    title: "", description: "", job_type: "full_time",
    location: "", package: "", required_skills: "",
    eligibility: "", selection_process: "", deadline: "", organization_ids: [],
  });

  const fetchJobs = () => {
    setLoading(true);
    API.get("/company/jobs/")
      .then((res) => {
        setJobs(res.data.jobs || []);
        setApprovedOrganizations(res.data.approved_organizations || []);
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

  const updateJobForm = (key: Exclude<keyof JobFormState, "organization_ids">, value: string) => setJobForm((prev) => ({ ...prev, [key]: value }));
  const toggleJobOrganization = (orgId: number) => {
    setJobForm((prev) => ({
      ...prev,
      organization_ids: prev.organization_ids.includes(orgId)
        ? prev.organization_ids.filter((id) => id !== orgId)
        : [...prev.organization_ids, orgId],
    }));
  };
  const resetJobForm = () => setJobForm({ title: "", description: "", job_type: "full_time", location: "", package: "", required_skills: "", eligibility: "", selection_process: "", deadline: "", organization_ids: [] });

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    if (!jobForm.deadline) { toast.error("Application deadline is required"); return; }
    if (jobForm.deadline < today) { toast.error("Deadline cannot be in the past"); return; }
    if (jobForm.organization_ids.length === 0) { toast.error("Select at least one organization"); return; }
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
    <div className="bg-[#F5F6FA] min-h-screen pb-12">
      <div className="max-w-7xl mx-auto w-full space-y-6 px-4 py-8 md:px-8 md:py-10">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">Jobs & Applications</h2>
            <p className="text-[#6B7280] text-sm mt-1">Manage your open positions and track candidates.</p>
          </div>
          <Button
            className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white px-5 py-2.5 rounded-lg gap-2 transition-all font-semibold shadow-sm w-full md:w-auto"
            onClick={() => setShowCreateJob(true)}
          >
            <Plus className="w-4 h-4 text-white" /> Post New Job
          </Button>
        </div>

        {/* --- UPGRADED TWO-ROW STATS DASHBOARD --- */}
        <div className="space-y-4">
          
          {/* Row 1: Overview Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Total Jobs",         value: stats.totalJobs,         image: "/images/avljob.png", color: "text-[#6C3EF4]", bg: "bg-[#6C3EF4]/10" },
              { label: "Active Postings",    value: stats.activeJobs,        icon: Activity,  color: "text-emerald-600",bg: "bg-emerald-50" },
              { label: "Total Applications", value: stats.totalApplications, image: "/images/total%20students.png", color: "text-blue-600",   bg: "bg-blue-50" },
            ].map(({ label, value, icon: Icon, image, color, bg }) => (
              <div key={label} className="bg-white rounded-xl border border-[#E5E7EB] shadow-sm p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-xl ${bg}`}>
                    {image ? (
                      <img src={image} alt={label} className="w-11 h-11 object-contain" />
                    ) : (
                      Icon && <Icon className={`w-7 h-7 ${color}`} />
                    )}
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#6B7280] uppercase tracking-wider">{label}</p>
                    <h3 className="text-3xl font-extrabold text-[#1F2937] mt-1 tracking-tight">{value}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: Pipeline Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Applied",     value: stats.applied,     icon: Send,        color: "text-[#6B7280]",  bg: "bg-[#F3F4F6]" },
              { label: "Shortlisted", value: stats.shortlisted, icon: Star,        color: "text-amber-600",  bg: "bg-amber-50" },
              { label: "Selected",    value: stats.selected,    icon: CheckCircle2,color: "text-emerald-600",bg: "bg-emerald-50" },
              { label: "Rejected",    value: stats.rejected,    icon: XCircle,     color: "text-red-600",    bg: "bg-red-50" },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-white rounded-xl border border-[#E5E7EB] shadow-sm p-5 hover:shadow-md transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${bg}`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">{label}</p>
                    <h3 className="text-2xl font-extrabold text-[#1F2937] mt-0.5 tracking-tight">{value}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
        {/* ---------------------------------------- */}

        {/* Filters Panel */}
        <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-sm mt-8">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title or skill..."
              className="pl-10 h-11 w-full bg-white border-[#E5E7EB] rounded-lg text-sm text-[#1F2937] placeholder:text-[#9CA3AF] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm md:min-w-[160px] font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm md:min-w-[160px] font-medium"
          >
            <option value="all">All Types</option>
            {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          {(search || statusFilter !== "all" || typeFilter !== "all") && (
            <Button
              variant="outline"
              className="h-11 gap-2 rounded-lg border-[#E5E7EB] text-[#6B7280] hover:bg-[#F5F6FA] hover:text-[#1F2937] transition-all shadow-sm px-5 font-semibold"
              onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); }}
            >
              <FilterX className="w-4 h-4" /> Clear
            </Button>
          )}
        </div>

        {/* Job Listings Wrapper */}
        <Card className="bg-white rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden mt-6">
          <CardHeader className="pb-4 pt-6 border-b border-[#E5E7EB] px-6 bg-[#F5F6FA]/50">
            <CardTitle className="text-lg font-bold text-[#1F2937]">Current Postings</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center items-center h-48">
                <div className="w-8 h-8 border-2 border-[#6C3EF4] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-24 text-[#6B7280]">
                <div className="w-14 h-14 bg-[#F5F6FA] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E5E7EB]">
                  <Briefcase className="w-6 h-6 text-[#9CA3AF]" />
                </div>
                <p className="font-semibold text-[#1F2937] text-lg">No jobs found</p>
                <p className="text-sm mt-1">Try adjusting your filters or search terms.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {filtered.map((job) => {
                  const isExpanded = expandedJob === job.id;
                  const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
                  const jobApps = applications.filter((a) => a.job === job.id);

                  return (
                    <div key={job.id} className="transition-all duration-200">
                      {/* Job Overview Row */}
                      <div className="p-6 hover:bg-[#F5F6FA]/50 transition-colors">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                          <div className="flex items-start gap-4 min-w-0 flex-1">
                            <div className="p-3.5 bg-[#F5F6FA] rounded-lg flex-shrink-0 border border-[#E5E7EB]">
                              <Briefcase className="w-5 h-5 text-[#6C3EF4]" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-3 flex-wrap mb-2.5">
                                <h3 className="text-lg font-bold text-[#1F2937] tracking-tight">{job.title}</h3>
                                <span className={`text-xs px-2.5 py-1 rounded-md font-semibold ${JOB_TYPE_COLORS[job.job_type] || "bg-[#F5F6FA] text-[#6B7280] border border-[#E5E7EB]"}`}>
                                  {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                                </span>
                                <span className={`text-xs px-2.5 py-1 rounded-md font-semibold border ${
                                  job.status === "active"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-[#F5F6FA] text-[#6B7280] border-[#E5E7EB]"
                                }`}>
                                  {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                                </span>
                              </div>

                              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#6B7280] mb-4 font-medium">
                                <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#9CA3AF]" />{job.location}</span>
                                <span className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-[#9CA3AF]" />{job.package}</span>
                                {job.deadline && (
                                  <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#9CA3AF]" />Ends {job.deadline}</span>
                                )}
                                <span className="flex items-center gap-2"><Users className="w-4 h-4 text-[#9CA3AF]" />{job.applicant_count || 0} applied</span>
                              </div>

                              {/* Mini Pipeline Stats */}
                              <div className="flex flex-wrap gap-4 mb-4 bg-white border border-[#E5E7EB] w-fit px-4 py-2 rounded-lg shadow-sm">
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm"></span>
                                  <span className="text-[#6B7280]">Applied: <span className="font-bold text-[#1F2937]">{(job.applicant_count || 0) - (job.shortlisted_count || 0) - (job.rejected_count || 0) - (job.selected_count || 0)}</span></span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm"></span>
                                  <span className="text-[#6B7280]">Shortlisted: <span className="font-bold text-[#1F2937]">{job.shortlisted_count || 0}</span></span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm"></span>
                                  <span className="text-[#6B7280]">Selected: <span className="font-bold text-[#1F2937]">{job.selected_count || 0}</span></span>
                                </div>
                              </div>

                              <div className="flex flex-col gap-2.5">
                                {/* Batches */}
                                {job.allowed_batches && job.allowed_batches.length > 0 && (
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs text-[#6B7280] flex items-center gap-1.5 font-bold uppercase tracking-wider">
                                      <Target className="w-3.5 h-3.5" /> Batches:
                                    </span>
                                    {job.allowed_batches.map((b) => (
                                      <span key={b.id} className="bg-white border border-[#E5E7EB] text-[#1F2937] font-medium text-xs px-2.5 py-0.5 rounded-md shadow-sm">{b.name}</span>
                                    ))}
                                  </div>
                                )}

                                {/* Skills */}
                                {skills.length > 0 && (
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-xs text-[#6B7280] flex items-center gap-1.5 font-bold uppercase tracking-wider mr-1">
                                      <Code2 className="w-3.5 h-3.5" /> Skills:
                                    </span>
                                    {skills.slice(0, 6).map((s) => (
                                      <span key={s} className="text-xs px-2.5 py-0.5 rounded-md border border-[#E5E7EB] bg-[#F5F6FA] text-[#6B7280] font-medium">{s}</span>
                                    ))}
                                    {skills.length > 6 && (
                                      <span className="text-xs px-2.5 py-0.5 rounded-md border border-[#E5E7EB] bg-[#F5F6FA] text-[#6B7280] font-medium">+{skills.length - 6}</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <Button
                            variant="outline"
                            className="h-11 text-sm gap-2 rounded-lg border-[#E5E7EB] text-[#1F2937] bg-white hover:bg-[#F5F6FA] hover:text-[#6C3EF4] hover:border-[#6C3EF4]/40 transition-all font-semibold flex-shrink-0 shadow-sm w-full lg:w-auto"
                            onClick={() => fetchApplicationsForJob(job.id)}
                          >
                            {isExpanded ? <><ChevronUp className="w-4 h-4" /> Close Pipeline</> : <><ChevronDown className="w-4 h-4" /> View Candidates ({job.applicant_count || 0})</>}
                          </Button>
                        </div>
                      </div>

                      {/* Applicants Panel */}
                      {isExpanded && (
                        <div className="bg-[#F5F6FA]/50 border-t border-[#E5E7EB] p-6 lg:p-8">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                            <h4 className="font-bold text-[#1F2937] text-lg">Candidate Pipeline</h4>
                            <Button
                              variant="outline"
                              className="gap-2 h-10 rounded-lg border-[#E5E7EB] text-[#1F2937] bg-white hover:bg-[#F5F6FA] hover:text-[#1F2937] transition-all shadow-sm font-semibold"
                              onClick={exportApplicants}
                              disabled={exporting || jobApps.length === 0}
                            >
                              {exporting ? <Loader2 className="w-4 h-4 animate-spin text-[#1F2937]" /> : <Download className="w-4 h-4 text-[#1F2937]" />}
                              Export to CSV
                            </Button>
                          </div>

                          {loadingApps ? (
                            <div className="flex justify-center items-center h-32 bg-white rounded-xl border border-[#E5E7EB] shadow-sm">
                              <div className="w-8 h-8 border-2 border-[#6C3EF4] border-t-transparent rounded-full animate-spin" />
                            </div>
                          ) : jobApps.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-xl border border-[#E5E7EB] shadow-sm">
                              <div className="w-12 h-12 bg-[#F5F6FA] rounded-full flex items-center justify-center mx-auto mb-3">
                                <Users className="w-6 h-6 text-[#9CA3AF]" />
                              </div>
                              <p className="text-base font-semibold text-[#1F2937]">Pipeline is empty</p>
                              <p className="text-sm text-[#6B7280] mt-1">No candidates have applied for this role yet.</p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {jobApps.map((app) => {
                                const cfg = STATUS_CFG[app.status];
                                const isUpd = updating === app.id;
                                const appSkills = app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

                                return (
                                  <div key={app.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                                      <div className="flex items-start xl:items-center gap-4 min-w-0 flex-1">
                                        <div className="w-12 h-12 bg-[#F5F6FA] text-[#6C3EF4] border border-[#E5E7EB] rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                                          <span className="text-lg font-bold">
                                            {app.student_name[0]?.toUpperCase() || "?"}
                                          </span>
                                        </div>
                                        <div className="min-w-0">
                                          <p className="font-bold text-[#1F2937] text-base">{app.student_name}</p>
                                          <p className="text-sm text-[#6B7280] flex items-center gap-1.5 mt-1 font-medium">
                                            <Mail className="w-4 h-4 text-[#9CA3AF]" />{app.student_email}
                                          </p>
                                          {app.interview_date && (
                                            <p className="text-sm text-emerald-700 font-semibold flex items-center gap-1.5 mt-2 bg-emerald-50 border border-emerald-200 w-fit px-3 py-1 rounded-md">
                                              <Calendar className="w-4 h-4" />{app.interview_date} at {app.interview_time} ({app.interview_location})
                                            </p>
                                          )}
                                          {appSkills.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-2.5">
                                              {appSkills.slice(0, 4).map((s) => (
                                                <span key={s} className="bg-[#F5F6FA] border border-[#E5E7EB] text-[#1F2937] text-xs px-2.5 py-1 rounded font-medium">{s}</span>
                                              ))}
                                              {appSkills.length > 4 && (
                                                <span className="bg-[#F5F6FA] border border-[#E5E7EB] text-[#1F2937] text-xs px-2.5 py-1 rounded font-medium">+{appSkills.length - 4}</span>
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-3 flex-shrink-0 mt-3 xl:mt-0 bg-[#F5F6FA]/50 p-2 rounded-lg border border-[#E5E7EB]">
                                        <span className={`text-xs px-3 py-1.5 rounded-md font-bold tracking-wide ${cfg.cls}`}>{cfg.label}</span>
                                        
                                        <div className="hidden sm:block h-8 w-px bg-[#E5E7EB] mx-1"></div>

                                        <Button size="sm" variant="outline" className="h-9 text-sm gap-1.5 rounded-md border-[#E5E7EB] text-[#1F2937] hover:bg-white hover:text-[#6C3EF4] hover:border-[#6C3EF4]/30 transition-all shadow-sm font-semibold" onClick={() => handleViewProfile(app)}>
                                          <Eye className="w-4 h-4" /> View Profile
                                        </Button>
                                        
                                        {app.status === "applied" && (
                                          <Button size="sm" className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white h-9 text-sm gap-1.5 rounded-md transition-all shadow-sm font-semibold" disabled={isUpd} onClick={() => updateStatus(app.id, "shortlisted")}>
                                            <Star className="w-4 h-4 text-white" /> Shortlist
                                          </Button>
                                        )}
                                        {app.status === "shortlisted" && (
                                          <>
                                            <Button size="sm" variant="outline" className="h-9 text-sm gap-1.5 rounded-md border-[#E5E7EB] text-[#1F2937] hover:bg-white hover:text-[#1F2937] transition-all shadow-sm font-semibold" onClick={() => setInterviewApp(app)}>
                                              <Calendar className="w-4 h-4" /> Interview
                                            </Button>
                                            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white hover:text-white h-9 text-sm gap-1.5 rounded-md transition-all shadow-sm font-semibold" disabled={isUpd} onClick={() => updateStatus(app.id, "selected")}>
                                              <CheckCircle2 className="w-4 h-4 text-white" /> Select
                                            </Button>
                                          </>
                                        )}
                                        {(app.status === "applied" || app.status === "shortlisted") && (
                                          <Button size="sm" variant="outline" className="h-9 text-sm text-red-600 border-[#E5E7EB] hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all gap-1.5 rounded-md shadow-sm font-semibold" disabled={isUpd} onClick={() => updateStatus(app.id, "rejected")}>
                                            <XCircle className="w-4 h-4" /> Reject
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
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#E5E7EB] shadow-2xl p-0 bg-white">
            <div className="p-6 border-b border-[#E5E7EB] bg-[#F5F6FA]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2.5 text-[#1F2937] text-xl font-bold tracking-tight">
                  <Briefcase className="w-5 h-5 text-[#6C3EF4]" /> Post a New Role
                </DialogTitle>
                <DialogDescription className="text-[#6B7280] text-sm mt-1.5">
                  Provide detailed information to attract top candidates from assigned batches.
                </DialogDescription>
              </DialogHeader>
            </div>

            <form onSubmit={handleCreateJob} className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Job Title *</Label>
                  <Input required value={jobForm.title} onChange={(e) => updateJobForm("title", e.target.value)} placeholder="e.g. Senior Frontend Engineer" className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Description *</Label>
                  <Textarea required rows={4} value={jobForm.description} onChange={(e) => updateJobForm("description", e.target.value)} placeholder="Describe the role, responsibilities, and expectations..." className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Job Type *</Label>
                  <select value={jobForm.job_type} onChange={(e) => updateJobForm("job_type", e.target.value)} className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm transition-all font-medium">
                    {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Location *</Label>
                  <Input required value={jobForm.location} onChange={(e) => updateJobForm("location", e.target.value)} placeholder="e.g. Bengaluru, India (Hybrid)" className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Salary Package *</Label>
                  <Input required value={jobForm.package} onChange={(e) => updateJobForm("package", e.target.value)} placeholder="e.g. 12 - 15 LPA / $80k - $100k" className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Application Deadline</Label>
                  <Input type="date" min={new Date().toISOString().split("T")[0]} value={jobForm.deadline} onChange={(e) => updateJobForm("deadline", e.target.value)} className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Required Skills *</Label>
                  <Textarea required rows={2} value={jobForm.required_skills} onChange={(e) => updateJobForm("required_skills", e.target.value)} placeholder="e.g. React, Node.js, PostgreSQL (Comma separated values)" className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-3 md:col-span-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Organizations *</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {approvedOrganizations.map((org) => (
                      <label key={org.id} className="flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-sm font-medium text-[#1F2937] shadow-sm">
                        <input
                          type="checkbox"
                          checked={jobForm.organization_ids.includes(org.id)}
                          onChange={() => toggleJobOrganization(org.id)}
                          className="h-4 w-4 accent-[#6C3EF4]"
                        />
                        {org.name}
                      </label>
                    ))}
                    {approvedOrganizations.length === 0 && (
                      <p className="text-sm text-[#6B7280]">No approved organizations available.</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Eligibility</Label>
                  <Textarea rows={2} value={jobForm.eligibility} onChange={(e) => updateJobForm("eligibility", e.target.value)} placeholder="e.g. B.Tech CS/IT with minimum 7.5 CGPA..." className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Selection Process</Label>
                  <Textarea rows={2} value={jobForm.selection_process} onChange={(e) => updateJobForm("selection_process", e.target.value)} placeholder="e.g. 1. Online Assessment 2. Technical Interview 3. HR Interview" className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm" />
                </div>
              </div>
              
              <div className="flex gap-4 pt-6 border-t border-[#E5E7EB]">
                <Button type="button" variant="outline" className="flex-1 h-12 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] hover:text-[#1F2937] transition-all shadow-sm font-bold text-base" onClick={() => { setShowCreateJob(false); resetJobForm(); }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={creatingJob} className="flex-1 h-12 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white rounded-lg gap-2 transition-all shadow-sm font-bold text-base">
                  {creatingJob ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Plus className="w-5 h-5 text-white" />}
                  Publish Role
                </Button>
              </div> 
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
