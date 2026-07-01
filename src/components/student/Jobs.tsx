// src/pages/student/Jobs.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Briefcase, Search, MapPin, Calendar, CheckCircle2,
  Loader2, ChevronRight, Building2, Target, Clock, Users, TrendingUp, Info,
  Sparkles, XCircle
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
  custom_fields: { label: string; type: string; required: boolean }[];
  company_name: string;
  company_logo_url?: string;
  applicant_count: number;
  created_at: string;
  status: string;
  has_applied?: boolean;
}

interface AppliedSet {
  [jobId: number]: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const JOB_TYPE_COLORS: Record<string, string> = {
  full_time: "bg-[#F5F6FA] text-[#9333ea] border-[#E5E7EB]",
  internship: "bg-[#F5F6FA] text-[#059669] border-[#E5E7EB]",
  contract: "bg-[#F5F6FA] text-[#D97706] border-[#E5E7EB]",
  part_time: "bg-[#F5F6FA] text-[#2563EB] border-[#E5E7EB]",
};

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: "Full-time",
  internship: "Internship",
  contract: "Contract",
  part_time: "Part-time",
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function StudentJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applied, setApplied] = useState<AppliedSet>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [applicationStateFilter, setApplicationStateFilter] = useState("all");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applying, setApplying] = useState(false);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<number | string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, companyFilter, applicationStateFilter]);

  useEffect(() => {
    Promise.all([
      API.get("/jobs/"),
      API.get("/student/job-applications/"),
      API.get("/profile/get/")
    ])
      .then(([jobsRes, appsRes, profileRes]) => {
        const jobsList = jobsRes.data.jobs || [];
        setJobs(jobsList);
        const appliedIds: AppliedSet = {};

        // Populate from jobs list has_applied
        jobsList.forEach((j: any) => {
          if (j.has_applied) {
            appliedIds[j.id] = "applied";
          }
        });

        // Also populate from student job applications endpoint for safety
        (appsRes.data.applications || []).forEach((a: any) => {
          const jobId = typeof a.job === 'object' && a.job !== null ? a.job.id : a.job;
          if (jobId) {
            appliedIds[jobId] = a.status || "applied";
          }
        });
        setApplied(appliedIds);

        // Resumes list
        const profile = profileRes.data.profile || {};
        const resumesList = profile.resumes || [];
        setResumes(resumesList);
        const defaultResume = resumesList.find((r: any) => r.is_default);
        if (defaultResume) {
          setSelectedResumeId(defaultResume.id);
        } else if (resumesList.length > 0) {
          setSelectedResumeId(resumesList[0].id);
        }
      })
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoading(false));
  }, []);

  const openApply = (job: Job) => {
    setSelectedJob(job);
    const initial: Record<string, string> = {};
    (job.custom_fields || []).forEach((f) => {
      initial[f.label] = "";
    });
    setCustomAnswers(initial);

    // Refresh resumes on opening apply dialog
    API.get("/profile/get/").then((profileRes) => {
      const profile = profileRes.data.profile || {};
      const resumesList = profile.resumes || [];
      setResumes(resumesList);
      const defaultResume = resumesList.find((r: any) => r.is_default);
      if (defaultResume) {
        setSelectedResumeId(defaultResume.id);
      } else if (resumesList.length > 0) {
        setSelectedResumeId(resumesList[0].id);
      }
    }).catch(console.error);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    if (resumes.length === 0) {
      toast.error("Please upload at least one resume in your profile before applying.");
      return;
    }

    setApplying(true);
    try {
      await API.post(`/jobs/${selectedJob.id}/apply/`, {
        custom_answers: customAnswers,
        resume_id: selectedResumeId
      });
      toast.success(`Applied to ${selectedJob.title}!`);
      setApplied((prev) => ({ ...prev, [selectedJob.id]: "applied" }));
      setSelectedJob(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Application failed");
    } finally {
      setApplying(false);
    }
  };

  const uniqueCompanies = Array.from(new Set(jobs.map(j => j.company_name))).filter(Boolean).sort();

  const filtered = jobs.filter((j) => {
    const isApplied = j.has_applied || !!applied[j.id];
    const matchSearch =
      !search ||
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company_name.toLowerCase().includes(search.toLowerCase()) ||
      j.required_skills.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || j.job_type === typeFilter;
    const matchCompany = companyFilter === "all" || j.company_name === companyFilter;
    const matchAppState = 
      applicationStateFilter === "all" || 
      (applicationStateFilter === "applied" && isApplied) || 
      (applicationStateFilter === "not_applied" && !isApplied);
      
    return matchSearch && matchType && matchCompany && matchAppState;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentJobs = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const formatPackage = (pkg: string): string => {
    if (!pkg) return "As per company standards";
    
    const cleaned = pkg.trim();
    
    if (
      cleaned === "0" ||
      /^(?:0|negotiable|hide|as per company standards|tbd|to be decided|disclosed|disclose)$/i.test(cleaned)
    ) {
      return "As per company standards";
    }

    const isMonthly = /(?:month|stipend|pm|\/mo)/i.test(cleaned);
    const numbers = cleaned.match(/(\d+(?:\.\d+)?)/g);
    
    if (!numbers || numbers.length === 0) {
      return cleaned;
    }

    const formatNumber = (numStr: string) => {
      const val = parseInt(numStr.replace(/,/g, ""), 10);
      if (isNaN(val)) return numStr;
      return val.toLocaleString("en-IN");
    };

    const firstNumVal = parseFloat(numbers[0].replace(/,/g, ""));
    const isMonthlyHeuristic = isMonthly || firstNumVal > 1000;

    if (isMonthlyHeuristic) {
      const formattedNum = formatNumber(numbers[0]);
      return `₹${formattedNum}/month`;
    }

    const isRange = /-/i.test(cleaned) || /\bto\b/i.test(cleaned);
    
    if (isRange && numbers.length >= 2) {
      return `₹${numbers[0]}–${numbers[1]} LPA`;
    } else {
      return `₹${numbers[0]} LPA`;
    }
  };

  const getButtonStyles = (isApplied: boolean, status: string, jobStatus: string) => {
    if (!isApplied) {
      if (jobStatus !== 'active') {
        return "bg-slate-50 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700/80 cursor-default shadow-none";
      }
      return "bg-purple-600 hover:bg-purple-700 text-white hover:text-white dark:bg-purple-600 dark:hover:bg-purple-700 border-transparent shadow-sm hover:scale-[1.02] active:scale-[0.98]";
    }

    switch (status.toLowerCase()) {
      case "selected":
        return "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/80 cursor-default shadow-none font-extrabold";
      case "shortlisted":
        return "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-200/80 dark:border-blue-800/80 cursor-default shadow-none font-extrabold";
      case "rejected":
        return "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200/80 dark:border-rose-800/80 cursor-default shadow-none font-extrabold";
      case "applied":
      default:
        return "bg-slate-50 dark:bg-slate-800/60 text-slate-450 dark:text-slate-400 border-slate-200 dark:border-slate-750 cursor-default shadow-none";
    }
  };

  return (
    <div className="w-full min-h-screen font-sans antialiased pb-16 transition-colors duration-300">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

        {/* Premium Header Panel */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-indigo-600 to-violet-600 dark:from-slate-900 dark:via-purple-950/20 dark:to-slate-900 p-8 rounded-[24px] border border-purple-200/20 dark:border-purple-900/30 shadow-[0_12px_40px_rgba(124,58,237,0.06)] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          {/* Ambient Background Glows */}
          <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-purple-400/20 rounded-full blur-[80px] pointer-events-none z-0"></div>
          <div className="absolute -bottom-10 left-1/3 w-[200px] h-[200px] bg-indigo-500/10 rounded-full blur-[60px] pointer-events-none z-0"></div>
          
          <div className="relative z-10 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-purple-200 bg-white/10 dark:bg-purple-900/30 px-3.5 py-1 rounded-full border border-white/10 dark:border-purple-800/20">
                Placement Cell
              </span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">Job Opportunities</h2>
            <p className="text-purple-100/80 text-sm font-medium max-w-xl">Discover and apply to the latest openings curated specifically for your skill set.</p>
          </div>
          <div className="relative z-10 flex flex-col items-start md:items-end gap-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-200/70">
              Available Now
            </span>
            <div className="flex items-center gap-2.5">
              <span className="text-4xl font-black text-white leading-none">{filtered.length}</span>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-purple-100 leading-tight">Active</span>
                <span className="text-sm font-bold text-purple-100 leading-tight">Listings</span>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Stats Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { icon: Briefcase, label: "Available Jobs", value: jobs.length, color: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border-blue-100/50 dark:border-blue-900/20" },
            { icon: CheckCircle2, label: "Applied", value: Object.values(applied).filter(Boolean).length, color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100/50 dark:border-emerald-900/20" },
            { icon: Target, label: "Match Rate", value: `${jobs.length > 0 ? Math.round((Object.values(applied).filter(Boolean).length / jobs.length) * 100) : 0}%`, color: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/30 border-purple-100/50 dark:border-purple-900/20" },
            { icon: TrendingUp, label: "New This Week", value: jobs.filter((j) => new Date(j.created_at) > new Date(new Date().setDate(new Date().getDate() - 7))).length, color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-100/50 dark:border-amber-900/20" },
          ].map((stat, i) => (
            <Card key={i} className="border border-slate-200/80 dark:border-slate-800/80 shadow-sm bg-white dark:bg-slate-900 rounded-[20px] overflow-hidden transition-all duration-300 hover:shadow-md">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-xl border flex-shrink-0 ${stat.color}`}>
                  <stat.icon className="w-5 h-5" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-white leading-none mt-1.5">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Polished Filters Section */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm">
          <div className="relative xl:col-span-6 group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-purple-600 dark:group-focus-within:text-purple-400 transition-colors" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles, companies, or required skills..."
              className="pl-10 h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-450 focus-visible:ring-1 focus-visible:ring-purple-500 dark:focus-visible:ring-purple-450"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 xl:col-span-6">
            <div className="w-full">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full h-11 rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-205 font-semibold bg-slate-50 dark:bg-slate-950 px-4 focus:ring-1 focus:ring-purple-500">
                  <SelectValue placeholder="All Job Types" />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-950 dark:border-slate-800 rounded-xl">
                  <SelectItem value="all">All Job Types</SelectItem>
                  {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full">
              <Select value={companyFilter} onValueChange={setCompanyFilter}>
                <SelectTrigger className="w-full h-11 rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-205 font-semibold bg-slate-50 dark:bg-slate-950 px-4 focus:ring-1 focus:ring-purple-500">
                  <SelectValue placeholder="All Companies" />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-950 dark:border-slate-800 rounded-xl">
                  <SelectItem value="all">All Companies</SelectItem>
                  {uniqueCompanies.map((company) => (
                    <SelectItem key={company} value={company}>{company}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full">
              <Select value={applicationStateFilter} onValueChange={setApplicationStateFilter}>
                <SelectTrigger className="w-full h-11 rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-205 font-semibold bg-slate-50 dark:bg-slate-950 px-4 focus:ring-1 focus:ring-purple-500">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-950 dark:border-slate-800 rounded-xl">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="applied">Applied</SelectItem>
                  <SelectItem value="not_applied">Not Applied</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Jobs Grid */}
        <div>
          {loading ? (
            <div className="flex justify-center items-center h-64 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-xs">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-6 h-6 text-purple-600 dark:text-purple-400 animate-spin" />
                <span className="text-sm font-semibold text-slate-450 dark:text-slate-500">Fetching opportunities...</span>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-200 dark:border-slate-800 bg-transparent shadow-none rounded-[20px]">
              <CardContent className="py-20 text-center flex flex-col items-center">
                <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-center mb-4 shadow-xs">
                  <Search className="w-6 h-6 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">No listings found</h3>
                <p className="text-slate-500 text-sm font-medium">Try adjusting your search criteria or filters.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {currentJobs.map((job) => {
                const isApplied = job.has_applied || !!applied[job.id];
                const applicationStatus = applied[job.id] || "applied";
                const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
                const packageNum = formatPackage(job.package);

                return (
                  <Card
                    key={job.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-[20px] shadow-sm hover:shadow-[0_12px_30px_rgba(0,0,0,0.02)] hover:border-purple-500/40 dark:hover:border-purple-500/30 transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    <CardContent className="p-6 sm:p-7 flex flex-col flex-grow">

                      {/* Card Header */}
                      <div className="flex justify-between items-start gap-4 mb-6">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-14 h-14 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-inner group-hover:scale-105 transition-transform duration-300">
                            {job.company_logo_url ? (
                              <img src={job.company_logo_url} alt={job.company_name} className="w-full h-full object-contain p-1.5" />
                            ) : (
                              <Building2 className="w-6 h-6 text-slate-700 dark:text-slate-350" strokeWidth={1.5} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-[17px] font-bold text-slate-800 dark:text-white truncate tracking-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                              {job.title}
                            </h3>
                            <p className="text-sm font-semibold text-slate-450 dark:text-slate-500 mt-1 truncate">
                              {job.company_name}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 items-center flex-shrink-0">
                          {job.status !== 'active' && (
                            <Badge className="rounded-lg border border-amber-200/60 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20 px-2.5 py-1 text-[10px] font-bold tracking-wide shadow-none uppercase">
                              {job.status.replace("_", " ")}
                            </Badge>
                          )}
                          <Badge className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold tracking-wide shadow-none uppercase ${JOB_TYPE_COLORS[job.job_type] || "bg-slate-50 dark:bg-slate-800 text-slate-750 dark:text-slate-250 border-slate-200 dark:border-slate-700"}`}>
                            {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                          </Badge>
                        </div>
                      </div>

                      {/* "Card-in-Card" Data Display */}
                      <div className="bg-slate-50 dark:bg-slate-950/65 rounded-2xl p-4 border border-slate-150/40 dark:border-slate-800/80 grid grid-cols-2 gap-4 mb-6">
                        <div className="flex flex-col gap-1 border-r border-slate-200/50 dark:border-slate-800/50 pr-2">
                          <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Location</span>
                          </div>
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate pl-5">
                            {job.location}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 pl-2">
                          <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Package</span>
                          </div>
                          <span className="text-sm font-extrabold text-purple-600 dark:text-purple-400 pl-5">
                            {packageNum}
                          </span>
                        </div>
                      </div>

                      {/* Skills Tags */}
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                          {skills.slice(0, 4).map((s) => (
                            <span key={s} className="px-3 py-1 text-xs font-semibold bg-white dark:bg-slate-800/60 text-slate-650 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700/60 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800">
                              {s}
                            </span>
                          ))}
                          {skills.length > 4 && (
                            <span className="px-3 py-1 text-xs font-semibold bg-slate-50 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 rounded-lg border border-slate-200 dark:border-slate-700/60">
                              +{skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Description Preview */}
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-7 flex-grow">
                        {job.description}
                      </p>

                      {/* Footer Info & Action */}
                      <div className="mt-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-100 dark:border-slate-800/60">
                        <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 dark:text-slate-500">
                          {job.deadline && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-slate-800 dark:text-slate-400" /> Due {job.deadline}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-slate-800 dark:text-slate-400" /> {job.applicant_count || 0} applied
                          </span>
                        </div>

                        <Button
                          className={`h-10 px-6 rounded-xl text-sm font-bold transition-all w-full sm:w-auto flex items-center justify-center gap-2 border ${getButtonStyles(isApplied, applicationStatus, job.status)}`}
                          variant={isApplied || job.status !== 'active' ? "outline" : "default"}
                          onClick={() => !isApplied && job.status === 'active' && openApply(job)}
                          disabled={isApplied || job.status !== 'active'}
                        >
                          {isApplied ? (
                            <span className="capitalize flex items-center gap-2">
                              {applicationStatus.toLowerCase() === "selected" ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              ) : applicationStatus.toLowerCase() === "shortlisted" ? (
                                <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-pulse" />
                              ) : applicationStatus.toLowerCase() === "rejected" ? (
                                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                              )}
                              {applicationStatus.replace(/_/g, " ")}
                            </span>
                          ) : job.status !== 'active' ? (
                            <>
                              {job.status === 'paused' ? 'Applications Paused' : 'Applications Closed'}
                            </>
                          ) : (
                            <>
                              Apply Now <ChevronRight className="w-4 h-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && !loading && filtered.length > 0 && (
          <div className="flex justify-center items-center gap-2 mt-8 pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
            >
              Previous
            </Button>
            <div className="flex items-center gap-1.5 hidden sm:flex">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <Button
                  key={pageNum}
                  variant={pageNum === currentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-9 h-9 p-0 rounded-xl font-bold transition-all ${pageNum === currentPage ? 'bg-purple-600 text-white hover:bg-purple-750 border-transparent' : 'border-slate-200 dark:border-slate-800'}`}
                >
                  {pageNum}
                </Button>
              ))}
            </div>
            <span className="sm:hidden text-sm font-medium text-slate-455 dark:text-slate-500">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
            >
              Next
            </Button>
          </div>
        )}

        {/* Premium Apply Dialog */}
        {selectedJob && (
          <Dialog open onOpenChange={() => setSelectedJob(null)}>
            <DialogContent className="sm:max-w-[480px] p-0 border border-slate-200 dark:border-slate-800 shadow-xl rounded-3xl bg-white dark:bg-slate-900 font-sans overflow-hidden">

              <DialogHeader className="p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20">
                <DialogTitle className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm">
                    {selectedJob.company_logo_url ? (
                      <img src={selectedJob.company_logo_url} alt={selectedJob.company_name} className="w-full h-full object-contain p-1.5" />
                    ) : (
                      <Building2 className="w-6 h-6 text-slate-800 dark:text-slate-305" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="text-left min-w-0 pr-4">
                    <span className="block text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
                      Apply to {selectedJob.company_name}
                    </span>
                    <span className="block text-xs font-semibold text-slate-450 dark:text-slate-500 mt-2.5 leading-relaxed break-words line-clamp-2">
                      {selectedJob.title} • {selectedJob.location}
                    </span>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Application form for {selectedJob.title}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleApply} className="p-6 sm:p-7 space-y-6 max-h-[70vh] overflow-y-auto">

                {/* Meta details list */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-150/50 dark:border-slate-850/50 p-4 rounded-2xl">
                  <div>
                    <p className="text-slate-450 dark:text-slate-500 mb-1 text-[10px] font-bold uppercase tracking-wider">Package</p>
                    <p className="font-extrabold text-sm text-purple-600 dark:text-purple-400">{formatPackage(selectedJob.package)}</p>
                  </div>
                  {selectedJob.deadline && (
                    <div>
                      <p className="text-slate-450 dark:text-slate-500 mb-1 text-[10px] font-bold uppercase tracking-wider">Deadline</p>
                      <p className="font-bold text-sm text-slate-850 dark:text-slate-200 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" /> {selectedJob.deadline}
                      </p>
                    </div>
                  )}
                </div>

                {/* Requirements */}
                <div className="space-y-5">
                  {selectedJob.eligibility && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Eligibility</h4>
                      <p className="text-sm text-slate-650 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-xl border border-slate-150/40 dark:border-slate-850/40 whitespace-pre-wrap">
                        {selectedJob.eligibility}
                      </p>
                    </div>
                  )}
                  {selectedJob.selection_process && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Selection Process</h4>
                      <p className="text-sm text-slate-650 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-xl border border-slate-150/40 dark:border-slate-850/40 whitespace-pre-wrap">
                        {selectedJob.selection_process}
                      </p>
                    </div>
                  )}
                </div>

                {/* Info Note */}
                <div className="flex gap-3 items-start bg-purple-50/30 dark:bg-purple-950/10 p-4 rounded-2xl border border-purple-100/40 dark:border-purple-900/20">
                  <Info className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold text-purple-900 dark:text-purple-300 leading-relaxed">
                    Your platform profile (skills, education, and projects) will be attached securely and automatically.
                  </p>
                </div>

                {/* Resume Selection */}
                <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Select Resume/CV <span className="text-red-500">*</span>
                  </Label>
                  {resumes.length > 0 ? (
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-none focus:ring-1 focus:ring-purple-500 outline-none cursor-pointer"
                      required
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id} className="text-slate-900">
                          {r.name} {r.is_default ? "(Default)" : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 p-4 rounded-xl flex flex-col gap-2">
                      <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                        You have not uploaded any resumes yet.
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Please upload at least one resume on your Profile page before applying.
                      </p>
                    </div>
                  )}
                </div>

                {/* Dynamic Fields */}
                {(selectedJob.custom_fields || []).length > 0 && (
                  <div className="space-y-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Additional Details</h4>
                    {selectedJob.custom_fields.map((cf) => (
                      <div key={cf.label} className="space-y-2">
                        <Label className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {cf.label} {cf.required && <span className="text-red-500">*</span>}
                        </Label>
                        <Input
                          type={cf.type === "url" ? "url" : cf.type === "number" ? "number" : "text"}
                          required={cf.required}
                          value={customAnswers[cf.label] || ""}
                          onChange={(e) => setCustomAnswers((p) => ({ ...p, [cf.label]: e.target.value }))}
                          placeholder={`Enter your ${cf.label.toLowerCase()}`}
                          className="h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus-visible:ring-1 focus-visible:ring-purple-500"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-800/80">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-950/40 shadow-none px-6"
                    onClick={() => setSelectedJob(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={applying}
                    className="h-11 rounded-xl text-sm font-bold bg-purple-600 hover:bg-purple-700 text-white hover:text-white dark:bg-purple-600 dark:hover:bg-purple-700 shadow-sm px-6 border border-transparent flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    {applying ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Submitting</>
                    ) : (
                      <>Submit Application <ChevronRight className="w-4 h-4" /></>
                    )}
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
