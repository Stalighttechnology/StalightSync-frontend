// src/pages/company/Jobs.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { useNavigate } from "react-router-dom";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-time-picker";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Briefcase, Search, MapPin, DollarSign, Calendar, Users, Star, XCircle,
  CheckCircle2, Send, Eye, ChevronDown, ChevronUp, Mail, Code2, BookOpen,
  Award, GraduationCap, Download, Loader2, Plus, Target, FilterX, Activity, Copy, Building2, Archive,
  Pencil, Play, Pause, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import Swal from "sweetalert2";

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
  status: "active" | "inactive" | "closed" | "paused" | "applications_closed" | "archived" | "completed";
  company_name: string;
  company_logo_url?: string;
  applicant_count: number;
  shortlisted_count?: number;
  selected_count?: number;
  rejected_count?: number;
  offer_released_count?: number;
  offer_accepted_count?: number;
  offer_declined_count?: number;
  offer_expired_count?: number;
  auto_closed_count?: number;
  allowed_batches: { id: number; name: string }[];
  created_at: string;
  all_organizations_paused?: boolean;
  organization_ids?: number[];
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
  pausedJobs: number;
  applications: number;
  offersAccepted: number;
  offersDeclined: number;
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
  access_enabled?: boolean;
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
  full_time: "bg-[#F5F6FA] text-[#1F2937] border border-[#E5E7EB]",
  internship: "bg-blue-50 text-blue-700 border border-blue-200",
  contract: "bg-amber-50 text-amber-700 border border-amber-200",
  part_time: "bg-cyan-50 text-cyan-700 border border-cyan-200",
};

