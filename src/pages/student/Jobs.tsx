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
  Loader2, ChevronRight, Building2, Target, Clock, Users, TrendingUp, Info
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
  full_time: "bg-purple-50 text-[#6C3EF4] border-purple-200/50 dark:bg-[#6C3EF4]/10 dark:text-[#8D6BFF]",
  internship: "bg-emerald-50 text-emerald-700 border-emerald-200/50 dark:bg-emerald-500/10 dark:text-emerald-400",
  contract: "bg-orange-50 text-orange-700 border-orange-200/50 dark:bg-orange-500/10 dark:text-orange-400",
  part_time: "bg-blue-50 text-blue-700 border-blue-200/50 dark:bg-blue-500/10 dark:text-blue-400",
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
    <div className="w-full min-h-screen  dark:bg-gray-950 font-sans antialiased pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937] dark:text-white">
              Job Opportunities
            </h2>
            <p className="text-sm font-medium text-[#6B7280] dark:text-gray-400">
              Discover and apply to the latest openings curated specifically for your skill set.
            </p>
          </div>
          <Badge variant="outline" className="px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-gray-900 border-[#E5E7EB] dark:border-gray-800 font-semibold text-[#1F2937] dark:text-gray-300 shadow-sm w-fit">
            <span className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6C3EF4] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6C3EF4]"></span>
              </span>
              <span>{filtered.length} Active Listings</span>
            </span>
          </Badge>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-5 duration-700">
          {[
            { icon: Briefcase, label: "Available Jobs", value: jobs.length, color: "text-[#6C3EF4]", bg: "bg-[#6C3EF4]/10" },
            { icon: CheckCircle2, label: "Applied", value: Object.values(applied).filter(Boolean).length, color: "text-emerald-600", bg: "bg-emerald-50" },
            { icon: Target, label: "Match Rate", value: `${jobs.length > 0 ? Math.round((Object.values(applied).filter(Boolean).length / jobs.length) * 100) : 0}%`, color: "text-blue-600", bg: "bg-blue-50" },
            { icon: TrendingUp, label: "New This Week", value: jobs.filter((j) => new Date(j.created_at) > new Date(new Date().setDate(new Date().getDate() - 7))).length, color: "text-purple-600", bg: "bg-purple-50" },
          ].map((stat, i) => (
            <Card key={i} className="border-[#E5E7EB] dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900 rounded-xl hover:shadow transition-shadow duration-300">
              <CardContent className="p-4 sm:p-5 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${stat.bg} dark:bg-gray-800 flex-shrink-0`}>
                  <stat.icon className={`w-5 h-5 ${stat.color} dark:text-gray-300`} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#6B7280] dark:text-gray-400 uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold tracking-tight text-[#1F2937] dark:text-white leading-none mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="relative flex-1 group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] group-focus-within:text-[#6C3EF4] transition-colors" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles, companies, or required skills..."
              className="pl-10 h-11 rounded-xl border-[#E5E7EB] dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm focus-visible:ring-1 focus-visible:ring-[#6C3EF4] focus-visible:border-[#6C3EF4] text-sm font-medium text-[#1F2937] dark:text-white placeholder:text-[#9CA3AF]"
            />
          </div>
          <div className="relative min-w-[200px]">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#E5E7EB] dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-2 text-sm font-semibold text-[#1F2937] dark:text-gray-300 shadow-sm focus:ring-1 focus:ring-[#6C3EF4] outline-none cursor-pointer appearance-none"
            >
              <option value="all">All Job Types</option>
              {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <ChevronRight className="w-4 h-4 text-[#6B7280] rotate-90" />
            </div>
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="animate-in fade-in slide-in-from-bottom-7 duration-700">
          {loading ? (
            <div className="flex justify-center items-center h-64 border border-[#E5E7EB] dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-sm">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-6 h-6 text-[#6C3EF4] animate-spin" />
                <span className="text-sm font-semibold text-[#6B7280]">Fetching opportunities...</span>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <Card className="border-dashed border-2 border-[#E5E7EB] dark:border-gray-800/80 bg-transparent shadow-none rounded-xl">
              <CardContent className="py-20 text-center flex flex-col items-center">
                <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-2xl border border-[#E5E7EB] dark:border-gray-700 flex items-center justify-center mb-4 shadow-sm">
                  <Search className="w-6 h-6 text-[#6B7280]" />
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] dark:text-white mb-1">No listings found</h3>
                <p className="text-[#6B7280] text-sm font-medium">Try adjusting your search criteria or filters.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filtered.map((job) => {
                const isApplied = applied[job.id];
                const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
                const packageNum = formatPackage(job.package);

                return (
                  <Card
                    key={job.id}
                    className="group bg-white dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md hover:border-[#6C3EF4]/40 transition-all duration-300 flex flex-col overflow-hidden"
                  >
                    <CardContent className="p-5 sm:p-6 flex flex-col flex-grow">
                      
                      {/* Card Header */}
                      <div className="flex justify-between items-start gap-4 mb-5">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="p-3 bg-[#F9FAFB] dark:bg-gray-800 rounded-xl border border-[#E5E7EB] dark:border-gray-700 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-sm">
                            <Building2 className="w-6 h-6 text-[#4B5563] dark:text-gray-300" strokeWidth={1.5} />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-[#1F2937] dark:text-white truncate tracking-tight">
                              {job.title}
                            </h3>
                            <p className="text-sm font-medium text-[#6B7280] dark:text-gray-400 mt-0.5 truncate">
                              {job.company_name}
                            </p>
                          </div>
                        </div>
                        <Badge className={`rounded-md border px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase flex-shrink-0 shadow-none ${JOB_TYPE_COLORS[job.job_type] || "bg-gray-50 text-gray-700"}`}>
                          {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                        </Badge>
                      </div>

                      {/* "Card-in-Card" Data Display */}
                      <div className="bg-[#F9FAFB] dark:bg-gray-800/40 rounded-xl p-4 border border-[#E5E7EB] dark:border-gray-800 grid grid-cols-2 gap-4 mb-5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-gray-400">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="text-[11px] font-bold uppercase tracking-wider">Location</span>
                          </div>
                          <span className="text-sm font-semibold text-[#1F2937] dark:text-gray-200 truncate pl-5">
                            {job.location}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-[#6B7280] dark:text-gray-400">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span className="text-[11px] font-bold uppercase tracking-wider">Package</span>
                          </div>
                          <span className="text-sm font-bold text-[#6C3EF4] dark:text-[#8D6BFF] pl-5">
                            ₹{packageNum} LPA
                          </span>
                        </div>
                      </div>

                      {/* Skills Tags */}
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {skills.slice(0, 4).map((s) => (
                            <span key={s} className="px-2.5 py-1 text-[11px] font-semibold bg-white dark:bg-gray-800 text-[#4B5563] dark:text-gray-300 rounded-md border border-[#E5E7EB] dark:border-gray-700 shadow-sm">
                              {s}
                            </span>
                          ))}
                          {skills.length > 4 && (
                            <span className="px-2.5 py-1 text-[11px] font-semibold text-[#6B7280]">
                              +{skills.length - 4} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Description Preview */}
                      <p className="text-[13px] text-[#6B7280] dark:text-gray-400 line-clamp-2 leading-relaxed mb-6 flex-grow">
                        {job.description}
                      </p>

                      {/* Footer Info & Action */}
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs font-semibold text-[#6B7280]">
                          {job.deadline && (
                            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                              <Calendar className="w-3.5 h-3.5" /> Due {job.deadline}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5" /> {job.applicant_count || 0} applied
                          </span>
                        </div>

                        <Button
                          className={`h-10 px-5 rounded-lg text-sm font-bold tracking-wide transition-all duration-300 group/btn ${
                            isApplied
                              ? "bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB] dark:bg-gray-800 dark:text-gray-500 dark:border-gray-700 shadow-none cursor-default hover:bg-[#F3F4F6]"
                              : "bg-[#6C3EF4] hover:bg-[#5A32D6] text-white shadow-sm hover:shadow"
                          }`}
                          variant={isApplied ? "outline" : "default"}
                          onClick={() => !isApplied && openApply(job)}
                          disabled={isApplied}
                        >
                          {isApplied ? (
                            <span className="flex items-center justify-center gap-2">
                              <CheckCircle2 className="w-4 h-4" /> Applied
                            </span>
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              Apply Now
                              <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                            </span>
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

        {/* Premium Apply Dialog */}
        {selectedJob && (
          <Dialog open onOpenChange={() => setSelectedJob(null)}>
            <DialogContent className="sm:max-w-[460px] p-0 border border-[#E5E7EB] dark:border-gray-800 shadow-2xl rounded-2xl bg-white dark:bg-gray-900 font-sans overflow-hidden">
              
              <DialogHeader className="p-6 border-b border-[#E5E7EB] dark:border-gray-800 bg-[#F9FAFB] dark:bg-gray-800/50">
                <DialogTitle className="flex items-center gap-4">
                  <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-[#E5E7EB] dark:border-gray-700 shadow-sm">
                    <Building2 className="w-6 h-6 text-[#1F2937] dark:text-gray-300" strokeWidth={1.5} />
                  </div>
                  <div className="text-left min-w-0">
                    <span className="block text-lg font-bold text-[#1F2937] dark:text-white leading-tight truncate">
                      Apply to {selectedJob.company_name}
                    </span>
                    <span className="block text-xs font-semibold text-[#6B7280] mt-1 truncate">
                      {selectedJob.title} • {selectedJob.location}
                    </span>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Application form for {selectedJob.title}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleApply} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                
                {/* Meta details list */}
                <div className="grid grid-cols-2 gap-4 bg-[#F9FAFB] dark:bg-gray-800/40 border border-[#E5E7EB] dark:border-gray-800 p-4 rounded-xl">
                  <div>
                    <p className="text-[#6B7280] mb-1 text-[10px] font-bold uppercase tracking-wider">Package</p>
                    <p className="font-bold text-sm text-[#6C3EF4] dark:text-[#8D6BFF]">{selectedJob.package}</p>
                  </div>
                  {selectedJob.deadline && (
                    <div>
                      <p className="text-[#6B7280] mb-1 text-[10px] font-bold uppercase tracking-wider">Deadline</p>
                      <p className="font-bold text-sm text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                        <Clock className="w-4 h-4" /> {selectedJob.deadline}
                      </p>
                    </div>
                  )}
                </div>

                {/* Requirements */}
                <div className="space-y-5">
                  {selectedJob.eligibility && (
                    <div className="space-y-1.5">
                      <h4 className="text-[13px] font-bold text-[#1F2937] dark:text-gray-200">Eligibility</h4>
                      <p className="text-[13px] text-[#6B7280] dark:text-gray-400 leading-relaxed bg-[#F5F6FA] dark:bg-gray-800/30 p-3.5 rounded-lg border border-[#E5E7EB] dark:border-gray-800">
                        {selectedJob.eligibility}
                      </p>
                    </div>
                  )}
                  {selectedJob.selection_process && (
                    <div className="space-y-1.5">
                      <h4 className="text-[13px] font-bold text-[#1F2937] dark:text-gray-200">Selection Process</h4>
                      <p className="text-[13px] text-[#6B7280] dark:text-gray-400 leading-relaxed bg-[#F5F6FA] dark:bg-gray-800/30 p-3.5 rounded-lg border border-[#E5E7EB] dark:border-gray-800">
                        {selectedJob.selection_process}
                      </p>
                    </div>
                  )}
                </div>

                {/* Info Note */}
                <div className="flex gap-3 items-start bg-blue-50/50 dark:bg-blue-900/10 p-3.5 rounded-lg border border-blue-100 dark:border-blue-900/30">
                  <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-blue-900 dark:text-blue-200 leading-relaxed">
                    Your platform profile (skills, education, and projects) will be attached securely and automatically.
                  </p>
                </div>

                {/* Dynamic Fields */}
                {(selectedJob.custom_fields || []).length > 0 && (
                  <div className="space-y-4 pt-2 border-t border-[#E5E7EB] dark:border-gray-800">
                    <h4 className="text-sm font-bold text-[#1F2937] dark:text-white">Additional Details</h4>
                    {selectedJob.custom_fields.map((cf) => (
                      <div key={cf.label} className="space-y-2">
                        <Label className="text-[13px] font-semibold text-[#4B5563] dark:text-gray-300">
                          {cf.label} {cf.required && <span className="text-rose-500">*</span>}
                        </Label>
                        <Input
                          type={cf.type === "url" ? "url" : cf.type === "number" ? "number" : "text"}
                          required={cf.required}
                          value={customAnswers[cf.label] || ""}
                          onChange={(e) => setCustomAnswers((p) => ({ ...p, [cf.label]: e.target.value }))}
                          placeholder={`Enter your ${cf.label.toLowerCase()}`}
                          className="h-10 rounded-lg border-[#E5E7EB] dark:border-gray-700 focus-visible:ring-1 focus-visible:ring-[#6C3EF4] shadow-sm text-[13px] dark:bg-gray-900"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 rounded-lg text-[13px] font-bold text-[#6B7280] border-[#E5E7EB] dark:border-gray-700 hover:bg-[#F5F6FA] dark:hover:bg-gray-800"
                    onClick={() => setSelectedJob(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={applying}
                    className="h-10 rounded-lg text-[13px] font-bold bg-[#6C3EF4] hover:bg-[#5A32D6] text-white shadow-sm min-w-[130px] group/submit"
                  >
                    {applying ? (
                      <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Submitting</span>
                    ) : (
                      <span className="flex items-center gap-2">Submit Application <ChevronRight className="w-4 h-4 group-hover/submit:translate-x-1 transition-transform" /></span>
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