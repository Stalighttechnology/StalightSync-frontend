// src/pages/company/JobApplications.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { useParams, useNavigate, Link } from "react-router-dom";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Users, Search, Star, XCircle, CheckCircle2,
  Mail, Calendar, Send, Eye, Briefcase, Building2,
  Loader2, GraduationCap, Award, User, Code, Database, ChevronDown, FilterX, ChevronLeft, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DateTimePicker, DatePicker } from "@/components/ui/date-time-picker";
import { Separator } from "@/components/ui/separator";

interface Application {
  id: number;
  job: number;
  job_title: string;
  company_name: string;
  student:
  | number
  | {
    id?: number | string;
    user_id?: number | string;
    student_name?: string;
    email?: string;
    roll_number?: string;
    batch?: number | string | null;
    batch_name?: string | null;
    branch?: string | null;
    cgpa?: string | number | null;
    phone?: string | null;
    skills?: string[] | string | null;
    resume_url?: string | null;
    tenth_percentage?: string | number | null;
    twelfth_percentage?: string | number | null;
    projects?: any[] | string | null;
    certifications?: any[] | string | null;
    profile_picture_url?: string | null;
    organization_name?: string | null;
  }
  | null;
  student_name: string;
  student_email: string;
  organization_name?: string;
  student_skills: string | null;
  student_summary: string | null;
  student_education: string | null;
  student_work_experience: string | null;
  student_projects: string | null;
  student_certifications: string | null;
  status: "applied" | "shortlisted" | "interview_scheduled" | "rejected" | "selected" | "offer_released" | "offer_accepted" | "offer_declined" | "offer_expired" | "auto_closed";
  offer_ctc?: string;
  offer_joining_date?: string;
  offer_expiry_date?: string;
  offer_location?: string;
  offer_letter_url?: string;
  auto_closed_reason?: string;
  custom_answers: Record<string, string>;
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
  resume_url?: string | null;
}

interface Job {
  id: number;
  title: string;
  applicant_count: number;
}

interface StudentProfile {
  id?: string | number;
  name?: string | null;
  first_name?: string;
  last_name?: string;
  username?: string;
  email?: string;
  createdAt?: string | Date;
  created_at?: string;
  image?: string | null;
  summary?: string | null;
  work_experience?: any[] | string | null;
  projects?: any[] | string | null;
  skills?: string[] | string | null;
  education?: any[] | string | null;
  certifications?: any[] | string | null;
  roll_number?: string | null;
  branch?: string | null;
  cgpa?: string | number | null;
  phone?: string | null;
  resume_url?: string | null;
  tenth_percentage?: string | number | null;
  twelfth_percentage?: string | number | null;
  batch?: { id: string | number; name: string } | string | number | null;
  batch_name?: string | null;
  solved_stats?: {
    sql_solved: number;
    coding_solved: number;
    total_points: number;
  } | null;
}

