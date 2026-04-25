// src/pages/student/Jobs.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Briefcase, Search, MapPin, DollarSign, Calendar, CheckCircle2,
  Loader2, ChevronRight, Building2, Target, Clock, Users, TrendingUp
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
  custom_fields: { label: string; type: string; required: boolean }[];
  company_name: string;
  applicant_count: number;
  created_at: string;
}

interface AppliedSet {
  [jobId: number]: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const JOB_TYPE_COLORS: Record<string, string> = {
  full_time: "bg-[#6C3EF4]/10 text-[#6C3EF4] border-[#6C3EF4]/20 dark:bg-[#6C3EF4]/20 dark:text-[#8D6BFF]",
  internship: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400",
  contract: "bg-orange-500/10 text-orange-700 border-orange-500/20 dark:bg-orange-500/20 dark:text-orange-400",
  part_time: "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400",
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
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applying, setApplying] = useState(false);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([API.get("/jobs/"), API.get("/student/job-applications/")])
      .then(([jobsRes, appsRes]) => {
        setJobs(jobsRes.data.jobs || []);
        const appliedIds: AppliedSet = {};
        (appsRes.data.applications || []).forEach((a: any) => {
          appliedIds[a.job] = true;
        });
        setApplied(appliedIds);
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
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setApplying(true);
    try {
      await API.post(`/jobs/${selectedJob.id}/apply/`, { custom_answers: customAnswers });
      toast.success(`Applied to ${selectedJob.title}!`);
      setApplied((prev) => ({ ...prev, [selectedJob.id]: true }));
      setSelectedJob(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Application failed");
    } finally {
      setApplying(false);
    }
  };

  const filtered = jobs.filter((j) => {
    const matchSearch =
      !search ||
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company_name.toLowerCase().includes(search.toLowerCase()) ||
      j.required_skills.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || j.job_type === typeFilter;
    return matchSearch && matchType;
  });

  const formatPackage = (pkg: string): string => {
    const match = pkg.match(/(\d+(?:\.\d+)?)/);
    return match ? match[1] : pkg;
  };

  return (
    <div className="w-full min-h-screen dark:bg-gray-950 font-['Poppins',sans-serif] antialiased selection:bg-[#6C3EF4]/20 selection:text-[#6C3EF4] pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
          <div className="space-y-2">
            <h2 className="font-['Montserrat',sans-serif] text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2937] dark:text-white">
              Job Opportunities
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg font-medium max-w-2xl leading-relaxed">
              Discover and apply to the latest openings curated specifically for your skill set.
            </p>
          </div>
          <Badge variant="outline" className="px-5 py-2.5 text-sm rounded-2xl bg-[#FFFFFF] dark:bg-gray-900 shadow-sm border-[#E5E7EB] dark:border-gray-800 font-semibold text-[#1F2937] dark:text-gray-300">
            <span className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6C3EF4] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#6C3EF4]"></span>
              </span>
              <span><span className="font-['Montserrat',sans-serif] font-bold text-[#6C3EF4]">{filtered.length}</span> Active Listings</span>
            </span>
          </Badge>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {[
            { icon: Briefcase, label: "Available Jobs", value: jobs.length, color: "text-[#6C3EF4]", bg: "bg-[#6C3EF4]/10", border: "border-[#6C3EF4]/20" },
            { icon: CheckCircle2, label: "Applied", value: Object.values(applied).filter(Boolean).length, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
            { icon: Target, label: "Match Rate", value: `${jobs.length > 0 ? Math.round((Object.values(applied).filter(Boolean).length / jobs.length) * 100) : 0}%`, color: "text-[#6C3EF4]", bg: "bg-[#6C3EF4]/10", border: "border-[#6C3EF4]/20" },
            { icon: TrendingUp, label: "New This Week", value: jobs.filter((j) => new Date(j.created_at) > new Date(new Date().setDate(new Date().getDate() - 7))).length, color: "text-[#6C3EF4]", bg: "bg-[#6C3EF4]/10", border: "border-[#6C3EF4]/20" },
          ].map((stat, i) => (
            <Card key={i} className="border border-[#E5E7EB] dark:border-gray-800 shadow-sm bg-[#FFFFFF] dark:bg-gray-900 rounded-[20px] overflow-hidden transition-all duration-300 hover:shadow-md">
              <CardContent className="p-6 flex items-center gap-5">
                <div className={`p-4 rounded-2xl border ${stat.bg} ${stat.border} dark:bg-gray-800 dark:border-gray-700 transition-transform duration-300`}>
                  <stat.icon className={`w-6 h-6 ${stat.color} dark:text-gray-300`} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#6B7280] dark:text-gray-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="font-['Montserrat',sans-serif] text-3xl font-black tracking-tight text-[#1F2937] dark:text-white mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280] group-focus-within:text-[#6C3EF4] transition-colors" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles, companies, or required skills..."
              className="pl-14 h-[56px] rounded-[18px] border-[#E5E7EB] dark:border-gray-800 bg-[#FFFFFF] dark:bg-gray-900 shadow-sm focus-visible:ring-2 focus-visible:ring-[#6C3EF4] focus-visible:border-transparent transition-all font-medium text-[#1F2937] dark:text-white placeholder:text-[#6B7280]/70 text-base"
            />
          </div>
          <div className="relative min-w-[240px]">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full h-[56px] rounded-[18px] border border-[#E5E7EB] dark:border-gray-800 bg-[#FFFFFF] dark:bg-gray-900 px-6 py-2 text-[15px] font-semibold text-[#1F2937] dark:text-gray-300 shadow-sm focus:ring-2 focus:ring-[#6C3EF4] outline-none transition-all cursor-pointer appearance-none hover:border-[#E5E7EB]"
            >
              <option value="all">All Job Types</option>
              {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-5 flex items-center pointer-events-none">
              <ChevronRight className="w-5 h-5 text-[#6B7280] rotate-90" />
            </div>
          </div>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="flex flex-col justify-center items-center h-72 gap-5">
            <Loader2 className="w-10 h-10 text-[#6C3EF4] animate-spin" />
            <p className="text-sm font-bold text-[#6B7280] animate-pulse tracking-wider uppercase">Fetching opportunities...</p>
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-dashed border-2 border-[#E5E7EB] dark:border-gray-800/80 bg-transparent shadow-none rounded-[32px]">
            <CardContent className="py-28 text-center flex flex-col items-center">
              <div className="bg-[#FFFFFF] dark:bg-gray-800/50 w-20 h-20 rounded-[24px] flex items-center justify-center mb-6 shadow-sm border border-[#E5E7EB] dark:border-gray-700">
                <Search className="w-10 h-10 text-[#6B7280]/60" />
              </div>
              <h3 className="font-['Montserrat',sans-serif] text-2xl font-black tracking-tight text-[#1F2937] dark:text-white mb-3">No listings found</h3>
              <p className="text-[#6B7280] max-w-md mx-auto font-medium text-[15px]">We couldn't find any positions matching your current search criteria. Try adjusting your filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((job) => {
              const isApplied = applied[job.id];
              const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
              const packageNum = formatPackage(job.package);

              return (
                <Card
                  key={job.id}
                  className="group relative bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-[24px] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-[#6C3EF4] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <CardContent className="p-7 md:p-8 flex flex-col flex-grow gap-7">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-5 min-w-0 flex-1">
                        <div className="p-4 bg-[#F5F6FA] dark:bg-gray-800 rounded-[16px] flex-shrink-0 border border-[#E5E7EB] dark:border-gray-700 group-hover:scale-105 transition-transform duration-300">
                          <Building2 className="w-7 h-7 text-[#1F2937] dark:text-gray-300" />
                        </div>
                        <div className="min-w-0 flex-1 pt-1">
                          <h3 className="font-['Montserrat',sans-serif] text-xl md:text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white truncate mb-1.5">
                            {job.title}
                          </h3>
                          <p className="text-[15px] font-semibold text-[#6B7280] dark:text-gray-400">
                            {job.company_name}
                          </p>
                        </div>
                      </div>
                      <Badge className={`rounded-xl border px-3 py-1.5 text-[11px] font-bold tracking-widest uppercase flex-shrink-0 shadow-sm ${JOB_TYPE_COLORS[job.job_type] || ""}`}>
                        {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                      </Badge>
                    </div>

                    {/* Key Details */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3.5 p-3 rounded-[16px] bg-[#F5F6FA] dark:bg-gray-800/50 border border-[#E5E7EB] dark:border-gray-800">
                        <div className="p-2 bg-[#FFFFFF] dark:bg-gray-800 rounded-xl shadow-sm border border-[#E5E7EB] dark:border-gray-700">
                          <MapPin className="w-4 h-4 text-[#6B7280]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest mb-0.5">Location</p>
                          <p className="text-sm font-bold text-[#1F2937] dark:text-gray-200 truncate">{job.location}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3.5 p-3 rounded-[16px] bg-[#6C3EF4]/5 dark:bg-[#6C3EF4]/5 border border-[#6C3EF4]/10 dark:border-[#6C3EF4]/10">
                        <div className="p-2 bg-[#FFFFFF] dark:bg-gray-800 rounded-xl shadow-sm border border-[#6C3EF4]/20 dark:border-[#6C3EF4]/20">
                          <DollarSign className="w-4 h-4 text-[#6C3EF4] dark:text-[#8D6BFF]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-[#6C3EF4]/70 dark:text-[#8D6BFF]/70 uppercase tracking-widest mb-0.5">Package</p>
                          <p className="font-['Montserrat',sans-serif] text-[15px] font-black text-[#6C3EF4] dark:text-[#8D6BFF] truncate">₹{packageNum} LPA</p>
                        </div>
                      </div>
                    </div>

                    {/* Skills */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {skills.slice(0, 4).map((s) => (
                          <span key={s} className="px-3 py-1.5 text-xs font-semibold bg-[#F5F6FA] dark:bg-gray-800 text-[#6B7280] dark:text-gray-300 rounded-[10px] border border-[#E5E7EB] dark:border-gray-700 hover:border-[#6B7280]/30 transition-colors">
                            {s}
                          </span>
                        ))}
                        {skills.length > 4 && (
                          <span className="px-3 py-1.5 text-xs font-bold bg-[#FFFFFF] dark:bg-gray-900 text-[#6B7280] border border-dashed border-[#E5E7EB] dark:border-gray-700 rounded-[10px]">
                            +{skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description Preview */}
                    <p className="text-[15px] text-[#6B7280] dark:text-gray-400 line-clamp-2 leading-relaxed flex-grow">
                      {job.description}
                    </p>

                    <div className="pt-4 flex items-center justify-between border-t border-[#E5E7EB] dark:border-gray-800/80">
                      <div className="flex items-center gap-5 text-xs font-bold text-[#6B7280]">
                        {job.deadline && (
                          <span className="flex items-center gap-2 text-rose-500 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400 px-2.5 py-1 rounded-md">
                            <Calendar className="w-4 h-4" /> Due {job.deadline}
                          </span>
                        )}
                        <span className="flex items-center gap-2">
                          <Users className="w-4 h-4" /> {job.applicant_count || 0} applied
                        </span>
                      </div>
                    </div>

                    {/* Apply Button */}
                    <Button
                      className={`w-full h-[52px] rounded-[16px] text-[15px] font-bold tracking-wide transition-all duration-300 group/btn ${
                        isApplied
                          ? "bg-[#F5F6FA] text-[#6B7280] border-2 border-[#E5E7EB] dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700 shadow-none cursor-default hover:bg-[#F5F6FA] hover:text-[#6B7280]"
                          : "bg-[#6C3EF4] hover:bg-[#5A32D6] text-[#FFFFFF] hover:text-[#FFFFFF] shadow-sm hover:shadow-md"
                      }`}
                      variant={isApplied ? "outline" : "default"}
                      onClick={() => !isApplied && openApply(job)}
                      disabled={isApplied}
                    >
                      {isApplied ? (
                        <span className="flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-5 h-5" /> Application Submitted
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          Apply for Position
                          <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1.5 transition-transform" />
                        </span>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Apply Dialog */}
        {selectedJob && (
          <Dialog open onOpenChange={() => setSelectedJob(null)}>
            <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden border border-[#E5E7EB] dark:border-gray-800 shadow-2xl rounded-[28px] bg-[#FFFFFF] dark:bg-gray-900 font-['Poppins',sans-serif]">
              {/* Header */}
              <div className="bg-[#F5F6FA] dark:bg-gray-800/50 p-7 border-b border-[#E5E7EB] dark:border-gray-800">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-5 text-xl">
                    <div className="p-3.5 bg-[#FFFFFF] dark:bg-gray-800 rounded-[16px] shadow-sm border border-[#E5E7EB] dark:border-gray-700">
                      <Building2 className="w-7 h-7 text-[#1F2937] dark:text-gray-300" />
                    </div>
                    <div className="text-left">
                      <span className="font-['Montserrat',sans-serif] block text-2xl font-black tracking-tight text-[#1F2937] dark:text-white">
                        Apply to {selectedJob.company_name}
                      </span>
                      <span className="block text-sm font-semibold text-[#6B7280] mt-1.5">
                        {selectedJob.title} • {selectedJob.location}
                      </span>
                    </div>
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Application form for {selectedJob.title}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <form onSubmit={handleApply} className="p-7 space-y-7 max-h-[75vh] overflow-y-auto">
                
                {/* Highlight Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 rounded-[20px] bg-[#6C3EF4]/5 border border-[#6C3EF4]/10 dark:bg-[#6C3EF4]/10 dark:border-[#6C3EF4]/20">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#6C3EF4]/70 dark:text-[#8D6BFF]/70 mb-1.5">Compensation</p>
                    <p className="font-['Montserrat',sans-serif] font-black text-lg text-[#6C3EF4] dark:text-[#8D6BFF]">{selectedJob.package}</p>
                  </div>
                  {selectedJob.deadline && (
                    <div className="p-5 rounded-[20px] bg-[#F5F6FA] dark:bg-gray-800/50 border border-[#E5E7EB] dark:border-gray-800">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-[#6B7280] mb-1.5">Deadline</p>
                      <p className="font-['Montserrat',sans-serif] font-bold text-lg text-rose-600 dark:text-rose-400 flex items-center gap-2">
                        <Clock className="w-5 h-5" /> {selectedJob.deadline}
                      </p>
                    </div>
                  )}
                </div>

                {/* Requirement Blocks */}
                <div className="space-y-6">
                  {selectedJob.eligibility && (
                    <div className="space-y-2.5">
                      <h4 className="font-['Montserrat',sans-serif] text-[16px] font-extrabold text-[#1F2937] dark:text-gray-100">Eligibility Criteria</h4>
                      <p className="text-[15px] text-[#6B7280] dark:text-gray-400 leading-relaxed p-5 bg-[#F5F6FA] dark:bg-gray-800/30 rounded-[18px] border border-[#E5E7EB] dark:border-gray-800">
                        {selectedJob.eligibility}
                      </p>
                    </div>
                  )}
                  {selectedJob.selection_process && (
                    <div className="space-y-2.5">
                      <h4 className="font-['Montserrat',sans-serif] text-[16px] font-extrabold text-[#1F2937] dark:text-gray-100">Selection Process</h4>
                      <p className="text-[15px] text-[#6B7280] dark:text-gray-400 leading-relaxed p-5 bg-[#F5F6FA] dark:bg-gray-800/30 rounded-[18px] border border-[#E5E7EB] dark:border-gray-800">
                        {selectedJob.selection_process}
                      </p>
                    </div>
                  )}
                </div>

                {/* Warning/Info Banner */}
                <div className="rounded-[18px] border border-[#6C3EF4]/20 bg-[#6C3EF4]/5 dark:bg-[#6C3EF4]/10 p-5 text-[14px] text-[#6C3EF4] dark:text-[#8D6BFF] flex gap-4">
                  <CheckCircle2 className="w-6 h-6 flex-shrink-0 text-[#6C3EF4] dark:text-[#8D6BFF] mt-0.5" />
                  <p className="leading-relaxed font-semibold">
                    Your platform profile (skills, education, and projects) will be securely and automatically attached to this application.
                  </p>
                </div>

                {/* Custom Fields */}
                {(selectedJob.custom_fields || []).length > 0 && (
                  <div className="space-y-6 pt-2">
                    <div className="flex items-center gap-4">
                      <div className="h-px bg-[#E5E7EB] dark:bg-gray-800 flex-1" />
                      <span className="font-['Montserrat',sans-serif] text-[11px] font-bold uppercase tracking-widest text-[#6B7280]">Additional Information</span>
                      <div className="h-px bg-[#E5E7EB] dark:bg-gray-800 flex-1" />
                    </div>
                    
                    {selectedJob.custom_fields.map((cf) => (
                      <div key={cf.label} className="space-y-2.5">
                        <Label className="text-[15px] font-bold text-[#1F2937] dark:text-gray-300">
                          {cf.label} {cf.required && <span className="text-rose-500">*</span>}
                        </Label>
                        <Input
                          type={cf.type === "url" ? "url" : cf.type === "number" ? "number" : "text"}
                          required={cf.required}
                          value={customAnswers[cf.label] || ""}
                          onChange={(e) => setCustomAnswers((p) => ({ ...p, [cf.label]: e.target.value }))}
                          placeholder={cf.type === "url" ? "https://" : `Enter your ${cf.label.toLowerCase()}`}
                          className="h-[56px] rounded-[16px] border-[#E5E7EB] dark:border-gray-700 focus-visible:ring-2 focus-visible:ring-[#6C3EF4] bg-[#FFFFFF] dark:bg-gray-900 font-medium text-[#1F2937] dark:text-white placeholder:text-[#6B7280]/60 text-[15px]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-1/3 h-[56px] rounded-[16px] text-[15px] font-bold text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F5F6FA] dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 border-2 border-[#E5E7EB] dark:border-gray-700 transition-all"
                    onClick={() => setSelectedJob(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={applying}
                    className="w-2/3 h-[56px] rounded-[16px] text-[16px] font-bold tracking-wide transition-all bg-[#6C3EF4] hover:bg-[#5A32D6] text-[#FFFFFF] hover:text-[#FFFFFF] shadow-md hover:shadow-lg group/submit"
                  >
                    {applying ? (
                      <span className="flex items-center gap-3"><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</span>
                    ) : (
                      <span className="flex items-center gap-3">Submit Application <ChevronRight className="w-5 h-5 group-hover/submit:translate-x-1.5 transition-transform" /></span>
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