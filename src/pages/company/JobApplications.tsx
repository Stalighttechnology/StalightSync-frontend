// src/pages/company/JobApplications.tsx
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
  Users,
  Search,
  Star,
  XCircle,
  CheckCircle2,
  Mail,
  Calendar,
  Send,
  Eye,
  Briefcase,
  Loader2,
  GraduationCap,
  Award,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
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
      }
    | null;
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
  batch?: {
    id: string | number;
    name: string;
  } | string | number | null;
  batch_name?: string | null;
}

const STATUS_CFG = {
  applied: { label: "Applied", cls: "bg-amber-100 text-amber-700 border-amber-200" },
  shortlisted: { label: "Shortlisted", cls: "bg-blue-100 text-blue-700 border-blue-200" },
  rejected: { label: "Rejected", cls: "bg-red-100 text-red-700 border-red-200" },
  selected: { label: "Selected", cls: "bg-green-100 text-green-700 border-green-200" },
} as const;

const getDisplayName = (profile: StudentProfile | null, fallbackName?: string) =>
  profile?.name ||
  `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() ||
  profile?.username ||
  fallbackName ||
  "Student";

const normalizeBatch = (profile: StudentProfile | null) => {
  if (!profile?.batch) {
    return null;
  }

  if (typeof profile.batch === "object") {
    return profile.batch.name;
  }

  return profile.batch_name || String(profile.batch);
};

const normalizeSkills = (profile: StudentProfile | null, fallbackSkills?: string | null) => {
  if (Array.isArray(profile?.skills)) {
    return profile.skills.filter(Boolean) as string[];
  }

  if (typeof profile?.skills === "string" && profile.skills.trim()) {
    return profile.skills.split(",").map((skill: string) => skill.trim()).filter(Boolean);
  }

  return (
    fallbackSkills?.split(",").map((skill: string) => skill.trim()).filter(Boolean) || []
  );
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
    resume_url: nestedStudent?.resume_url || null,
    tenth_percentage: nestedStudent?.tenth_percentage ?? null,
    twelfth_percentage: nestedStudent?.twelfth_percentage ?? null,
    batch: nestedStudent?.batch ?? null,
    batch_name: nestedStudent?.batch_name || null,
  };
};

const renderField = (data: any) => {
  if (!data) return null;

  if (Array.isArray(data)) {
    return (
      <div className="space-y-3">
        {data.map((item: any, index: number) => (
          <div key={index} className="rounded-lg border p-4">
            <pre className="text-sm whitespace-pre-wrap font-sans">
              {JSON.stringify(item, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-lg border p-4">
      <p className="text-sm whitespace-pre-wrap">{String(data)}</p>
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

export default function CompanyJobApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [jobFilter, setJobFilter] = useState("all");
  const [updating, setUpdating] = useState<number | null>(null);
  const [profileApp, setProfileApp] = useState<Application | null>(null);
  const [profileDetails, setProfileDetails] = useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [interviewApp, setInterviewApp] = useState<Application | null>(null);
  const [interviewForm, setInterviewForm] = useState({
    date: "",
    time: "",
    location: "",
    message: "",
  });
  const [sendingInterview, setSendingInterview] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([API.get("/job-applications/"), API.get("/jobs/")])
      .then(([appsRes, jobsRes]) => {
        setApps(appsRes.data.applications || []);
        setJobs(jobsRes.data.jobs || []);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewProfile = (app: Application) => {
    setProfileApp(app);
    setProfileDetails(buildProfileFromApplication(app));
    setProfileLoading(true);

    API.get(`/company/job-applications/${app.id}/student-profile/`)
      .then((res) => {
        const raw = res.data || {};

        // If backend returned merged shape { user, student_profile, application }
        if (raw.user || raw.student_profile) {
          const u = raw.user || {};
          const sp = raw.student_profile || {};

          const toText = (v: any) => {
            if (!v && v !== 0) return '';
            if (Array.isArray(v)) return v.join('\n\n');
            if (typeof v === 'object') return JSON.stringify(v, null, 2);
            return String(v);
          };

          const merged = {
            // basic
            student_name: (u.first_name || u.name || u.username || '') + (u.last_name ? ` ${u.last_name}` : ''),
            student_email: u.email || u.username || '',

            // rich profile fields (normalize arrays/objects to display values)
            summary: toText(u.summary || sp.summary || ''),
            work_experience: sp.work_experience || u.work_experience || [],
            projects: sp.projects || u.projects || [],
            skills: (Array.isArray(u.skills) ? u.skills : typeof u.skills === 'string' ? u.skills.split(',').map((s:string)=>s.trim()) : (Array.isArray(sp.skills) ? sp.skills : (sp.skills ? (typeof sp.skills === 'string' ? sp.skills.split(',').map((s:string)=>s.trim()) : []) : []))),
            education: sp.education || u.education || [],
            certifications: sp.certifications || u.certifications || [],
            // keep raw nested objects also available
            user: u,
            student_profile: sp,
            application: raw.application || null,
          };

          setProfileDetails((prev) => ({ ...prev, ...merged }));
          return;
        }

        // Fallback: merge as received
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
    setSendingInterview(true);
    try {
      await API.post(`/job-applications/${interviewApp.id}/interview/`, interviewForm);
      toast.success("Interview details sent!");
      setApps((prev) =>
        prev.map((a) =>
          a.id === interviewApp.id
            ? {
                ...a,
                interview_date: interviewForm.date,
                interview_time: interviewForm.time,
                interview_location: interviewForm.location,
                interview_message: interviewForm.message,
              }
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

  const filtered = apps.filter((a) => {
    const matchSearch =
      !search ||
      a.student_name.toLowerCase().includes(search.toLowerCase()) ||
      a.student_email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    const matchJob = jobFilter === "all" || String(a.job) === jobFilter;
    return matchSearch && matchStatus && matchJob;
  });

  const counts = { all: apps.length, applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
  apps.forEach((a) => {
    counts[a.status] = (counts[a.status] || 0) + 1;
  });

  const profileSkills = normalizeSkills(profileDetails, profileApp?.student_skills);
  const displayName = getDisplayName(profileDetails, profileApp?.student_name);
  const batchName = normalizeBatch(profileDetails);
  const memberSince = profileDetails?.createdAt || profileDetails?.created_at;
  const hasRichProfileData =
    Boolean(profileDetails?.summary) ||
    (Array.isArray(profileDetails?.education) && profileDetails.education.length > 0) ||
    (Array.isArray(profileDetails?.work_experience) && profileDetails.work_experience.length > 0) ||
    profileSkills.length > 0 ||
    (Array.isArray(profileDetails?.projects) && profileDetails.projects.length > 0) ||
    (Array.isArray(profileDetails?.certifications) && profileDetails.certifications.length > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="w-full space-y-6">
        <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Job Applications</h2>
          <p className="text-gray-600 dark:text-gray-300">All applicants across your job postings</p>
        </div>
        <Badge className="bg-blue-100 text-blue-700 border border-blue-200 px-4 py-2 text-base">
          {apps.length} total
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {([
          { key: "applied", label: "Applied", bg: "bg-amber-100 dark:bg-amber-900", icon: Send, color: "text-amber-600" },
          { key: "shortlisted", label: "Shortlisted", bg: "bg-blue-100 dark:bg-blue-900", icon: Star, color: "text-blue-600" },
          { key: "selected", label: "Selected", bg: "bg-green-100 dark:bg-green-900", icon: CheckCircle2, color: "text-green-600" },
          { key: "rejected", label: "Rejected", bg: "bg-red-100 dark:bg-red-900", icon: XCircle, color: "text-red-600" },
        ] as const).map(({ key, label, bg, icon: Icon, color }) => (
          <Card
            key={key}
            className={`cursor-pointer transition-all border-2 ${statusFilter === key ? "border-blue-500" : "border-transparent"}`}
            onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2.5 ${bg} rounded-lg`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{counts[key]}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applicants..."
            className="pl-9"
          />
        </div>
        <select
          value={jobFilter}
          onChange={(e) => setJobFilter(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Jobs</option>
          {jobs.map((j) => (
            <option key={j.id} value={String(j.id)}>
              {j.title}
            </option>
          ))}
        </select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applicants</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">{apps.length === 0 ? "No applications yet" : "No applicants match your filters"}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((app) => {
                const cfg = STATUS_CFG[app.status] || STATUS_CFG.applied;
                const isUpd = updating === app.id;
                const skills = app.student_skills?.split(",").map((s: string) => s.trim()).filter(Boolean) || [];

                return (
                  <div
                    key={app.id}
                    className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                            {app.student_name[0]?.toUpperCase() || "?"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white">{app.student_name}</p>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {app.student_email}
                          </p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <Briefcase className="w-3 h-3" />
                            {app.job_title}
                          </p>
                          {app.interview_date && (
                            <p className="text-xs text-green-600 flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3" />
                              {app.interview_date} · {app.interview_time} · {app.interview_location}
                            </p>
                          )}
                          {skills.slice(0, 3).length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {skills.slice(0, 3).map((s: string) => (
                                <Badge key={s} variant="secondary" className="text-xs">
                                  {s}
                                </Badge>
                              ))}
                              {skills.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{skills.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge className={`border text-xs ${cfg.cls}`}>{cfg.label}</Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => handleViewProfile(app)}
                        >
                          <Eye className="w-3 h-3" /> View
                        </Button>
                        {app.status === "applied" && (
                          <Button
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 text-white h-7 text-xs gap-1"
                            disabled={isUpd}
                            onClick={() => updateStatus(app.id, "shortlisted")}
                          >
                            <Star className="w-3 h-3" /> Shortlist
                          </Button>
                        )}
                        {app.status === "shortlisted" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1 border-green-600 text-green-600 hover:bg-green-50"
                              disabled={isUpd}
                              onClick={() => updateStatus(app.id, "selected")}
                            >
                              <CheckCircle2 className="w-3 h-3" /> Select
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs gap-1"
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
                              <Calendar className="w-3 h-3" /> Interview
                            </Button>
                          </>
                        )}
                        {(app.status === "applied" || app.status === "shortlisted") && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs text-red-600 border-red-200 hover:bg-red-50 gap-1"
                            disabled={isUpd}
                            onClick={() => updateStatus(app.id, "rejected")}
                          >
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
        </CardContent>
      </Card>

      <Dialog open={Boolean(profileApp)} onOpenChange={(open) => !open && closeProfileDialog()}>
        <DialogContent className="sm:max-w-3xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {profileDetails?.image ? (
                <img
                  src={profileDetails.image}
                  alt={displayName}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  {displayName}
                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                    Student
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground font-normal">
                  {profileDetails?.email || profileApp?.student_email}
                </p>
              </div>
            </DialogTitle>
            <DialogDescription>Complete student profile</DialogDescription>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            {profileLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Basic Information
                  </h3>
                  {batchName && (
                    <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900 w-full">
                      <p className="text-xs text-muted-foreground">Batch</p>
                      <p className="font-medium">{batchName}</p>
                    </div>
                  )}
                </div>

                <Separator />

                {profileDetails?.summary && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <User className="h-4 w-4" />
                        About
                      </h3>
                      <div className="rounded-lg border p-4">
                        <p className="text-sm whitespace-pre-wrap">{profileDetails.summary}</p>
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {profileDetails?.education && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <GraduationCap className="h-4 w-4" />
                        Education
                      </h3>
                      {renderField(profileDetails.education)}
                    </div>
                    <Separator />
                  </>
                )}

                {profileDetails?.work_experience && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Work Experience
                      </h3>
                      {renderField(profileDetails.work_experience)}
                    </div>
                    <Separator />
                  </>
                )}

                {profileSkills.length > 0 && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {profileSkills.map((skill, index) => (
                          <Badge key={`${skill}-${index}`} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Separator />
                  </>
                )}

                {profileDetails?.projects && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-4 w-4" />
                        Projects
                      </h3>
                      {renderField(profileDetails.projects)}
                    </div>
                    <Separator />
                  </>
                )}

                {profileDetails?.certifications && (
                  <>
                    <div className="space-y-3">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        Certifications
                      </h3>
                      {renderField(profileDetails.certifications)}
                    </div>
                    <Separator />
                  </>
                )}

                {!hasRichProfileData && (
                  <div className="text-center py-8 text-muted-foreground">
                    <User className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>This student hasn't completed their profile yet.</p>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={closeProfileDialog}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {interviewApp && (
        <Dialog open onOpenChange={() => setInterviewApp(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" /> Schedule Interview
              </DialogTitle>
              <DialogDescription>For {interviewApp.student_name}</DialogDescription>
            </DialogHeader>
            <form onSubmit={sendInterview} className="space-y-4 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-gray-500">Date *</Label>
                  <Input
                    type="date"
                    required
                    value={interviewForm.date}
                    onChange={(e) => setInterviewForm((p) => ({ ...p, date: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase text-gray-500">Time *</Label>
                  <Input
                    type="time"
                    required
                    value={interviewForm.time}
                    onChange={(e) => setInterviewForm((p) => ({ ...p, time: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase text-gray-500">Location / Mode *</Label>
                <Input
                  required
                  value={interviewForm.location}
                  placeholder="Google Meet / Office"
                  onChange={(e) => setInterviewForm((p) => ({ ...p, location: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase text-gray-500">Message</Label>
                <Textarea
                  rows={3}
                  value={interviewForm.message}
                  className="resize-none"
                  placeholder="Additional instructions..."
                  onChange={(e) => setInterviewForm((p) => ({ ...p, message: e.target.value }))}
                />
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setInterviewApp(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={sendingInterview}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white gap-2"
                >
                  {sendingInterview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Send Details
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
      </div>
    </div>
  );
}
