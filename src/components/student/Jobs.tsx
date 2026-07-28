// src/pages/student/Jobs.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Briefcase, Search, MapPin, Calendar, CheckCircle2,
  Loader2, ChevronRight, Building2, Clock, Users, TrendingUp,
  XCircle, Info, ChevronLeft, Star, ArrowRight, Bookmark, Filter, FileText
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ─── Types ───────────────────────────────────────────────────────────────────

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
  custom_fields: { label: string; type: string; required: boolean }[];
  company_name: string;
  company_logo_url?: string;
  applicant_count: number;
  created_at: string;
  status: string;
  has_applied?: boolean;
  matching_skills?: string[];
  skill_match_percentage?: number;
  is_recommended?: boolean;
}

interface AppliedSet { [jobId: number]: string; }

// ─── Constants ───────────────────────────────────────────────────────────────

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full-time", internship: "Internship", contract: "Contract", part_time: "Part-time",
};

const JOB_TYPE_BADGE: Record<string, string> = {
  full_time: "bg-indigo-50 text-indigo-600 border-indigo-200/70",
  internship: "bg-emerald-50 text-emerald-600 border-emerald-200/70",
  contract: "bg-orange-50 text-orange-600 border-orange-200/70",
  part_time: "bg-sky-50 text-sky-600 border-sky-200/70",
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function StudentJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applied, setApplied] = useState<AppliedSet>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [appFilter, setAppFilter] = useState("all");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applying, setApplying] = useState(false);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<number | string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 6;

  useEffect(() => { setCurrentPage(1); }, [search, typeFilter, companyFilter, appFilter]);

  useEffect(() => {
    Promise.all([API.get("/jobs/"), API.get("/student/job-applications/"), API.get("/profile/get/")])
      .then(([jobsRes, appsRes, profileRes]) => {
        const list = jobsRes.data.jobs || [];
        setJobs(list);
        const ids: AppliedSet = {};
        list.forEach((j: any) => { if (j.has_applied) ids[j.id] = "applied"; });
        (appsRes.data.applications || []).forEach((a: any) => {
          const jid = typeof a.job === "object" && a.job !== null ? a.job.id : a.job;
          if (jid) ids[jid] = a.status || "applied";
        });
        setApplied(ids);
        const prof = profileRes.data.profile || {};
        const rl = prof.resumes || [];
        setResumes(rl);
        const def = rl.find((r: any) => r.is_default);
        setSelectedResumeId(def ? def.id : rl.length > 0 ? rl[0].id : "");
      })
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoading(false));
  }, []);

  const openApply = (job: Job) => {
    setSelectedJob(job);
    const init: Record<string, string> = {};
    (job.custom_fields || []).forEach((f) => { init[f.label] = ""; });
    setCustomAnswers(init);
    API.get("/profile/get/").then((r) => {
      const rl = r.data.profile?.resumes || [];
      setResumes(rl);
      const def = rl.find((x: any) => x.is_default);
      setSelectedResumeId(def ? def.id : rl.length > 0 ? rl[0].id : "");
    }).catch(console.error);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    if (resumes.length === 0) { toast.error("Upload a resume first."); return; }
    setApplying(true);
    try {
      await API.post(`/jobs/${selectedJob.id}/apply/`, { custom_answers: customAnswers, resume_id: selectedResumeId });
      toast.success(`Applied to ${selectedJob.title}!`);
      setApplied((p) => ({ ...p, [selectedJob.id]: "applied" }));
      setSelectedJob(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Application failed");
    } finally { setApplying(false); }
  };

  // ── Helpers ──

  const companies = Array.from(new Set(jobs.map((j) => j.company_name))).filter(Boolean).sort();

  const filtered = jobs.filter((j) => {
    const ia = j.has_applied || !!applied[j.id];
    const ms = !search || j.title.toLowerCase().includes(search.toLowerCase()) || j.company_name.toLowerCase().includes(search.toLowerCase()) || j.required_skills.toLowerCase().includes(search.toLowerCase());
    const mt = typeFilter === "all" || j.job_type === typeFilter;
    const mc = companyFilter === "all" || j.company_name === companyFilter;
    const ma = appFilter === "all" || (appFilter === "applied" && ia) || (appFilter === "not_applied" && !ia);
    return ms && mt && mc && ma;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const page = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const fmtPkg = (pkg: string): string => {
    if (!pkg) return "Competitive";
    const c = pkg.trim();
    if (c === "0" || /^(?:0|negotiable|hide|as per company standards|tbd|to be decided|disclosed|disclose)$/i.test(c)) return "Competitive";
    const monthly = /(?:month|stipend|pm|\/mo)/i.test(c);
    const nums = c.match(/(\d+(?:\.\d+)?)/g);
    if (!nums?.length) return c;
    const v = parseFloat(nums[0].replace(/,/g, ""));
    if (monthly || v > 1000) return `₹${parseInt(nums[0]).toLocaleString("en-IN")}/mo`;
    if ((/-/i.test(c) || /\bto\b/i.test(c)) && nums.length >= 2) return `₹${nums[0]}–${nums[1]} LPA`;
    return `₹${nums[0]} LPA`;
  };

  const parseSkills = (raw: string): string[] =>
    (raw || "").replace(/[\n\t;]/g, ",").split(",").map((s) => s.trim()).filter(Boolean)
      .flatMap((s) => (!(raw || "").includes(",") ? s.split(/\s+/).filter(Boolean) : [s]));

  const daysLeft = (d: string) => {
    if (!d) return null;
    const n = Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
    if (n < 0) return { t: "Expired", c: "text-red-500" };
    if (n === 0) return { t: "Last day", c: "text-red-500" };
    if (n <= 3) return { t: `${n}d left`, c: "text-red-500" };
    if (n <= 7) return { t: `${n}d left`, c: "text-orange-500" };
    return { t: `${n}d left`, c: "text-slate-600 dark:text-slate-300" };
  };

  const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";

  const statusStyle = (s: string) => {
    const k = s.toLowerCase().replace(/_/g, " ");
    const m: Record<string, { bg: string; tx: string }> = {
      selected: { bg: "bg-emerald-50 border-emerald-200", tx: "text-emerald-700" },
      shortlisted: { bg: "bg-blue-50 border-blue-200", tx: "text-blue-700" },
      rejected: { bg: "bg-red-50 border-red-200", tx: "text-red-600" },
      "offer declined": { bg: "bg-orange-50 border-orange-200", tx: "text-orange-600" },
      "auto closed": { bg: "bg-slate-50 border-slate-200", tx: "text-slate-500" },
    };
    const cfg = m[k] || { bg: "bg-slate-50 border-slate-200", tx: "text-slate-500" };
    return { ...cfg, label: k.charAt(0).toUpperCase() + k.slice(1) };
  };

  const appliedCount = Object.values(applied).filter(Boolean).length;
  const matchRate = jobs.length > 0 ? Math.round((appliedCount / jobs.length) * 100) : 0;
  const newWeek = jobs.filter((j) => new Date(j.created_at) > new Date(Date.now() - 7 * 86400000)).length;

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="w-full min-h-screen pb-16">
      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">

        {/* Header */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-[22px] font-extrabold text-slate-900 dark:text-white tracking-tight leading-none">Job Opportunities</h1>
            <p className="text-[13px] text-slate-400 dark:text-slate-500 mt-1.5 font-medium">Browse and apply to openings matched to your profile</p>
          </div>
          <span className="text-[12px] font-medium text-slate-400">{filtered.length} of {jobs.length} listings</span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-300">
          {[
            { l: "Available", v: jobs.length, Icon: Briefcase, bg: "bg-[#EEF2FF]", ib: "bg-[#C7D2FE]", vc: "text-[#4F46E5]", ic: "text-[#4F46E5]", bd: "border-[#C7D2FE]/60" },
            { l: "Applied", v: appliedCount, Icon: CheckCircle2, bg: "bg-[#F0FDF4]", ib: "bg-[#BBF7D0]", vc: "text-[#16A34A]", ic: "text-[#16A34A]", bd: "border-[#BBF7D0]/60" },
            { l: "Match Rate", v: `${matchRate}%`, Icon: TrendingUp, bg: "bg-[#F5F3FF]", ib: "bg-[#DDD6FE]", vc: "text-[#7C3AED]", ic: "text-[#7C3AED]", bd: "border-[#DDD6FE]/60" },
            { l: "New This Week", v: newWeek, Icon: Calendar, bg: "bg-[#FFF7ED]", ib: "bg-[#FED7AA]", vc: "text-[#EA580C]", ic: "text-[#EA580C]", bd: "border-[#FED7AA]/60" },
          ].map((s) => (
            <div key={s.l} className={`rounded-xl border ${s.bd} ${s.bg} px-5 py-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-250`}>
              <div className={`w-9 h-9 rounded-xl ${s.ib} flex items-center justify-center ${s.ic} mb-3 shadow-3xs`}>
                <s.Icon className="w-4 h-4" />
              </div>
              <p className={`text-2xl font-black ${s.vc} leading-none tracking-tight`}>{s.v}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-2">{s.l}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-3xs rounded-xl px-4 py-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by role, company, or skill…" className="pl-10 h-10 rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-sm font-medium placeholder:text-slate-400 focus-visible:ring-1 focus-visible:ring-[#7C3AED]" />
          </div>
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[148px] h-10 rounded-xl border-slate-200/90 dark:border-slate-750 bg-white dark:bg-slate-900 text-sm font-semibold gap-2 shadow-3xs hover:bg-slate-50 dark:hover:bg-slate-850">
                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" /><SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent className="rounded-xl dark:bg-slate-900 dark:border-slate-800">
                <SelectItem value="all">All Types</SelectItem>
                {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger className="w-[158px] h-10 rounded-xl border-slate-200/90 dark:border-slate-750 bg-white dark:bg-slate-900 text-sm font-semibold gap-2 shadow-3xs hover:bg-slate-50 dark:hover:bg-slate-850">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" /><SelectValue placeholder="All Companies" />
              </SelectTrigger>
              <SelectContent className="rounded-xl dark:bg-slate-900 dark:border-slate-800">
                <SelectItem value="all">All Companies</SelectItem>
                {companies.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={appFilter} onValueChange={setAppFilter}>
              <SelectTrigger className="w-[138px] h-10 rounded-xl border-slate-200/90 dark:border-slate-750 bg-white dark:bg-slate-900 text-sm font-semibold gap-2 shadow-3xs hover:bg-slate-50 dark:hover:bg-slate-850">
                <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" /><SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="rounded-xl dark:bg-slate-900 dark:border-slate-800">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="not_applied">Not Applied</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Job Table */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-3">
            <Loader2 className="w-8 h-8 text-[#7C3AED] animate-spin" />
            <p className="text-sm font-semibold text-slate-400">Loading jobs…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Briefcase className="w-10 h-10 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">No jobs match your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {page.map((job) => {
              const ia = job.has_applied || !!applied[job.id];
              const appStatus = applied[job.id] || "applied";
              const skills = parseSkills(job.required_skills);
              const pkg = fmtPkg(job.package);
              const active = job.status === "active";
              const dl = daysLeft(job.deadline);
              const st = statusStyle(appStatus);

              return (
                <div 
                  key={job.id} 
                  className={`p-6 border flex flex-col justify-between transition-all duration-300 relative overflow-hidden h-full min-h-[290px] rounded-xl shadow-xs ${
                    ia 
                      ? 'border-slate-100 dark:border-zinc-800/60 bg-slate-50/30 dark:bg-zinc-900/20 opacity-90' 
                      : 'border-slate-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-900/40 hover:-translate-y-1.5 hover:shadow-md hover:border-purple-450/40 dark:hover:border-purple-900/30'
                  }`}
                >
                  {/* Left Accent Bar for Recommended Matches */}
                  {job.is_recommended && <div className="absolute left-0 top-0 bottom-0 w-[3.5px] bg-gradient-to-b from-emerald-400 to-teal-500"></div>}

                  <div>
                    {/* Top Row: Company Logo & Job Category Badges */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700/80 flex items-center justify-center shrink-0 overflow-hidden shadow-3xs transition-transform duration-300 group-hover:scale-105">
                        {job.company_logo_url
                          ? <img src={job.company_logo_url} alt="" className="w-full h-full object-contain p-2" />
                          : <Building2 className="w-5 h-5 text-slate-400" strokeWidth={1.5} />}
                      </div>
                      
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-extrabold uppercase tracking-widest border ${JOB_TYPE_BADGE[job.job_type] || "bg-slate-100 text-slate-500 border-slate-200"}`}>
                          {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                        </span>
                        {job.is_recommended && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-450 border border-emerald-100/60 dark:border-emerald-900/30">
                            <Star className="w-3 h-3 fill-emerald-500 text-emerald-500" />{job.skill_match_percentage}% Match
                          </span>
                        )}
                        {!active && (
                          <span className="px-2.5 py-0.5 rounded-lg text-[9px] font-extrabold uppercase tracking-widest bg-orange-50 text-orange-700 border border-orange-200/50">
                            {job.status === "paused" ? "paused" : "closed"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Company Row */}
                    <div className="space-y-1 mb-3">
                      <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug tracking-tight truncate" title={job.title}>
                        {job.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-purple-600/80 dark:text-purple-400/85 shrink-0" />
                        {job.company_name}
                      </p>
                    </div>

                    {/* Details Box: Location & Compensation */}
                    <div className="flex items-center justify-between gap-3 mb-4 bg-slate-50/50 dark:bg-zinc-950/30 p-2.5 rounded-xl border border-slate-100/60 dark:border-zinc-800/80">
                      <span className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-extrabold truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{job.location}</span>
                      </span>
                      <span className="text-[12px] font-black text-purple-650 dark:text-purple-400">{pkg}</span>
                    </div>

                    {/* Brief Job Description */}
                    {job.description && (
                      <p className="text-[11.5px] text-slate-400 dark:text-slate-500 line-clamp-2 leading-relaxed mb-4">
                        {job.description}
                      </p>
                    )}

                    {/* Requirements Tags */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {skills.slice(0, 3).map((sk) => {
                          const matched = job.matching_skills?.some((ms) => ms.toLowerCase() === sk.toLowerCase());
                          return (
                            <span key={sk} className={`inline-flex items-center gap-0.5 px-2 py-0.75 text-[9px] font-extrabold rounded-lg border ${matched ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30" : "bg-slate-50 dark:bg-slate-800/40 text-slate-550 dark:text-slate-450 border-slate-205 dark:border-slate-800"}`}>
                              {matched && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />}{sk}
                            </span>
                          );
                        })}
                        {skills.length > 3 && (
                          <span className="px-2 py-0.75 text-[9px] font-extrabold text-slate-400 bg-slate-55 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800">+{skills.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom: Applicants, Deadlines & Primary CTA */}
                  <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-slate-100 dark:border-zinc-800/80 mt-auto">
                    {/* Expiry Details */}
                    <div className="flex flex-col min-w-0">
                      {dl ? (
                        <>
                          <span className={`flex items-center gap-1 text-[10px] font-extrabold ${dl.c}`}><Calendar className="w-3.5 h-3.5" />{dl.t}</span>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-semibold pl-4.5 mt-0.5">{fmtDate(job.deadline)}</span>
                        </>
                      ) : <span className="text-[10px] text-slate-400 font-bold">—</span>}
                    </div>

                    {/* Action Panel */}
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="flex items-center gap-1 text-[9px] text-slate-400 dark:text-slate-500 font-extrabold mr-0.5">
                        <Users className="w-3.5 h-3.5" />{job.applicant_count || 0}
                      </span>
                      {ia ? (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-extrabold border uppercase tracking-wider ${st.bg} ${st.tx}`}>{st.label}</span>
                      ) : active ? (
                        <Button size="sm" onClick={() => openApply(job)} className="h-8 px-4 rounded-xl text-xs font-black bg-[#7C3AED] hover:bg-[#6D28D9] text-white border-none flex items-center gap-1.5 transition-all hover:shadow-sm hover:scale-[1.02]">
                          Apply Now <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550">{job.status === "paused" ? "Paused" : "Closed"}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination & Summary */}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Showing <span className="font-bold text-slate-800 dark:text-white">{Math.min((currentPage - 1) * perPage + 1, filtered.length)}</span> to <span className="font-bold text-slate-800 dark:text-white">{Math.min(currentPage * perPage, filtered.length)}</span> of <span className="font-bold text-slate-800 dark:text-white">{filtered.length}</span> jobs
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} 
                  disabled={currentPage === 1} 
                  className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <Button 
                    key={n} 
                    variant={n === currentPage ? "default" : "outline"} 
                    size="sm" 
                    onClick={() => setCurrentPage(n)} 
                    className={`w-8 h-8 p-0 rounded-lg text-xs font-bold ${n === currentPage ? "bg-[#7C3AED] text-white hover:bg-[#6D28D9] border-transparent" : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"}`}
                  >
                    {n}
                  </Button>
                ))}
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} 
                  disabled={currentPage === totalPages} 
                  className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Apply Dialog */}
        {selectedJob && (
          <Dialog open onOpenChange={() => setSelectedJob(null)}>
            <DialogContent className="sm:max-w-[480px] p-0 border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
              <DialogHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                    {selectedJob.company_logo_url ? <img src={selectedJob.company_logo_url} alt="" className="w-full h-full object-contain p-1" /> : <Building2 className="w-5 h-5 text-slate-400" strokeWidth={1.5} />}
                  </div>
                  <div className="text-left min-w-0">
                    <span className="block text-base font-black text-slate-900 dark:text-white leading-tight truncate">{selectedJob.title}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{selectedJob.company_name} · {selectedJob.location}</span>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">Application form for {selectedJob.title}</DialogDescription>
              </DialogHeader>

              <form onSubmit={handleApply} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl px-4 py-3 border border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Package</p>
                    <p className="text-sm font-bold text-[#7C3AED]">{fmtPkg(selectedJob.package)}</p>
                  </div>
                  {selectedJob.deadline && (
                    <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl px-4 py-3 border border-slate-100 dark:border-slate-800">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Deadline</p>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-400" />{selectedJob.deadline}</p>
                    </div>
                  )}
                </div>

                {selectedJob.eligibility && (
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Eligibility</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800 whitespace-pre-wrap">{selectedJob.eligibility}</p>
                  </div>
                )}
                {selectedJob.selection_process && (
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Selection Process</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800 whitespace-pre-wrap">{selectedJob.selection_process}</p>
                  </div>
                )}

                <div className="flex gap-2.5 items-start bg-[#F5F3FF] dark:bg-purple-950/20 px-4 py-3 rounded-xl border border-[#DDD6FE]/60 dark:border-purple-900/30">
                  <Info className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                  <p className="text-[11px] font-medium text-[#6D28D9] dark:text-purple-300 leading-relaxed">Your profile, skills, and education will be shared with the recruiter automatically.</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Resume <span className="text-red-500">*</span></Label>
                  {resumes.length > 0 ? (
                    <Select value={String(selectedResumeId)} onValueChange={(val) => setSelectedResumeId(val)}>
                      <SelectTrigger className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-200">
                        <div className="flex items-center gap-2 truncate">
                          <FileText className="w-4 h-4 text-[#7C3AED] shrink-0" />
                          <SelectValue placeholder="Choose a resume..." />
                        </div>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
                        {resumes.map((r) => (
                          <SelectItem key={r.id} value={String(r.id)} className="rounded-lg text-sm font-medium">
                            <div className="flex items-center justify-between gap-3 w-full">
                              <span className="truncate">{r.name}</span>
                              {r.is_default && (
                                <span className="px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/40 text-[#7C3AED] dark:text-purple-300 text-[10px] font-bold border border-purple-100 dark:border-purple-900/40 shrink-0">
                                  Default
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="bg-[#FFF7ED] border border-[#FED7AA]/60 px-4 py-3 rounded-xl">
                      <p className="text-xs font-bold text-[#EA580C]">No resumes uploaded yet.</p>
                      <p className="text-[11px] text-[#C2410C] mt-0.5">Upload a resume in your Profile first.</p>
                    </div>
                  )}
                </div>

                {(selectedJob.custom_fields || []).length > 0 && (
                  <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Additional Details</h4>
                    {selectedJob.custom_fields.map((cf) => (
                      <div key={cf.label} className="space-y-1.5">
                        <Label className="text-sm font-semibold text-slate-700 dark:text-slate-200">{cf.label} {cf.required && <span className="text-red-500">*</span>}</Label>
                        <Input type={cf.type === "url" ? "url" : cf.type === "number" ? "number" : "text"} required={cf.required} value={customAnswers[cf.label] || ""} onChange={(e) => setCustomAnswers((p) => ({ ...p, [cf.label]: e.target.value }))} placeholder={`Enter ${cf.label.toLowerCase()}`} className="h-10 rounded-xl border-slate-200 dark:border-slate-800 text-sm focus-visible:ring-1 focus-visible:ring-[#7C3AED]" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Button type="button" variant="outline" className="h-10 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 px-5" onClick={() => setSelectedJob(null)}>Cancel</Button>
                  <Button type="submit" disabled={applying} className="h-10 rounded-xl text-sm font-bold bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-5 flex items-center gap-2 transition-all">
                    {applying ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting</> : <>Submit Application <ArrowRight className="w-4 h-4" /></>}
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