const STATUS_CFG: Record<string, { label: string; cls: string; sub?: string }> = {
  applied: { label: "Applied", cls: "bg-amber-50 text-amber-700 border border-amber-200" },
  shortlisted: { label: "Shortlisted", cls: "bg-violet-50 text-violet-700 border border-violet-200" },
  interview_scheduled: { label: "Interview Scheduled", cls: "bg-blue-50 text-blue-700 border border-blue-200" },
  rejected: { label: "Rejected", cls: "bg-red-50 text-red-600 border border-red-200" },
  selected: { label: "Selected", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  offer_released: { label: "Offer Released", cls: "bg-blue-50 text-blue-700 border border-blue-200" },
  offer_accepted: { label: "Offer Accepted", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  offer_declined: { label: "Offer Declined", cls: "bg-red-50 text-red-600 border border-red-200" },
  offer_expired: { label: "Offer Expired", cls: "bg-gray-50 text-gray-700 border border-gray-200" },
  auto_closed: { label: "Auto Closed", cls: "bg-gray-100 text-gray-600 border border-gray-300" },
};

const getDisplayName = (profile: StudentProfile | null, fallbackName?: string) =>
  profile?.name ||
  `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() ||
  profile?.username ||
  fallbackName || "Student";

const normalizeBatch = (profile: StudentProfile | null) => {
  if (!profile?.batch) return null;
  if (typeof profile.batch === "object") return profile.batch.name;
  return profile.batch_name || String(profile.batch);
};

const normalizeSkills = (profile: StudentProfile | null, fallbackSkills?: string | null) => {
  if (Array.isArray(profile?.skills)) return profile.skills.filter(Boolean) as string[];
  if (typeof profile?.skills === "string" && profile.skills.trim())
    return profile.skills.split(",").map((s: string) => s.trim()).filter(Boolean);
  return fallbackSkills?.split(",").map((s: string) => s.trim()).filter(Boolean) || [];
};

const buildProfileFromApplication = (app: Application): StudentProfile => {
  const nestedStudent = app.student && typeof app.student === "object" ? app.student : null;
  return {
    name: app.student_name || nestedStudent?.student_name || null,
    email: app.student_email || nestedStudent?.email,
    summary: app.student_summary,
    education: app.student_education,
    work_experience: app.student_work_experience,
    projects: app.student_projects || nestedStudent?.projects,
    certifications: app.student_certifications || nestedStudent?.certifications,
    skills: app.student_skills || nestedStudent?.skills,
    roll_number: nestedStudent?.roll_number || null,
    branch: nestedStudent?.branch || null,
    cgpa: nestedStudent?.cgpa ?? null,
    phone: nestedStudent?.phone || null,
    resume_url: app.resume_url || nestedStudent?.resume_url || null,
    tenth_percentage: nestedStudent?.tenth_percentage ?? null,
    twelfth_percentage: nestedStudent?.twelfth_percentage ?? null,
    batch: nestedStudent?.batch ?? null,
    batch_name: nestedStudent?.batch_name || null,
    image: nestedStudent?.profile_picture_url || null,
  };
};

const renderField = (data: any) => {
  if (!data) return null;
  if (Array.isArray(data)) {
    return (
      <div className="space-y-3">
        {data.map((item: any, index: number) => (
          <div key={index} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <pre className="text-sm whitespace-pre-wrap font-sans text-gray-700">
              {JSON.stringify(item, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <p className="text-sm whitespace-pre-wrap text-gray-700 leading-relaxed">{String(data)}</p>
    </div>
  );
};

const normalizeDateForInput = (value: string | null) => {
  if (!value) return "";
  return value.includes("T") ? value.split("T")[0] : value;
};

const normalizeTimeForInput = (value: string | null) => {
  if (!value) return "";
  return value.length >= 5 ? value.slice(0, 5) : value;
};

const todayForInput = () => new Date().toISOString().split("T")[0];

const nextMinuteForInput = () => new Date(Date.now() + 60000).toTimeString().slice(0, 5);

function JobFilterDropdown({ jobs, value, onChange, alignRight }: { jobs: Job[], value: string, onChange: (val: string) => void, alignRight?: boolean }) {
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

  const filteredJobs = jobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()));
  const selectedJob = jobs.find(j => String(j.id) === value);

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
        className="h-10 w-full flex items-center justify-between rounded-xl border border-gray-200 bg-white px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all text-left"
      >
        <span className="truncate mr-1.5 font-medium">
          {value === "all" ? "All Jobs" : selectedJob?.title || "Unknown Job"}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      
      {open && (
        <div className={`absolute z-10 mt-2 w-full min-w-[240px] rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden ${alignRight ? 'right-0' : 'left-0'}`}>
          <div className="p-2 border-b border-gray-100 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              className="w-full bg-gray-50 border border-gray-100 text-gray-800 outline-none text-sm pl-8 pr-3 py-2 rounded-lg focus:ring-2 focus:ring-violet-300 transition-all placeholder:text-gray-400"
              placeholder="Search jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1.5 custom-scrollbar">
            <button
              onClick={() => { onChange("all"); setOpen(false); setSearch(""); }}
              className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-violet-50 hover:text-violet-700 transition-colors ${value === "all" ? "bg-violet-50 text-violet-700 font-semibold" : "text-gray-700 font-medium"}`}
            >
              All Jobs
            </button>
            {filteredJobs.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">No jobs found</div>
            ) : (
              filteredJobs.map(j => (
                <button
                  key={j.id}
                  title={j.title}
                  onClick={() => { onChange(String(j.id)); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-violet-50 hover:text-violet-700 transition-colors truncate block ${value === String(j.id) ? "bg-violet-50 text-violet-700 font-semibold" : "text-gray-700 font-medium"}`}
                >
                  {j.title}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function OrganizationFilterDropdown({ organizations, value, onChange, alignRight }: { organizations: string[], value: string, onChange: (val: string) => void, alignRight?: boolean }) {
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

  const filteredOrgs = organizations.filter(org => org.toLowerCase().includes(search.toLowerCase()));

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
        className="h-10 w-full flex items-center justify-between rounded-xl border border-gray-200 bg-white px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all text-left"
      >
        <span className="truncate mr-1.5 font-medium">
          {value === "all" ? "All Organizations" : value}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      
      {open && (
        <div className={`absolute z-10 mt-2 w-full min-w-[240px] rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden ${alignRight ? 'right-0' : 'left-0'}`}>
          <div className="p-2 border-b border-gray-100 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              className="w-full bg-gray-50 border border-gray-100 text-gray-800 outline-none text-sm pl-8 pr-3 py-2 rounded-lg focus:ring-2 focus:ring-violet-300 transition-all placeholder:text-gray-400"
              placeholder="Search organizations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1.5 custom-scrollbar">
            <button
              onClick={() => { onChange("all"); setOpen(false); setSearch(""); }}
              className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-violet-50 hover:text-violet-700 transition-colors ${value === "all" ? "bg-violet-50 text-violet-700 font-semibold" : "text-gray-700 font-medium"}`}
            >
              All Organizations
            </button>
            {filteredOrgs.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">No organizations found</div>
            ) : (
              filteredOrgs.map((org, i) => (
                <button
                  key={i}
                  title={org}
                  onClick={() => { onChange(org); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-violet-50 hover:text-violet-700 transition-colors truncate block ${value === org ? "bg-violet-50 text-violet-700 font-semibold" : "text-gray-700 font-medium"}`}
                >
                  {org}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompanyJobApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [jobFilter, setJobFilter] = useState(jobId || "all");
  const [orgFilter, setOrgFilter] = useState("all");
  const [updating, setUpdating] = useState<number | null>(null);
  const [profileApp, setProfileApp] = useState<Application | null>(null);
  const [profileDetails, setProfileDetails] = useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [interviewApp, setInterviewApp] = useState<Application | null>(null);
  const [interviewForm, setInterviewForm] = useState({ date: "", time: "", location: "", message: "" });
  const [sendingInterview, setSendingInterview] = useState(false);

  const [offerApp, setOfferApp] = useState<Application | null>(null);
  const [offerForm, setOfferForm] = useState({
    offer_ctc: "",
    offer_location: "",
    offer_joining_date: "",
    offer_expiry_date: "",
  });
  const [offerFile, setOfferFile] = useState<File | null>(null);
  const [sendingOffer, setSendingOffer] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([API.get("/job-applications/"), API.get("/jobs/")])
      .then(([appsRes, jobsRes]) => {
        const rawApps = appsRes.data.applications || [];
        const mappedApps = rawApps.map((a: any) => ({
          ...a,
          status: a.status === "shortlisted" && a.interview_date ? "interview_scheduled" : a.status
        }));
        setApps(mappedApps);
        setJobs(jobsRes.data.jobs || []);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, jobFilter, orgFilter, sortBy]);

  const handleViewProfile = (app: Application) => {
    setProfileApp(app);
    setProfileDetails(buildProfileFromApplication(app));
    setProfileLoading(true);

    API.get(`/company/job-applications/${app.id}/student-profile/`)
      .then((res) => {
        const raw = res.data || {};
        if (raw.user || raw.student_profile) {
          const u = raw.user || {};
          const sp = raw.student_profile || {};
          const toText = (v: any) => {
            if (!v && v !== 0) return "";
            if (Array.isArray(v)) return v.join("\n\n");
            if (typeof v === "object") return JSON.stringify(v, null, 2);
            return String(v);
          };
          const merged = {
            student_name: (u.first_name || u.name || u.username || "") + (u.last_name ? ` ${u.last_name}` : ""),
            student_email: u.email || u.username || "",
            summary: toText(u.summary || sp.summary || ""),
            work_experience: sp.work_experience || u.work_experience || [],
            projects: sp.projects || u.projects || [],
            skills: (Array.isArray(u.skills) ? u.skills : typeof u.skills === "string" ? u.skills.split(",").map((s: string) => s.trim()) : (Array.isArray(sp.skills) ? sp.skills : (sp.skills ? (typeof sp.skills === "string" ? sp.skills.split(",").map((s: string) => s.trim()) : []) : []))),
            education: sp.education || u.education || [],
            certifications: sp.certifications || u.certifications || [],
            user: u,
            student_profile: sp,
            application: raw.application || null,
            image: sp.profile_picture_url || u.profile_picture_url || null,
            solved_stats: raw.solved_stats || null,
            resume_url: app.resume_url || raw.application?.resume_url || sp.resume_url || u.resume_url || null,
          };
          setProfileDetails((prev) => ({ ...prev, ...merged }));
          return;
        }
        setProfileDetails((prev) => ({ ...prev, ...raw }));
      })
      .catch((error) => {
        console.error("Error fetching company student profile:", error);
        toast.error("Could not load full student profile");
      })
      .finally(() => setProfileLoading(false));
  };

  const closeProfileDialog = () => {
    setProfileApp(null);
    setProfileDetails(null);
    setProfileLoading(false);
  };

  const updateStatus = async (id: number, status: string) => {
    setUpdating(id);
    try {
      await API.post(`/job-applications/${id}/status/`, { status });
      toast.success(`Candidate ${status}`);
      setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status: status as Application["status"] } : a)));
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Update failed");
    } finally {
      setUpdating(null);
    }
  };

  const sendInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewApp) return;

    if (!interviewForm.date || !interviewForm.time || !interviewForm.location.trim()) {
      toast.error("Date, time, and location are required");
      return;
    }

    const selectedDateTime = new Date(`${interviewForm.date}T${interviewForm.time}`);
    if (selectedDateTime < new Date()) {
      toast.error("Interview cannot be scheduled in the past");
      return;
    }

    setSendingInterview(true);
    try {
      await API.post(`/job-applications/${interviewApp.id}/interview/`, interviewForm);
      
      toast.success("Interview details sent!");
      setApps((prev) =>
        prev.map((a) =>
          a.id === interviewApp.id
            ? { ...a, status: "interview_scheduled", interview_date: interviewForm.date, interview_time: interviewForm.time, interview_location: interviewForm.location, interview_message: interviewForm.message }
            : a
        )
      );
      setInterviewApp(null);
      setInterviewForm({ date: "", time: "", location: "", message: "" });
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to send interview details");
    } finally {
      setSendingInterview(false);
    }
  };

  const sendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerApp) return;

    if (!offerForm.offer_ctc || !offerForm.offer_location || !offerForm.offer_joining_date || !offerForm.offer_expiry_date) {
      toast.error("Please fill all required offer fields.");
      return;
    }

    setSendingOffer(true);
    try {
      const formData = new FormData();
      formData.append("offer_ctc", offerForm.offer_ctc);
      formData.append("offer_location", offerForm.offer_location);
      formData.append("offer_joining_date", offerForm.offer_joining_date);
      formData.append("offer_expiry_date", offerForm.offer_expiry_date);
      if (offerFile) {
        formData.append("offer_letter", offerFile);
      }

      await API.post(`/company/job-applications/${offerApp.id}/offer/`, formData);
      toast.success("Offer released successfully!");
      fetchData(); // Refresh to get the new status and fields
      setOfferApp(null);
      setOfferForm({ offer_ctc: "", offer_location: "", offer_joining_date: "", offer_expiry_date: "" });
      setOfferFile(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to release offer");
    } finally {
      setSendingOffer(false);
    }
  };

  const filtered = apps.filter((a) => {
    const nested = a.student && typeof a.student === "object" ? a.student : null;
    const studentName = nested?.student_name || a.student_name || "";
    const studentEmail = nested?.email || a.student_email || "";
    const matchSearch = !search || studentName.toLowerCase().includes(search.toLowerCase()) || studentEmail.toLowerCase().includes(search.toLowerCase());
    
    let matchStatus = false;
    if (statusFilter === "all") {
      matchStatus = true;
    } else if (statusFilter === "offer") {
      matchStatus = a.status.startsWith("offer_");
    } else {
      matchStatus = a.status === statusFilter;
    }

    if (jobFilter !== "all" && String(a.job) !== jobFilter) return false;

    const organizationName = a.organization_name || nested?.organization_name || "Unknown Organization";
    
    if (orgFilter !== "all" && organizationName !== orgFilter) return false;

    return matchSearch && matchStatus;
  });

  const uniqueOrganizations = Array.from(new Set(apps.map(a => {
    const nested = a.student && typeof a.student === "object" ? a.student : null;
    return a.organization_name || nested?.organization_name || "Unknown Organization";
  }))).filter(Boolean).sort();

  const counts: Record<string, number> = { 
    all: apps.length, 
    applied: 0, 
    shortlisted: 0, 
    interview_scheduled: 0,
    selected: 0, 
    rejected: 0,
    offer_released: 0,
    offer_accepted: 0,
    offer_declined: 0,
    offer_expired: 0
  };
  apps.forEach((a) => { 
    if (counts[a.status] !== undefined) {
      counts[a.status]++;
    }
  });

  const profileSkills = normalizeSkills(profileDetails, profileApp?.student_skills || (profileApp?.student && typeof profileApp.student === "object" ? (Array.isArray(profileApp.student.skills) ? profileApp.student.skills.join(",") : profileApp.student.skills) : null));
  const displayName = getDisplayName(profileDetails, profileApp?.student_name || (profileApp?.student && typeof profileApp.student === "object" ? profileApp.student.student_name : undefined));
  const batchName = normalizeBatch(profileDetails);
  const hasRichProfileData =
    Boolean(profileDetails?.summary) ||
    (Array.isArray(profileDetails?.education) && profileDetails.education.length > 0) ||
    (Array.isArray(profileDetails?.work_experience) && profileDetails.work_experience.length > 0) ||
    profileSkills.length > 0 ||
    (Array.isArray(profileDetails?.projects) && profileDetails.projects.length > 0) ||
    (Array.isArray(profileDetails?.certifications) && profileDetails.certifications.length > 0);

  const studentEmailForHistory = profileDetails?.email || profileApp?.student_email || (profileApp?.student && typeof profileApp.student === 'object' ? profileApp.student.email : null);
  const companyApps = studentEmailForHistory ? apps.filter(a => {
    const aEmail = a.student_email || (a.student && typeof a.student === 'object' ? a.student.email : null);
    return aEmail === studentEmailForHistory;
  }).sort((a, b) => new Date(b.applied_at || 0).getTime() - new Date(a.applied_at || 0).getTime()) : [];

  return (
    <div className="w-full space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Job Applications</h2>
          <p className="text-gray-500 text-sm mt-0.5">All applicants across your job postings</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="flex flex-wrap gap-4 justify-center w-full">
        {([
          { key: "applied", label: "Applied", icon: Send, theme: "blue" as const },
          { key: "shortlisted", label: "Shortlisted", icon: Star, theme: "orange" as const },
          { key: "interview_scheduled", label: "Interviews Scheduled", icon: Calendar, theme: "purple" as const },
          { key: "selected", label: "Selected", icon: CheckCircle2, theme: "emerald" as const },
          { key: "rejected", label: "Rejected", icon: XCircle, theme: "red" as const },
          { key: "offer_released", label: "Offers Released", icon: Mail, theme: "indigo" as const },
          { key: "offer_accepted", label: "Offers Accepted", icon: CheckCircle2, theme: "emerald" as const },
          { key: "offer_declined", label: "Offers Declined", icon: XCircle, theme: "red" as const },
          { key: "offer_expired", label: "Offers Expired", icon: Calendar, theme: "orange" as const },
        ] as const).map(({ key, label, icon: Icon, theme }) => {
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
            purple: {
              bg: "bg-purple-50/40 dark:bg-purple-950/10",
              border: "border-purple-100 dark:border-purple-900/30",
              text: "text-purple-600 dark:text-purple-400",
              iconBg: "bg-purple-100/60 dark:bg-purple-900/30",
              iconColor: "text-purple-600 dark:text-purple-400"
            },
            emerald: {
              bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
              border: "border-emerald-100 dark:border-emerald-900/30",
              text: "text-emerald-600 dark:text-emerald-400",
              iconBg: "bg-emerald-100/60 dark:bg-emerald-900/30",
              iconColor: "text-emerald-600 dark:text-emerald-400"
            },
            red: {
              bg: "bg-rose-50/40 dark:bg-rose-950/10",
              border: "border-rose-100 dark:border-rose-900/30",
              text: "text-rose-600 dark:text-rose-400",
              iconBg: "bg-rose-100/60 dark:bg-rose-900/30",
              iconColor: "text-rose-600 dark:text-rose-400"
            },
            indigo: {
              bg: "bg-indigo-50/40 dark:bg-indigo-950/10",
              border: "border-indigo-100 dark:border-indigo-900/30",
              text: "text-indigo-600 dark:text-indigo-400",
              iconBg: "bg-indigo-100/60 dark:bg-indigo-900/30",
              iconColor: "text-indigo-600 dark:text-indigo-400"
            }
          };
          const cfg = themeClasses[theme] || themeClasses.blue;
          return (
            <div
              key={key}
              className={`relative rounded-2xl border ${cfg.bg} ${cfg.border} bg-white dark:bg-slate-900/60
                transition-all duration-300 overflow-hidden group cursor-pointer hover:shadow-md
                h-28 w-[calc(50%-8px)] sm:w-[calc(33.333%-11px)] lg:w-[calc(20%-13px)] min-w-[160px] flex-grow-0 flex-shrink-0
                ${statusFilter === key ? "ring-2 ring-violet-500/30 border-violet-500 shadow-sm" : "shadow-sm"}`}
              onClick={() => { setStatusFilter(statusFilter === key ? "all" : key); setCurrentPage(1); }}
            >
              <div className="p-4 w-full h-full flex flex-col justify-between">
                <div className="flex items-start justify-between gap-1 w-full">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-left line-clamp-1">
                    {label}
                  </p>
                  <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${cfg.iconBg}`}>
                    <span className="flex items-center justify-center w-3.5 h-3.5" style={{ color: "currentColor" }}>
                      <Icon className={`w-3.5 h-3.5 ${cfg.iconColor}`} />
                    </span>
                  </div>
                </div>
                <div className={`text-2xl font-black ${cfg.text} tracking-tight leading-none text-left`}>
                  {counts[key] || 0}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 bg-white border border-gray-200 shadow-sm p-4 sm:p-5 rounded-2xl items-end">
        <div className="lg:col-span-2 xl:col-span-2 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search applicants..."
            className="pl-10 h-10 w-full bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
          />
        </div>
        <div className="w-full">
          <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}>
            <SelectTrigger className="h-10 w-full rounded-xl border border-gray-200 bg-white px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-700 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all font-medium">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="shortlisted">Shortlisted</SelectItem>
                <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                <SelectItem value="selected">Selected</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="offer">Offers</SelectItem>
                <SelectItem value="auto_closed">Auto Closed</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        
        <div className="w-full">
          <JobFilterDropdown 
            jobs={jobs} 
            value={jobFilter} 
            onChange={(val) => { setJobFilter(val); setCurrentPage(1); }} 
          />
        </div>

        <div className="w-full">
          <OrganizationFilterDropdown
            organizations={uniqueOrganizations}
            value={orgFilter}
            onChange={(val) => { setOrgFilter(val); setCurrentPage(1); }}
            alignRight={true}
          />
        </div>

        <div className="w-full flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <Select value={sortBy} onValueChange={(val) => { setSortBy(val); setCurrentPage(1); }}>
              <SelectTrigger className="h-10 w-full rounded-xl border border-gray-200 bg-white px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-700 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all font-medium">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          
          {(search || statusFilter !== "all" || jobFilter !== "all" || orgFilter !== "all" || sortBy !== "newest") && (
            <Button
              variant="outline"
              title="Clear all filters"
              className="h-10 w-10 p-0 shrink-0 rounded-xl border border-gray-200 text-gray-500 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-200 transition-all shadow-sm"
              onClick={() => { setSearch(""); setStatusFilter("all"); setJobFilter("all"); setOrgFilter("all"); setSortBy("newest"); setCurrentPage(1); }}
            >
              <FilterX className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Applicants List */}
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-500" />
            Applicants
            {filtered.length > 0 && (
              <span className="ml-auto text-xs font-medium text-gray-400">{filtered.length} results</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center h-36">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-gray-500">
                {apps.length === 0 ? "No applications yet" : "No applicants match your filters"}
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-50">
              {[...filtered].sort((a, b) => {
                const dateA = new Date(a.applied_at || 0).getTime();
                const dateB = new Date(b.applied_at || 0).getTime();
                return sortBy === "newest" ? dateB - dateA : dateA - dateB;
              }).slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((app) => {
                const cfg = STATUS_CFG[app.status] || STATUS_CFG.applied;
                const isUpd = updating === app.id;
                const nested = app.student && typeof app.student === "object" ? app.student : null;
                const studentName = nested?.student_name || app.student_name || "Student";
                const organizationName = app.organization_name || nested?.organization_name || "Unknown Organization";

                return (
                  <div
                    key={app.id}
                    className="px-5 py-4 hover:bg-gray-50 transition-colors duration-150"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Left */}
                      <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
                        {nested?.profile_picture_url ? (
                          <img src={nested.profile_picture_url} alt={studentName} className="w-9 h-9 rounded-xl object-cover flex-shrink-0 shadow-sm border border-gray-100" />
                        ) : (
                          <div className="w-9 h-9 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                            <span className="text-sm font-semibold text-white">
                              {studentName[0]?.toUpperCase() || "?"}
                            </span>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 text-sm">{studentName}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3 h-3 text-gray-400" />
                            <span className="truncate">{organizationName}</span>
                          </p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3 text-gray-400" /> Applied on {new Date(app.applied_at || 0).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Right */}
                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                        <div className="flex flex-col items-start sm:items-end gap-0.5 sm:mr-2">
                          <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${cfg.cls}`}>{cfg.label}</span>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1 rounded-lg border-gray-200 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-300 transition-all duration-200"
                          onClick={() => handleViewProfile(app)}
                        >
                          <Eye className="w-3 h-3" /> View Profile
                        </Button>

                        {app.status === "applied" && (
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.03] hover:shadow-sm text-white h-7 text-xs gap-1 rounded-lg transition-all duration-200"
                            disabled={isUpd}
                            onClick={() => updateStatus(app.id, "shortlisted")}
                          >
                            <Star className="w-3 h-3" /> Shortlist
                          </Button>
                        )}

                        {app.status === "shortlisted" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1 rounded-lg border-blue-500 text-blue-600 hover:bg-blue-50 hover:scale-[1.03] transition-all duration-200"
                            onClick={() => {
                              setInterviewApp(app);
                              setInterviewForm({
                                date: normalizeDateForInput(app.interview_date),
                                time: normalizeTimeForInput(app.interview_time),
                                location: app.interview_location || "",
                                message: app.interview_message || "",
                              });
                            }}
                          >
                            <Calendar className="w-3 h-3" /> Schedule Interview
                          </Button>
                        )}

                        {app.status === "interview_scheduled" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1 rounded-lg border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:scale-[1.03] transition-all duration-200"
                            disabled={isUpd}
                            onClick={() => updateStatus(app.id, "selected")}
                          >
                            <CheckCircle2 className="w-3 h-3" /> Select
                          </Button>
                        )}

                        {app.status === "selected" && (
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:scale-[1.03] hover:shadow-sm text-white h-7 text-xs gap-1 rounded-lg transition-all duration-200"
                            disabled={isUpd}
                            onClick={() => {
                              setOfferApp(app);
                              setOfferForm({ offer_ctc: "", offer_location: "", offer_joining_date: "", offer_expiry_date: "" });
                              setOfferFile(null);
                            }}
                          >
                            <Award className="w-3 h-3" /> Release Offer
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Pagination Controls */}
            {filtered.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-[#E5E7EB] bg-[#F9FAFB] gap-3">
                <span className="text-sm text-[#6B7280] font-medium">
                  Showing <span className="font-bold text-[#1F2937]">{Math.min((currentPage - 1) * itemsPerPage + 1, filtered.length)}</span> to <span className="font-bold text-[#1F2937]">{Math.min(currentPage * itemsPerPage, filtered.length)}</span> of <span className="font-bold text-[#1F2937]">{filtered.length}</span> applications
                </span>
                {Math.ceil(filtered.length / itemsPerPage) > 1 && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="h-8 px-2.5 rounded-lg border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                    </Button>
                    {Array.from({ length: Math.ceil(filtered.length / itemsPerPage) }, (_, i) => i + 1).map((n) => (
                      <Button
                        key={n}
                        variant={n === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(n)}
                        className={`w-8 h-8 p-0 rounded-lg text-xs font-bold ${n === currentPage ? "bg-[#7C3AED] text-white hover:bg-[#6D28D9] border-transparent" : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                      >
                        {n}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage * itemsPerPage >= filtered.length}
                      onClick={() => setCurrentPage((p) => p + 1)}
                      className="h-8 px-2.5 rounded-lg border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100"
                    >
                      Next <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Profile Dialog */}
      <Dialog open={Boolean(profileApp)} onOpenChange={(open) => !open && closeProfileDialog()}>
        <DialogContent className="sm:max-w-3xl h-[90vh] flex flex-col rounded-2xl border-0 shadow-2xl p-0 overflow-hidden">
          <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-6 flex-shrink-0">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-white">
                {profileDetails?.image ? (
                  <img src={profileDetails.image} alt={displayName} className="w-12 h-12 rounded-xl object-cover border-2 border-white/30" />
                ) : (
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30">
                    <span className="text-white font-bold text-lg">{displayName.charAt(0).toUpperCase()}</span>
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold text-lg">{displayName}</span>
                    <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full border border-white/30">Student</span>
                  </div>
                  <p className="text-violet-200 text-sm mt-0.5">{profileDetails?.email || profileApp?.student_email}</p>
                </div>
              </DialogTitle>
              <DialogDescription className="text-violet-200/80 text-xs mt-1">Complete student profile</DialogDescription>
            </DialogHeader>
          </div>

          <ScrollArea className="flex-1 px-6 py-5">
            {profileLoading ? (
              <div className="flex justify-center items-center py-16">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Solved Stats Section */}
                {profileDetails?.solved_stats && (
                  <div className="grid grid-cols-3 gap-4 bg-gradient-to-br from-violet-50/50 via-indigo-50/30 to-purple-50/50 border border-violet-100/80 p-5 rounded-2xl shadow-sm">
                    <div className="flex flex-col items-center justify-center text-center p-2 rounded-xl bg-white/60 backdrop-blur-sm border border-violet-50/50">
                      <div className="p-2 bg-amber-50 rounded-lg text-amber-600 mb-1.5">
                        <Database className="w-4 h-4" />
                      </div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">SQL Solved</p>
                      <p className="text-lg font-extrabold text-gray-900 mt-0.5">{profileDetails.solved_stats.sql_solved}</p>
                    </div>
                    <div className="flex flex-col items-center justify-center text-center p-2 rounded-xl bg-white/60 backdrop-blur-sm border border-violet-50/50">
                      <div className="p-2 bg-blue-50 rounded-lg text-blue-600 mb-1.5">
                        <Code className="w-4 h-4" />
                      </div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Coding Solved</p>
                      <p className="text-lg font-extrabold text-gray-900 mt-0.5">{profileDetails.solved_stats.coding_solved}</p>
                    </div>
                    <div className="flex flex-col items-center justify-center text-center p-2 rounded-xl bg-white/60 backdrop-blur-sm border border-violet-50/50">
                      <div className="p-2 bg-violet-550/10 text-violet-600 bg-violet-50 rounded-lg mb-1.5 animate-pulse">
                        <Award className="w-4 h-4" />
                      </div>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Total Points</p>
                      <p className="text-lg font-extrabold text-violet-600 mt-0.5">{profileDetails.solved_stats.total_points}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-violet-500" /> Basic Information
                  </h3>
                  {batchName && (
                    <div className="rounded-xl bg-violet-50 border border-violet-100 p-4">
                      <p className="text-xs text-violet-500 font-semibold uppercase tracking-wider">Batch</p>
                      <p className="font-semibold text-gray-900 mt-1">{batchName}</p>
                    </div>
                  )}
                </div>

                <Separator className="bg-gray-100" />

                {companyApps.length > 1 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-violet-500" /> Applications with Your Company
                      </h3>
                      <div className="rounded-xl border border-gray-100 bg-gray-50 overflow-hidden">
                        <div className="divide-y divide-gray-100">
                          {companyApps.map(a => {
                            const cCfg = STATUS_CFG[a.status] || STATUS_CFG.applied;
                            return (
                              <div key={a.id} className="p-3 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">{a.job_title}</p>
                                  <p className="text-xs text-gray-500 mt-0.5">Applied on {new Date(a.applied_at || 0).toLocaleDateString()}</p>
                                </div>
                                <span className={`text-[10px] px-2 py-0.5 rounded font-medium whitespace-nowrap ${cCfg.cls}`}>
                                  {cCfg.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {profileDetails?.summary && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-violet-500" /> About
                      </h3>
                      <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
                        <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{profileDetails.summary}</p>
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {profileDetails?.education && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <GraduationCap className="h-3.5 w-3.5 text-violet-500" /> Education
                      </h3>
                      {renderField(profileDetails.education)}
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {profileDetails?.work_experience && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-violet-500" /> Work Experience
                      </h3>
                      {renderField(profileDetails.work_experience)}
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {profileSkills.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Award className="h-3.5 w-3.5 text-violet-500" /> Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profileSkills.map((skill, index) => (
                          <span key={`${skill}-${index}`} className="bg-violet-50 text-violet-700 border border-violet-200 text-xs px-2.5 py-1 rounded-md font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {profileDetails?.projects && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-violet-500" /> Projects
                      </h3>
                      {renderField(profileDetails.projects)}
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {profileDetails?.certifications && (
                  <>
                    <div className="space-y-3">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Award className="h-3.5 w-3.5 text-violet-500" /> Certifications
                      </h3>
                      {renderField(profileDetails.certifications)}
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {/* Interview Information Section */}
                {profileApp?.interview_date && (
                  <>
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-blue-500" /> Interview Details
                      </h3>
                      
                      <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-5 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Interview Status</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">
                              {profileApp?.status === "interview_scheduled" ? "Scheduled" : 
                               profileApp?.status === "selected" || ["offer_released", "offer_accepted", "offer_declined", "offer_expired"].includes(profileApp?.status || "") ? "Completed" : "Scheduled"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Date</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">{profileApp?.interview_date || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Time</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">{profileApp?.interview_time || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Location / Link</p>
                            <p className="text-sm font-semibold text-blue-600 mt-1 hover:underline break-all">
                              {profileApp?.interview_location?.startsWith('http') ? (
                                <a href={profileApp.interview_location} target="_blank" rel="noreferrer">{profileApp.interview_location}</a>
                              ) : (
                                profileApp?.interview_location || "N/A"
                              )}
                            </p>
                          </div>
                        </div>

                        {profileApp?.interview_message && (
                          <div className="mt-2 pt-4 border-t border-blue-100">
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-2">Message to Candidate</p>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{profileApp.interview_message}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {/* Offer Information Section */}
                {["offer_released", "offer_accepted", "offer_declined", "offer_expired"].includes(profileApp?.status || "") && (
                  <>
                    <div className="space-y-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        <Award className="h-3.5 w-3.5 text-violet-500" /> Offer Information
                      </h3>
                      
                      <div className="rounded-xl bg-violet-50/50 border border-violet-100 p-5 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Offer Status</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">
                              {profileApp?.status === "offer_released" ? "Awaiting Student Response" : 
                               profileApp?.status === "offer_accepted" ? "Student Accepted" :
                               profileApp?.status === "offer_declined" ? "Student Declined" :
                               profileApp?.status === "offer_expired" ? "Offer Expired" : ""}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">CTC</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">{profileApp?.offer_ctc || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Location</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">{profileApp?.offer_location || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Joining Date</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">
                              {profileApp?.offer_joining_date ? new Date(profileApp.offer_joining_date).toLocaleDateString() : "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Expiry Date</p>
                            <p className="text-sm font-semibold text-gray-900 mt-1">
                              {profileApp?.offer_expiry_date ? new Date(profileApp.offer_expiry_date).toLocaleDateString() : "N/A"}
                            </p>
                          </div>
                        </div>

                        {profileApp?.status === "offer_declined" && (
                          <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-lg">
                            <p className="text-sm font-medium text-red-700">Student declined the offer.</p>
                          </div>
                        )}
                        {profileApp?.status === "offer_expired" && (
                          <div className="mt-2 p-3 bg-amber-50 border border-amber-100 rounded-lg">
                            <p className="text-sm font-medium text-amber-700">Offer expired before student response.</p>
                          </div>
                        )}

                        {profileApp?.offer_letter_url && (
                          <div className="mt-4 pt-4 border-t border-violet-100">
                            <a href={profileApp.offer_letter_url} target="_blank" rel="noreferrer" className="inline-flex text-xs font-semibold text-violet-600 hover:text-violet-700 bg-violet-100 hover:bg-violet-200 px-3 py-1.5 rounded-lg transition-colors items-center gap-1.5">
                              <Eye className="w-3.5 h-3.5" /> View Offer Letter
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                    <Separator className="bg-gray-100" />
                  </>
                )}

                {!hasRichProfileData && (
                  <div className="text-center py-12 text-gray-400">
                    <User className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p className="text-sm">This student hasn't completed their profile yet.</p>
                  </div>
                )}

                {(profileApp?.status === "applied" || profileApp?.status === "shortlisted") && (
                  <div className="mt-8 pt-4">
                    <h3 className="text-xs font-semibold text-red-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                      <XCircle className="h-3.5 w-3.5" /> Danger Zone
                    </h3>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-red-900">Reject Candidate</p>
                        <p className="text-xs text-red-700 mt-0.5">This will move the candidate to the rejected state. They will be notified if your settings are configured to do so.</p>
                      </div>
                      <Button
                        variant="destructive"
                        className="flex-shrink-0 bg-red-600 hover:bg-red-700"
                        disabled={updating === profileApp?.id}
                        onClick={() => {
                          if (profileApp) {
                            updateStatus(profileApp.id, "rejected");
                            closeProfileDialog();
                          }
                        }}
                      >
                        Reject Candidate
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <div className="px-6 py-4 border-t border-gray-100 flex-shrink-0 flex justify-between items-center bg-gray-50">
            {profileDetails?.resume_url ? (
              <a
                href={profileDetails.resume_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer"
              >
                <Briefcase className="w-4 h-4" /> View Resume
              </a>
            ) : (
              <div />
            )}
            <Button
              variant="outline"
              onClick={closeProfileDialog}
              className="h-10 px-6 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Interview Dialog */}
      {interviewApp && (
        <Dialog open onOpenChange={() => setInterviewApp(null)}>
          <DialogContent className="max-w-md rounded-2xl border-0 shadow-2xl p-0">
            <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-5 rounded-t-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-white">
                  <Calendar className="w-5 h-5" /> Schedule Interview
                </DialogTitle>
                <DialogDescription className="text-violet-200 text-sm mt-0.5">
                  For {interviewApp.student && typeof interviewApp.student === "object" ? interviewApp.student.student_name : interviewApp.student_name}
                </DialogDescription>
              </DialogHeader>
            </div>
            <form onSubmit={sendInterview} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Date & Time *</Label>
                <DateTimePicker
                  min={new Date().toISOString().slice(0, 16)}
                  value={interviewForm.date && interviewForm.time ? `${interviewForm.date}T${interviewForm.time}` : ""}
                  onChange={(val) => {
                    if (!val) {
                      setInterviewForm((p) => ({ ...p, date: "", time: "" }));
                    } else {
                      const [datePart, timePart] = val.split("T");
                      setInterviewForm((p) => ({ ...p, date: datePart, time: timePart }));
                    }
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Location / Mode *</Label>
                <Input
                  required
                  value={interviewForm.location}
                  placeholder="Google Meet / Office"
                  onChange={(e) => setInterviewForm((p) => ({ ...p, location: e.target.value }))}
                  className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Message</Label>
                <Textarea
                  rows={3}
                  value={interviewForm.message}
                  className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                  placeholder="Additional instructions..."
                  onChange={(e) => setInterviewForm((p) => ({ ...p, message: e.target.value }))}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
                  onClick={() => setInterviewApp(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={sendingInterview}
                  className="flex-1 h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.02] hover:shadow-md text-white rounded-xl gap-2 transition-all duration-200"
                >
                  {sendingInterview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Send Details
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
      {/* Offer Dialog */}
      {offerApp && (
        <Dialog open onOpenChange={() => { setOfferApp(null); setOfferFile(null); }}>
          <DialogContent className="max-w-md rounded-2xl border-0 shadow-2xl p-0">
            <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-5 rounded-t-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-white">
                  <Award className="w-5 h-5" /> Release Offer
                </DialogTitle>
                <DialogDescription className="text-violet-200 text-sm mt-0.5">
                  For {offerApp.student && typeof offerApp.student === "object" ? offerApp.student.student_name : offerApp.student_name}
                </DialogDescription>
              </DialogHeader>
            </div>
            <form onSubmit={sendOffer} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">CTC *</Label>
                  <Input
                    required
                    placeholder="e.g. 12 LPA"
                    value={offerForm.offer_ctc}
                    onChange={(e) => setOfferForm((p) => ({ ...p, offer_ctc: e.target.value }))}
                    className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Location *</Label>
                  <Input
                    required
                    placeholder="e.g. Bangalore"
                    value={offerForm.offer_location}
                    onChange={(e) => setOfferForm((p) => ({ ...p, offer_location: e.target.value }))}
                    className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Joining Date *</Label>
                  <DatePicker
                    min={offerForm.offer_expiry_date || todayForInput()}
                    value={offerForm.offer_joining_date}
                    onChange={(val) => setOfferForm((p) => ({ ...p, offer_joining_date: val }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Offer Expires *</Label>
                  <DatePicker
                    min={todayForInput()}
                    value={offerForm.offer_expiry_date}
                    onChange={(val) => {
                      const newExpiry = val;
                      setOfferForm((p) => {
                        // If joining date is earlier than new expiry, reset joining date
                        const updates: any = { offer_expiry_date: newExpiry };
                        if (p.offer_joining_date && new Date(p.offer_joining_date) < new Date(newExpiry)) {
                          updates.offer_joining_date = "";
                        }
                        return { ...p, ...updates };
                      });
                    }}
                    alignRight={true}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Offer Letter (PDF/Image)</Label>
                <Input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => setOfferFile(e.target.files?.[0] || null)}
                  className="h-10 rounded-xl border-gray-200 file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
                  onClick={() => { setOfferApp(null); setOfferFile(null); }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={sendingOffer}
                  className="flex-1 h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.02] hover:shadow-md text-white rounded-xl gap-2 transition-all duration-200"
                >
                  {sendingOffer ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4" />}
                  Release Offer
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