const STATUS_CFG = {
  applied: { label: "Applied", cls: "bg-blue-50 text-blue-700 border border-blue-200" },
  shortlisted: { label: "Shortlisted", cls: "bg-amber-50 text-amber-700 border border-amber-200" },
  rejected: { label: "Rejected", cls: "bg-red-50 text-red-700 border border-red-200" },
  selected: { label: "Selected", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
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
            { label: "Professional Summary", value: app.student_summary, icon: BookOpen },
            { label: "Education", value: app.student_education, icon: GraduationCap },
            { label: "Work Experience", value: app.student_work_experience, icon: Briefcase },
            { label: "Projects", value: app.student_projects, icon: Code2 },
            { label: "Certifications", value: app.student_certifications, icon: Award },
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
              <DatePicker
                min={new Date().toISOString().split("T")[0]}
                value={form.date}
                onChange={(val) => setForm((p) => ({ ...p, date: val }))}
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
              className="flex-1 h-11 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] hover:text-[#1F2937] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-all font-semibold shadow-sm"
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

function JobDetailsModal({ job, organizations, onClose }: { job: Job; organizations: OrganizationOption[]; onClose: () => void }) {
  const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
  const jobOrgs = (job.organization_ids || [])
    .map(id => organizations.find(o => o.id === id)?.name || `Org ${id}`);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl border border-[#E5E7EB] shadow-2xl p-0 bg-white">
        <div className="p-6 border-b border-[#E5E7EB] bg-[#F5F6FA]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-4 text-[#1F2937]">
              <div className="w-14 h-14 bg-white text-[#6C3EF4] rounded-2xl flex items-center justify-center font-bold text-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
                {job.company_logo_url ? (
                  <img src={job.company_logo_url} alt={job.company_name} className="w-full h-full object-cover" />
                ) : (
                  job.company_name ? job.company_name.charAt(0).toUpperCase() : <Briefcase className="w-7 h-7 text-[#6C3EF4]" />
                )}
              </div>
              <div>
                <p className="text-[#1F2937] font-extrabold text-2xl tracking-tight">{job.title}</p>
                {job.company_name && job.company_name.toLowerCase() !== job.title.toLowerCase() && (
                  <div className="flex items-center gap-2 text-[#6C3EF4] text-sm mt-1 font-bold">
                    {job.company_name}
                  </div>
                )}
              </div>
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="p-7 space-y-7">
          {/* Quick Info Badges */}
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[150px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3">
              <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Package</p>
              <p className="text-[#1F2937] font-semibold flex items-center gap-1"><DollarSign className="w-4 h-4 text-[#6C3EF4]" /> {job.package}</p>
            </div>
            <div className="flex-1 min-w-[150px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3">
              <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Job Type</p>
              <p className="text-[#1F2937] font-semibold flex items-center gap-1"><Briefcase className="w-4 h-4 text-[#6C3EF4]" /> {JOB_TYPE_LABELS[job.job_type] || job.job_type}</p>
            </div>
            <div className="flex-1 min-w-[150px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3">
              <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Location</p>
              <p className="text-[#1F2937] font-semibold flex items-center gap-1"><MapPin className="w-4 h-4 text-[#6C3EF4]" /> {job.location}</p>
            </div>
            <div className="flex-1 min-w-[150px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3">
              <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Applications</p>
              <p className="text-[#1F2937] font-semibold flex items-center gap-1"><Users className="w-4 h-4 text-[#6C3EF4]" /> {job.applicant_count || 0}</p>
            </div>
            {job.deadline && (
              <div className="flex-1 min-w-[150px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3">
                <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Deadline</p>
                <p className="text-[#1F2937] font-semibold flex items-center gap-1"><Calendar className="w-4 h-4 text-rose-500" /> {job.deadline}</p>
              </div>
            )}
          </div>

          <div className="h-px bg-[#E5E7EB]" />

          {/* Organizations Section */}
          {jobOrgs.length > 0 && (
            <div>
              <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-[#6C3EF4]" /> Organizations
              </p>
              <div className="flex flex-col gap-2">
                {jobOrgs.map((orgName, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-[#1F2937] bg-[#F9FAFB] px-3 py-2 rounded-lg border border-[#E5E7EB] font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#6C3EF4]" />
                    {orgName}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Required Skills */}
          {skills.length > 0 && (
            <div>
              <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-2 mb-3">
                <Code2 className="w-4 h-4 text-[#6C3EF4]" /> Required Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s} className="bg-purple-50 text-purple-700 border border-purple-200 text-xs px-3 py-1.5 rounded-md font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {[
            { label: "Job Description", value: job.description, icon: Briefcase },
            { label: "Eligibility", value: job.eligibility, icon: GraduationCap },
            { label: "Selection Process", value: job.selection_process, icon: Activity },
          ]
            .filter((s) => s.value)
            .map(({ label, value, icon: Icon }) => (
              <div key={label}>
                <p className="text-xs font-bold text-[#6B7280] uppercase tracking-wider flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-[#6C3EF4]" /> {label}
                </p>
                <p className="text-sm text-[#1F2937] whitespace-pre-line leading-relaxed bg-[#F9FAFB] p-4 rounded-lg border border-[#E5E7EB]">{value}</p>
              </div>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function OrganizationFilterDropdown({ organizations, value, onChange }: { organizations: OrganizationOption[], value: string, onChange: (val: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const dropdownId = useRef(Math.random().toString());

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    const handleCloseOthers = (e: any) => {
      if (e.detail?.id !== dropdownId.current) {
        setOpen(prev => {
          if (prev) setSearch("");
          return false;
        });
      }
    };
    document.addEventListener("mousedown", handleClickOutside, true);
    window.addEventListener("closeOtherDropdowns", handleCloseOthers);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      window.removeEventListener("closeOtherDropdowns", handleCloseOthers);
    };
  }, []);

  const filteredOrgs = organizations.filter(org => org.name.toLowerCase().includes(search.toLowerCase()));
  const selectedOrg = organizations.find(o => String(o.id) === value);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          const newOpen = !open;
          setOpen(newOpen);
          if (newOpen) {
            window.dispatchEvent(new CustomEvent("closeOtherDropdowns", { detail: { id: dropdownId.current } }));
          }
        }}
        className="h-11 w-full sm:w-auto min-w-[160px] max-w-[200px] flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] transition-all text-left font-medium shadow-sm"
      >
        <span className="truncate mr-2">
          {value === "all" ? "All Organizations" : selectedOrg?.name || "Unknown Organization"}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute z-10 mt-2 w-[280px] rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden">
          <div className="p-2 border-b border-gray-100 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              className="w-full bg-gray-50 border border-gray-100 text-gray-800 outline-none text-sm pl-8 pr-3 py-2 rounded-lg focus:ring-2 focus:ring-[#6C3EF4] transition-all placeholder:text-gray-400"
              placeholder="Search organizations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1.5 custom-scrollbar">
            <button
              onClick={() => { onChange("all"); setOpen(false); setSearch(""); }}
              className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-violet-50 hover:text-[#6C3EF4] transition-colors ${value === "all" ? "bg-violet-50 text-[#6C3EF4] font-semibold" : "text-[#1F2937] font-medium"}`}
            >
              All Organizations
            </button>
            {filteredOrgs.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">No organizations found</div>
            ) : (
              filteredOrgs.map((org) => (
                <button
                  key={org.id}
                  title={org.name}
                  onClick={() => { onChange(String(org.id)); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-violet-50 hover:text-[#6C3EF4] transition-colors truncate block ${value === String(org.id) ? "bg-violet-50 text-[#6C3EF4] font-semibold" : "text-[#1F2937] font-medium"}`}
                >
                  {org.name}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function CompanyJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [viewJobDetails, setViewJobDetails] = useState<Job | null>(null);
  const [stats, setStats] = useState<Stats>({
    totalJobs: 0, activeJobs: 0, pausedJobs: 0,
    applications: 0, offersAccepted: 0, offersDeclined: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [orgFilter, setOrgFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [expandedJob, setExpandedJob] = useState<number | null>(null);
  const [loadingApps, setLoadingApps] = useState(false);
  const [updating, setUpdating] = useState<number | null>(null);
  const [profileApp, setProfileApp] = useState<Application | null>(null);
  const [interviewApp, setInterviewApp] = useState<Application | null>(null);
  const [exporting, setExporting] = useState(false);
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [creatingJob, setCreatingJob] = useState(false);
  const [approvedOrganizations, setApprovedOrganizations] = useState<OrganizationOption[]>([]);
  const [repostJobId, setRepostJobId] = useState<number | null>(null);
  const [editJobId, setEditJobId] = useState<number | null>(null);
  const [editingJobAppsCount, setEditingJobAppsCount] = useState(0);
  const [originalOrgIds, setOriginalOrgIds] = useState<number[]>([]);

  const handleRepostClick = (job: Job) => {
    const today = new Date().toISOString().split("T")[0];
    const newDeadline = job.deadline && job.deadline > today ? job.deadline : "";
    setJobForm({
      title: job.title,
      description: job.description,
      job_type: job.job_type,
      location: job.location,
      package: job.package,
      required_skills: job.required_skills,
      eligibility: job.eligibility || "",
      selection_process: job.selection_process || "",
      deadline: newDeadline,
      organization_ids: job.organization_ids || [],
    });
    setOriginalOrgIds(job.organization_ids || []);
    setRepostJobId(job.id);
    setEditJobId(null);
    setShowCreateJob(true);
  };

  const handleEditClick = (job: Job) => {
    setJobForm({
      title: job.title,
      description: job.description,
      job_type: job.job_type,
      location: job.location,
      package: job.package,
      required_skills: job.required_skills,
      eligibility: job.eligibility || "",
      selection_process: job.selection_process || "",
      deadline: job.deadline || "",
      organization_ids: job.organization_ids || [],
    });
    setOriginalOrgIds(job.organization_ids || []);
    setEditJobId(job.id);
    setRepostJobId(null);
    setEditingJobAppsCount(job.applicant_count || 0);
    setShowCreateJob(true);
  };
  const [jobForm, setJobForm] = useState<JobFormState>({
    title: "", description: "", job_type: "full_time",
    location: "", package: "", required_skills: "",
    eligibility: "", selection_process: "", deadline: "", organization_ids: [],
  });

  const fetchJobs = () => {
    setLoading(true);
    API.get("/company/jobs/?page_size=100")
      .then((res) => {
        setJobs(res.data.jobs || []);
        setApprovedOrganizations(res.data.approved_organizations || []);
        const jobsData = res.data.jobs || [];
        setStats({
          totalJobs: res.data.stats?.total_jobs || jobsData.length,
          activeJobs: res.data.stats?.active_jobs || jobsData.filter((j: Job) => j.status === "active").length,
          pausedJobs: res.data.stats?.paused_jobs || jobsData.filter((j: Job) => j.status === "paused").length,
          applications: res.data.stats?.total_applications || jobsData.reduce((sum: number, j: Job) => sum + (j.applicant_count || 0), 0),
          offersAccepted: res.data.stats?.offers_accepted || 0,
          offersDeclined: res.data.stats?.offers_declined || 0,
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
    const isArchivedStatus = ["completed", "archived", "closed", "inactive"].includes(j.status);
    if (showArchive && !isArchivedStatus) return false;
    if (!showArchive && isArchivedStatus) return false;

    const matchSearch = !debouncedSearch || j.title.toLowerCase().includes(debouncedSearch.toLowerCase()) || j.required_skills.toLowerCase().includes(debouncedSearch.toLowerCase());

    let matchStatus = statusFilter === "all";
    if (!matchStatus) {
      const today = new Date().toISOString().split("T")[0];
      const isClosedByDeadline = j.deadline && j.deadline < today;
      if (statusFilter === "applications_closed") {
        matchStatus = j.status === "applications_closed" || Boolean(isClosedByDeadline);
      } else if (statusFilter === "active") {
        matchStatus = j.status === "active" && !isClosedByDeadline;
      } else {
        matchStatus = j.status === statusFilter;
      }
    }

    const matchType = typeFilter === "all" || j.job_type === typeFilter;
    const matchOrg = orgFilter === "all" || (j.organization_ids && j.organization_ids.includes(Number(orgFilter)));
    return matchSearch && matchStatus && matchType && matchOrg;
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
      if (repostJobId) {
        const res = await API.post(`/company/jobs/${repostJobId}/repost/`, { ...jobForm });
        toast.success(res.data?.message || "Organizations added successfully.");
      } else if (editJobId) {
        await API.put("/company/jobs/", { job_id: editJobId, ...jobForm });
        toast.success("Job updated successfully");
      } else {
        await API.post("/company/jobs/", { ...jobForm, status: "active" });
        toast.success("Job created successfully");
      }
      setShowCreateJob(false);
      setRepostJobId(null);
      setEditJobId(null);
      setOriginalOrgIds([]);
      resetJobForm();
      fetchJobs();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || err.message || (editJobId ? "Failed to update job" : (repostJobId ? "Failed to repost job" : "Failed to create job")));
    } finally {
      setCreatingJob(false);
    }
  };

  const handleJobAction = async (job: Job, action: "pause" | "resume" | "close_applications" | "archive") => {
    const actionConfig = {
      pause: {
        title: "Pause Applications?",
        text: "Students cannot apply until applications are resumed.",
        confirmText: "Pause",
        newStatus: "paused",
        icon: "warning",
        confirmColor: "#f59e0b"
      },
      resume: {
        title: "Resume Applications?",
        text: "Students will be able to apply again.",
        confirmText: "Resume",
        newStatus: "active",
        icon: "info",
        confirmColor: "#10b981"
      },
      close_applications: {
        title: "Close Applications?",
        text: "Students will no longer be able to apply for this job.",
        confirmText: "Close Applications",
        newStatus: "applications_closed",
        icon: "warning",
        confirmColor: "#ef4444"
      },
      archive: {
        title: "Archive Job?",
        text: "This job will be hidden from active listings. Reports remain available.",
        confirmText: "Archive",
        newStatus: "archived",
        icon: "warning",
        confirmColor: "#6b7280"
      }
    } as const;

    const config = actionConfig[action];

    const result = await Swal.fire({
      title: config.title,
      text: config.text,
      icon: config.icon as any,
      showCancelButton: true,
      confirmButtonColor: config.confirmColor,
      cancelButtonColor: "#6b7280",
      confirmButtonText: config.confirmText,
    });

    if (result.isConfirmed) {
      try {
        await API.post(`/company/jobs/${job.id}/toggle/`, { status: config.newStatus });
        toast.success(`Job marked as ${config.newStatus.replace("_", " ")}`);
        fetchJobs();
      } catch (err: any) {
        toast.error(err.response?.data?.error || `Failed to ${action} job`);
      }
    }
  };

  return (
    <div className="w-full space-y-6">

      {/* Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#6C3EF4]/[0.07] via-white to-purple-50/60 dark:from-[#6C3EF4]/[0.15] dark:via-slate-900 dark:to-slate-900/90 p-6 sm:p-8 rounded-2xl border border-purple-100/60 dark:border-purple-500/20 shadow-sm">
        <div className="absolute -top-20 -right-20 w-56 h-56 bg-[#6C3EF4]/[0.06] dark:bg-[#6C3EF4]/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-purple-400/[0.05] dark:bg-purple-400/[0.06] rounded-full blur-2xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <div className="p-2.5 bg-[#6C3EF4]/10 dark:bg-[#6C3EF4]/20 rounded-xl">
                <Briefcase className="w-5 h-5 text-[#6C3EF4]" />
              </div>
              <h2 className="text-2xl sm:text-[1.7rem] font-extrabold text-slate-900 dark:text-white tracking-tight">Jobs & Applications</h2>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm ml-[52px]">Manage your open positions and track candidates.</p>
          </div>
          <Button
            className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white px-6 py-2.5 rounded-xl gap-2 transition-all font-semibold shadow-md hover:shadow-lg w-full md:w-auto"
            onClick={() => { setRepostJobId(null); setEditJobId(null); setOriginalOrgIds([]); resetJobForm(); setShowCreateJob(true); }}
          >
            <Plus className="w-4 h-4 text-white" /> Post New Job
          </Button>
        </div>
      </div>

      {/* --- STATS DASHBOARD --- */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {[
          { label: "Total Jobs", value: stats.totalJobs, icon: Briefcase, color: "text-[#6C3EF4]", bg: "bg-gradient-to-br from-[#6C3EF4]/10 to-purple-100/60 dark:from-[#6C3EF4]/25 dark:to-purple-900/30", border: "border-purple-200/60 dark:border-purple-500/20", glow: "shadow-purple-100/50 dark:shadow-purple-900/20" },
          { label: "Active Jobs", value: stats.activeJobs, icon: Activity, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-gradient-to-br from-emerald-50 to-emerald-100/60 dark:from-emerald-500/20 dark:to-emerald-900/20", border: "border-emerald-200/60 dark:border-emerald-500/20", glow: "shadow-emerald-100/50 dark:shadow-emerald-900/20" },
          { label: "Paused Jobs", value: stats.pausedJobs, icon: Calendar, color: "text-amber-600 dark:text-amber-400", bg: "bg-gradient-to-br from-amber-50 to-amber-100/60 dark:from-amber-500/20 dark:to-amber-900/20", border: "border-amber-200/60 dark:border-amber-500/20", glow: "shadow-amber-100/50 dark:shadow-amber-900/20" },
          { label: "Applications", value: stats.applications, icon: Users, color: "text-blue-600 dark:text-blue-400", bg: "bg-gradient-to-br from-blue-50 to-blue-100/60 dark:from-blue-500/20 dark:to-blue-900/20", border: "border-blue-200/60 dark:border-blue-500/20", glow: "shadow-blue-100/50 dark:shadow-blue-900/20" },
          { label: "Offers Accepted", value: stats.offersAccepted, icon: CheckCircle2, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-gradient-to-br from-emerald-50 to-teal-100/60 dark:from-emerald-500/20 dark:to-teal-900/20", border: "border-emerald-200/60 dark:border-emerald-500/20", glow: "shadow-emerald-100/50 dark:shadow-emerald-900/20" },
          { label: "Offers Declined", value: stats.offersDeclined, icon: XCircle, color: "text-rose-600 dark:text-rose-400", bg: "bg-gradient-to-br from-rose-50 to-rose-100/60 dark:from-rose-500/20 dark:to-rose-900/20", border: "border-rose-200/60 dark:border-rose-500/20", glow: "shadow-rose-100/50 dark:shadow-rose-900/20" },
        ].map(({ label, value, icon: Icon, color, bg, border, glow }) => (
          <div key={label} className={`relative overflow-hidden bg-white dark:bg-slate-900/80 rounded-2xl border ${border} shadow-sm ${glow} p-4 sm:p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group`}>
            {/* Decorative gradient background */}
            <div className={`absolute inset-0 ${bg} opacity-40 group-hover:opacity-60 transition-opacity duration-300`} />
            <div className="relative">
              <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${bg} flex items-center justify-center mb-3 shadow-sm`}>
                <Icon className={`w-5 h-5 sm:w-[22px] sm:h-[22px] ${color}`} />
              </div>
              <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 truncate">{label}</p>
              <h3 className="text-2xl sm:text-[1.75rem] font-black text-slate-900 dark:text-white tracking-tight leading-none">{value}</h3>
            </div>
          </div>
        ))}
      </div>
      {/* ---------------------------------------- */}

      {/* Filters Panel */}
      <div className="bg-white dark:bg-slate-900/70 p-4 sm:p-5 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col xl:flex-row gap-3.5">
          {/* Search - full width always */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title or skill..."
              className="pl-10 h-11 w-full bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm"
            />
          </div>

          {/* Filter controls - 3 cols on tablet, inline on xl */}
          <div className="grid grid-cols-1 sm:grid-cols-3 xl:flex xl:flex-row gap-3">
            <div className="w-full xl:w-auto">
              <OrganizationFilterDropdown
                organizations={approvedOrganizations}
                value={orgFilter}
                onChange={(val) => { setOrgFilter(val); setCurrentPage(1); }}
              />
            </div>

            <div className="w-full xl:w-auto">
              <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}>
                <SelectTrigger className="h-11 w-full xl:w-[155px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm font-medium">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full xl:w-auto">
              <Select value={typeFilter} onValueChange={(val) => { setTypeFilter(val); setCurrentPage(1); }}>
                <SelectTrigger className="h-11 w-full xl:w-[155px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm font-medium">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Types</SelectItem>
                    {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Clear Filters */}
        {(debouncedSearch || statusFilter !== "all" || typeFilter !== "all" || orgFilter !== "all") && (
          <div className="mt-3 flex justify-end">
            <Button
              variant="outline"
              className="h-9 gap-2 rounded-xl border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-all shadow-sm px-4 font-semibold"
              onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); setOrgFilter("all"); setCurrentPage(1); }}
            >
              <FilterX className="w-3.5 h-3.5" /> Clear Filters
            </Button>
          </div>
        )}
      </div>

      {/* Job Listings Wrapper */}
      <Card className="bg-white dark:bg-slate-900/70 rounded-2xl border border-slate-200/70 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="pb-4 pt-5 border-b border-slate-200/70 dark:border-slate-800 px-5 sm:px-6 bg-slate-50/60 dark:bg-slate-800/30 flex flex-row items-center justify-between gap-3">
          <CardTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {showArchive ? "Archived Postings" : "Current Postings"}
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setShowArchive(!showArchive); setCurrentPage(1); }}
            className="text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 h-9 gap-2 shadow-none rounded-xl shrink-0"
          >
            <Archive className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{showArchive ? "View Current Postings" : "View Archive"}</span>
            <span className="sm:hidden">{showArchive ? "Current" : "Archive"}</span>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <div className="w-8 h-8 border-2 border-[#6C3EF4] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-24 text-slate-500 dark:text-slate-400">
              <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200 dark:border-slate-700">
                <Briefcase className="w-6 h-6 text-slate-400 dark:text-slate-500" />
              </div>
              <p className="font-semibold text-slate-900 dark:text-white text-lg">No jobs found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((job) => {
                const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
                const jobApps = applications.filter((a) => a.job === job.id);
                const jobOrgs = (job.organization_ids || [])
                  .map(id => approvedOrganizations.find(o => o.id === id)?.name || `Org ${id}`);

                const statusColors: Record<string, string> = {
                  active: "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30",
                  paused: "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30",
                  applications_closed: "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30",
                  completed: "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/30",
                  archived: "bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-400 border-slate-300 dark:border-slate-600",
                };
                const defaultColor = "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700";

                const leftAccentColors: Record<string, string> = {
                  active: "from-emerald-450 to-emerald-500",
                  paused: "from-amber-400 to-amber-500",
                  applications_closed: "from-red-400 to-rose-500",
                  completed: "from-blue-400 to-indigo-500",
                  archived: "from-slate-400 to-slate-500",
                };

                return (
                  <div key={job.id} className="transition-all duration-200 relative overflow-hidden pl-1 border-b border-slate-200/70 dark:border-slate-800 last:border-none">
                    {/* Left Accent Color bar */}
                    <div className={`absolute left-0 top-0 bottom-0 w-[4.5px] bg-gradient-to-b ${leftAccentColors[job.status] || "from-slate-300 to-slate-400"}`}></div>

                    <div className="p-5 sm:p-6 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-all duration-300">
                      {/* Flex wrapper for left info & right buttons */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        
                        {/* LEFT: Job Info & Metrics */}
                        <div className="flex-1 min-w-0">
                          {/* Status Badge */}
                          <div className="mb-2.5">
                            <span className={`text-[9px] px-2.5 py-0.5 rounded-md font-black uppercase tracking-wider border whitespace-nowrap ${statusColors[job.status] || defaultColor}`}>
                              {job.status.replace("_", " ")}
                            </span>
                          </div>

                          {/* Title */}
                          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight leading-snug truncate mb-2">{job.title}</h3>

                          {/* Subtitle Metadata */}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-4 font-semibold">
                            <span className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
                              <Building2 className="w-3.5 h-3.5 text-purple-600" />
                              {job.company_name || "Klabo Pvt. Ltd."}
                            </span>
                            <span className="text-slate-300 dark:text-zinc-700">•</span>
                            <span className="flex items-center gap-1">
                              <Briefcase className="w-3.5 h-3.5 text-blue-550 animate-pulse" />
                              {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                            </span>
                            <span className="text-slate-300 dark:text-zinc-700">•</span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-rose-500" />
                              {job.location}
                            </span>
                          </div>

                          {/* Pipeline Metrics Cards */}
                          <div className="flex flex-wrap items-center gap-3.5 mb-4">
                            {[
                              { label: "Applications", value: job.applicant_count || 0, icon: Briefcase, bg: "bg-blue-50/50 border-blue-100 text-blue-700 dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-450" },
                              { label: "Shortlisted", value: job.shortlisted_count || 0, icon: Users, bg: "bg-amber-50/50 border-amber-100 text-amber-705 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400" },
                              { label: "Selected", value: job.selected_count || 0, icon: CheckCircle2, bg: "bg-emerald-50/50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-450" },
                            ].map(({ label, value: v, icon: Icon, bg }) => (
                              <div key={label} className={`border rounded-xl p-3 min-w-[125px] flex flex-col justify-between ${bg} shadow-2xs`}>
                                <div className="flex items-center gap-1.5 mb-1">
                                  <Icon className="w-3.5 h-3.5 shrink-0" />
                                  <span className="text-[10px] uppercase font-black tracking-wider opacity-85">{label}</span>
                                </div>
                                <p className="text-xl font-black leading-none">{v}</p>
                              </div>
                            ))}
                          </div>

                          {/* Footer Meta Dates */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-450 dark:text-slate-500 font-semibold mt-1">
                            {job.deadline && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-rose-500" />
                                <span>Deadline: <span className="text-slate-705 dark:text-slate-300">{new Date(job.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></span>
                              </span>
                            )}
                            {job.created_at && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                                <span>Created: <span className="text-slate-705 dark:text-slate-300">{new Date(job.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></span>
                              </span>
                            )}
                            {job.created_at && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                <span>Updated: <span className="text-slate-705 dark:text-slate-300">{new Date(job.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* RIGHT: Action Buttons Grid */}
                        <div className="flex flex-col gap-2.5 shrink-0 w-full lg:w-auto pt-2 lg:pt-0">
                          {/* Row 1 */}
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              variant="outline"
                              className="h-9 gap-1.5 border-slate-205 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition-all px-4 rounded-xl text-xs"
                              onClick={() => setViewJobDetails(job)}
                            >
                              <Eye className="w-3.5 h-3.5 text-purple-650" /> View
                            </Button>
                            
                            <Button
                              variant="outline"
                              className="h-9 gap-1.5 border-slate-205 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition-all px-4 rounded-xl text-xs"
                              onClick={() => navigate(`/company/jobs/${job.id}/pipeline`)}
                            >
                              <Users className="w-3.5 h-3.5 text-purple-650" /> Applicants
                            </Button>

                            <Button
                              variant="outline"
                              className="h-9 gap-1.5 border-slate-205 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition-all px-4 rounded-xl text-xs"
                              onClick={() => handleEditClick(job)}
                            >
                              <Pencil className="w-3.5 h-3.5 text-purple-650" /> Edit
                            </Button>

                            {/* Pause / Resume */}
                            {job.status === "active" && (
                              <Button 
                                variant="outline" 
                                className="h-9 gap-1.5 border-amber-205 dark:border-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10 font-bold transition-all px-4 rounded-xl text-xs" 
                                onClick={() => handleJobAction(job, 'pause')}
                              >
                                <Pause className="w-3.5 h-3.5 text-amber-600" /> Pause
                              </Button>
                            )}
                            {job.status === "paused" && (
                              <Button 
                                variant="outline" 
                                className="h-9 gap-1.5 border-emerald-250 dark:border-emerald-900/30 text-emerald-705 dark:text-emerald-450 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 font-bold transition-all px-4 rounded-xl text-xs" 
                                onClick={() => handleJobAction(job, 'resume')}
                              >
                                <Play className="w-3.5 h-3.5 text-emerald-600" /> Resume
                              </Button>
                            )}
                          </div>

                          {/* Row 2 */}
                          <div className="flex flex-wrap items-center gap-2">
                            {job.status !== "archived" && (
                              <Button
                                variant="outline"
                                className="h-9 gap-1.5 border-slate-205 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold transition-all px-4 rounded-xl text-xs"
                                onClick={() => handleRepostClick(job)}
                              >
                                <Building2 className="w-3.5 h-3.5 text-purple-655" /> Organizations
                              </Button>
                            )}

                            {/* Close Application / Archive */}
                            {["active", "paused"].includes(job.status) && (
                              <Button 
                                variant="outline" 
                                className="h-9 gap-1.5 border-rose-250 dark:border-rose-900/30 text-rose-700 dark:text-rose-455 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-bold transition-all px-4 rounded-xl text-xs" 
                                onClick={() => handleJobAction(job, 'close_applications')}
                              >
                                <XCircle className="w-3.5 h-3.5 text-rose-600" /> Close Application
                              </Button>
                            )}

                            {["closed", "applications_closed", "completed"].includes(job.status) && (
                              <Button 
                                variant="outline" 
                                className="h-9 gap-1.5 border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-all px-4 rounded-xl text-xs" 
                                onClick={() => handleJobAction(job, 'archive')}
                              >
                                <Archive className="w-3.5 h-3.5 text-slate-500" /> Archive
                              </Button>
                            )}
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
              {/* Pagination Controls */}
              {filtered.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between px-5 sm:px-6 py-4 border-t border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 gap-3">
                  <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    Showing <span className="font-bold text-slate-900 dark:text-white">{Math.min((currentPage - 1) * itemsPerPage + 1, filtered.length)}</span> to <span className="font-bold text-slate-900 dark:text-white">{Math.min(currentPage * itemsPerPage, filtered.length)}</span> of <span className="font-bold text-slate-900 dark:text-white">{filtered.length}</span> jobs
                  </span>
                  {Math.ceil(filtered.length / itemsPerPage) > 1 && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                      </Button>
                      {Array.from({ length: Math.ceil(filtered.length / itemsPerPage) }, (_, i) => i + 1).map((n) => (
                        <Button
                          key={n}
                          variant={n === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(n)}
                          className={`w-8 h-8 p-0 rounded-lg text-xs font-bold ${n === currentPage ? "bg-[#6C3EF4] text-white hover:bg-[#5A32D6] border-transparent" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`}
                        >
                          {n}
                        </Button>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage * itemsPerPage >= filtered.length}
                        onClick={() => setCurrentPage((p) => p + 1)}
                        className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Next <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {profileApp && <ProfileModal app={profileApp} onClose={() => setProfileApp(null)} />}
      {interviewApp && (
        <InterviewDialog app={interviewApp} onClose={() => setInterviewApp(null)} onSend={sendInterview} />
      )}
      {viewJobDetails && (
        <JobDetailsModal job={viewJobDetails} organizations={approvedOrganizations} onClose={() => setViewJobDetails(null)} />
      )}

      {/* Create Job Dialog */}
      <Dialog open={showCreateJob} onOpenChange={setShowCreateJob}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#E5E7EB] shadow-2xl p-0 bg-white">
          <div className="p-6 border-b border-[#E5E7EB] bg-[#F5F6FA]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2.5 text-[#1F2937] text-xl font-bold tracking-tight">
                <Briefcase className="w-5 h-5 text-[#6C3EF4]" /> {repostJobId ? "Add Organizations" : editJobId ? "Edit Job" : "Post a New Role"}
              </DialogTitle>
              <DialogDescription className="text-[#6B7280] text-sm mt-1.5">
                {repostJobId ? "Add more organizations to this job without creating a duplicate posting." : "Provide detailed information to attract top candidates from assigned batches."}
              </DialogDescription>
            </DialogHeader>
          </div>

          <form onSubmit={handleCreateJob} className="p-6 sm:p-8 space-y-6">
            {editJobId && editingJobAppsCount > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-800 text-sm">
                <p className="font-bold mb-1 flex items-center gap-2"><Activity className="w-4 h-4" /> This job already has applications.</p>
                <p>Major fields are locked to protect application integrity. You may update: Deadline, Description, and Instructions. For major changes, create a new job version.</p>
              </div>
            )}
            {repostJobId && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm mb-4">
                <p className="font-bold flex items-center gap-2"><Building2 className="w-4 h-4" /> Adding organizations to an existing job.</p>
                <p>Other fields cannot be modified here. The newly added organizations will inherit the current job details.</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Job Title *</Label>
                <Input required disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)} value={jobForm.title} onChange={(e) => updateJobForm("title", e.target.value)} placeholder="e.g. Senior Frontend Engineer" className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Description *</Label>
                <Textarea required disabled={repostJobId !== null} rows={4} value={jobForm.description} onChange={(e) => updateJobForm("description", e.target.value)} placeholder="Describe the role, responsibilities, and expectations..." className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Job Type *</Label>
                <Select disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)} value={jobForm.job_type} onValueChange={(val) => updateJobForm("job_type", val)}>
                  <SelectTrigger className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm transition-all font-medium disabled:opacity-50">
                    <SelectValue placeholder="Select Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Location *</Label>
                <Input required disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)} value={jobForm.location} onChange={(e) => updateJobForm("location", e.target.value)} placeholder="e.g. Bengaluru, India (Hybrid)" className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500" />
              </div>
              {jobForm.job_type === "internship" ? (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Stipend Type *</Label>
                    <Select
                      disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)}
                      value={
                        jobForm.package === "No Stipend"
                          ? "no_stipend"
                          : jobForm.package === "As per company standards" || jobForm.package === "" || jobForm.package === "0"
                          ? "standards"
                          : "paid"
                      }
                      onValueChange={(val) => {
                        if (val === "no_stipend") {
                          updateJobForm("package", "No Stipend");
                        } else if (val === "standards") {
                          updateJobForm("package", "As per company standards");
                        } else {
                          updateJobForm("package", "");
                        }
                      }}
                    >
                      <SelectTrigger className="h-11 w-full rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm transition-all font-medium disabled:opacity-50">
                        <SelectValue placeholder="Select Stipend Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="paid">Paid Internship</SelectItem>
                          <SelectItem value="no_stipend">No Stipend (Unpaid)</SelectItem>
                          <SelectItem value="standards">As per company standards</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  {jobForm.package !== "No Stipend" && jobForm.package !== "As per company standards" && (
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Stipend (₹/month) *</Label>
                      <Input
                        required
                        disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)}
                        value={jobForm.package === "0" ? "" : jobForm.package}
                        onChange={(e) => updateJobForm("package", e.target.value)}
                        placeholder="e.g. 30000"
                        className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500"
                      />
                      <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-1 font-medium">
                        Enter monthly stipend amount.
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Salary Package (LPA) *</Label>
                  <Input
                    required
                    disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)}
                    value={jobForm.package}
                    onChange={(e) => updateJobForm("package", e.target.value)}
                    placeholder="e.g. 6"
                    className="h-11 rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500"
                  />
                  <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-1 font-medium">
                    Enter annual LPA (e.g. 6 or 4-6). Leave blank or enter 0 for 'As per company standards'.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Application Deadline</Label>
                <DatePicker
                  disabled={repostJobId !== null}
                  min={new Date().toISOString().split("T")[0]}
                  value={jobForm.deadline}
                  onChange={(val) => updateJobForm("deadline", val)}
                  alignRight={true}
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Required Skills *</Label>
                <Textarea required disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)} rows={2} value={jobForm.required_skills} onChange={(e) => updateJobForm("required_skills", e.target.value)} placeholder="e.g. React, Node.js, PostgreSQL (Comma separated values)" className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500" />
              </div>
              <div className="space-y-3 md:col-span-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Organizations *</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {approvedOrganizations.map((org) => {
                    const isOriginal = originalOrgIds.includes(org.id);
                    const isSelected = jobForm.organization_ids.includes(org.id);
                    // In Add Orgs mode (repostJobId), original orgs cannot be modified.
                    const isDisabled = (repostJobId !== null && isOriginal) || (editJobId !== null && editingJobAppsCount > 0);
                    return (
                      <label key={org.id} className={`flex items-center gap-3 rounded-lg border border-[#E5E7EB] px-4 py-3 text-sm font-medium shadow-sm ${isDisabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'bg-white text-[#1F2937]'}`}>
                        <input
                          type="checkbox"
                          checked={jobForm.organization_ids.includes(org.id)}
                          onChange={() => !isDisabled && toggleJobOrganization(org.id)}
                          disabled={isDisabled}
                          className="h-4 w-4 accent-[#6C3EF4]"
                        />
                        <div className="flex flex-col">
                          <span>{org.name}</span>
                          {!org.access_enabled && !isSelected && (
                            <span className="text-[10px] text-orange-600 font-semibold uppercase tracking-wider mt-0.5">
                              Paused
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                  {approvedOrganizations.length === 0 && (
                    <p className="text-sm text-[#6B7280]">No approved organizations available.</p>
                  )}
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Eligibility Criteria</Label>
                <Textarea disabled={repostJobId !== null || (editJobId !== null && editingJobAppsCount > 0)} rows={2} value={jobForm.eligibility} onChange={(e) => updateJobForm("eligibility", e.target.value)} placeholder="e.g. B.Tech CS/IT with minimum 7.5 CGPA..." className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Selection Process / Instructions</Label>
                <Textarea disabled={repostJobId !== null} rows={2} value={jobForm.selection_process} onChange={(e) => updateJobForm("selection_process", e.target.value)} placeholder="e.g. 1. Online Assessment 2. Technical Interview 3. HR Interview" className="resize-none rounded-lg border-[#E5E7EB] focus-visible:ring-2 focus-visible:ring-[#6C3EF4]/20 focus-visible:border-[#6C3EF4] shadow-sm text-sm disabled:bg-gray-50 disabled:text-gray-500" />
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t border-[#E5E7EB]">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-12 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] hover:text-[#1F2937] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-all shadow-sm font-bold text-base"
                onClick={() => { setShowCreateJob(false); resetJobForm(); setRepostJobId(null); setOriginalOrgIds([]); }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creatingJob} className="flex-1 h-12 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white rounded-lg gap-2 transition-all shadow-sm font-bold text-base">
                {creatingJob ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {repostJobId ? "Repost Job" : "Create Posting"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
