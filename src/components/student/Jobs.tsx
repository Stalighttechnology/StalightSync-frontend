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
    const match = pkg.match(/(\d+(?:\.\d+)?)/);
    return match ? match[1] : pkg;
  };

  return (
    <div className="w-full min-h-screen bg-white font-sans antialiased pb-16">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
              Job Opportunities
            </h2>
            <p className="text-sm font-medium text-[#6B7280]">
              Discover and apply to the latest openings curated specifically for your skill set.
            </p>
          </div>
          <div className="px-4 py-2 rounded-lg bg-[#F5F6FA] border border-[#E5E7EB] font-semibold text-sm text-[#1F2937] w-fit flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#9333ea]" />
            <span>{filtered.length} Active Listings</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Briefcase, label: "Available Jobs", value: jobs.length },
            { icon: CheckCircle2, label: "Applied", value: Object.values(applied).filter(Boolean).length },
            { icon: Target, label: "Match Rate", value: `${jobs.length > 0 ? Math.round((Object.values(applied).filter(Boolean).length / jobs.length) * 100) : 0}%` },
            { icon: TrendingUp, label: "New This Week", value: jobs.filter((j) => new Date(j.created_at) > new Date(new Date().setDate(new Date().getDate() - 7))).length },
          ].map((stat, i) => (
            <Card key={i} className="border border-[#E5E7EB] shadow-none bg-white rounded-xl">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#F5F6FA] border border-[#E5E7EB] flex-shrink-0">
                  <stat.icon className="w-5 h-5 text-[#1F2937]" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold text-[#1F2937] leading-none mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px] group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] group-focus-within:text-[#9333ea] transition-colors" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles, companies, or required skills..."
              className="pl-10 h-11 rounded-lg border border-[#E5E7EB] bg-white shadow-none focus-visible:ring-1 focus-visible:ring-[#9333ea] focus-visible:border-[#9333ea] text-sm font-medium text-[#1F2937] placeholder:text-[#6B7280]"
            />
          </div>
          <div className="relative min-w-[160px]">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 pr-10 text-sm font-semibold text-[#1F2937] shadow-none focus:ring-1 focus:ring-[#9333ea] outline-none cursor-pointer appearance-none truncate"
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
          <div className="relative min-w-[160px]">
            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 pr-10 text-sm font-semibold text-[#1F2937] shadow-none focus:ring-1 focus:ring-[#9333ea] outline-none cursor-pointer appearance-none truncate"
            >
              <option value="all">All Companies</option>
              {uniqueCompanies.map((company) => (
                <option key={company} value={company}>{company}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <ChevronRight className="w-4 h-4 text-[#6B7280] rotate-90" />
            </div>
          </div>
          <div className="relative min-w-[160px]">
            <select
              value={applicationStateFilter}
              onChange={(e) => setApplicationStateFilter(e.target.value)}
              className="w-full h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 pr-10 text-sm font-semibold text-[#1F2937] shadow-none focus:ring-1 focus:ring-[#9333ea] outline-none cursor-pointer appearance-none truncate"
            >
              <option value="all">All Status</option>
              <option value="applied">Applied</option>
              <option value="not_applied">Not Applied</option>
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
              <ChevronRight className="w-4 h-4 text-[#6B7280] rotate-90" />
            </div>
          </div>
        </div>

        {/* Jobs Grid */}
        <div>
          {loading ? (
            <div className="flex justify-center items-center h-64 border border-[#E5E7EB] rounded-xl bg-[#F5F6FA]">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-6 h-6 text-[#9333ea] animate-spin" />
                <span className="text-sm font-semibold text-[#6B7280]">Fetching opportunities...</span>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <Card className="border-dashed border-2 border-[#E5E7EB] bg-transparent shadow-none rounded-xl">
              <CardContent className="py-20 text-center flex flex-col items-center">
                <div className="w-14 h-14 bg-white rounded-xl border border-[#E5E7EB] flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-[#6B7280]" />
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] mb-1">No listings found</h3>
                <p className="text-[#6B7280] text-sm font-medium">Try adjusting your search criteria or filters.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {currentJobs.map((job) => {
                const isApplied = job.has_applied || !!applied[job.id];
                const applicationStatus = applied[job.id] || "applied";
                const skills = job.required_skills.split(",").map((s) => s.trim()).filter(Boolean);
                const packageNum = formatPackage(job.package);

                return (
                  <Card
                    key={job.id}
                    className="bg-white border border-[#E5E7EB] rounded-xl shadow-none hover:border-[#9333ea] transition-colors flex flex-col overflow-hidden"
                  >
                    <CardContent className="p-6 flex flex-col flex-grow">

                      {/* Card Header */}
                      <div className="flex justify-between items-start gap-4 mb-5">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 h-12 bg-[#F5F6FA] rounded-xl border border-[#E5E7EB] flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {job.company_logo_url ? (
                              <img src={job.company_logo_url} alt={job.company_name} className="w-full h-full object-contain p-1" />
                            ) : (
                              <Building2 className="w-6 h-6 text-[#1F2937]" strokeWidth={1.5} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-lg font-bold text-[#1F2937] truncate tracking-tight">
                              {job.title}
                            </h3>
                            <p className="text-sm font-medium text-[#6B7280] mt-0.5 truncate">
                              {job.company_name}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 items-center flex-shrink-0">
                          {job.status !== 'active' && (
                            <Badge className="rounded-md border border-amber-200 bg-amber-50 text-amber-700 px-2.5 py-1 text-[10px] font-bold tracking-wide shadow-none uppercase">
                              {job.status.replace("_", " ")}
                            </Badge>
                          )}
                          <Badge className={`rounded-md border px-2.5 py-1 text-[10px] font-bold tracking-wide shadow-none uppercase ${JOB_TYPE_COLORS[job.job_type] || "bg-[#F5F6FA] text-[#1F2937] border-[#E5E7EB]"}`}>
                            {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                          </Badge>
                        </div>
                      </div>

                      {/* "Card-in-Card" Data Display */}
                      <div className="bg-[#F5F6FA] rounded-xl p-4 border border-[#E5E7EB] grid grid-cols-2 gap-4 mb-5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-[#6B7280]">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="text-[11px] font-bold uppercase tracking-wider">Location</span>
                          </div>
                          <span className="text-sm font-semibold text-[#1F2937] truncate pl-5">
                            {job.location}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 text-[#6B7280]">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span className="text-[11px] font-bold uppercase tracking-wider">Package</span>
                          </div>
                          <span className="text-sm font-bold text-[#9333ea] pl-5">
                            ₹{packageNum} LPA
                          </span>
                        </div>
                      </div>

                      {/* Skills Tags */}
                      {skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-5">
                          {skills.slice(0, 4).map((s) => (
                            <span key={s} className="px-3 py-1 text-xs font-medium bg-white text-[#1F2937] rounded-md border border-[#E5E7EB]">
                              {s}
                            </span>
                          ))}
                          {skills.length > 4 && (
                            <span className="px-3 py-1 text-xs font-medium bg-[#F5F6FA] text-[#6B7280] rounded-md border border-[#E5E7EB]">
                              +{skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Description Preview */}
                      <p className="text-sm text-[#6B7280] line-clamp-2 leading-relaxed mb-6 flex-grow">
                        {job.description}
                      </p>

                      {/* Footer Info & Action */}
                      <div className="mt-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E5E7EB]">
                        <div className="flex items-center gap-4 text-xs font-semibold text-[#6B7280]">
                          {job.deadline && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-[#1F2937]" /> Due {job.deadline}
                            </span>
                          )}
                          <span className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-[#1F2937]" /> {job.applicant_count || 0} applied
                          </span>
                        </div>

                        <Button
                          className={`h-10 px-6 rounded-lg text-sm font-medium transition-all w-full sm:w-auto flex items-center justify-center gap-2 border ${isApplied || job.status !== 'active'
                              ? "bg-[#F5F6FA] text-[#6B7280] border-[#E5E7EB] hover:bg-[#F5F6FA] hover:text-[#6B7280] cursor-default shadow-none"
                              : "bg-[#9333ea] hover:bg-[#9147e0] text-white hover:text-white border-transparent shadow-none"
                            }`}
                          variant={isApplied || job.status !== 'active' ? "outline" : "default"}
                          onClick={() => !isApplied && job.status === 'active' && openApply(job)}
                          disabled={isApplied || job.status !== 'active'}
                        >
                          {isApplied ? (
                            <span className="capitalize flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4" /> {applicationStatus.replace(/_/g, " ")}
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

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8 col-span-1 lg:col-span-2 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1 hidden sm:flex">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 p-0 ${pageNum === currentPage ? 'bg-[#9333ea] text-white hover:bg-[#9147e0] border-transparent' : ''}`}
                      >
                        {pageNum}
                      </Button>
                    ))}
                  </div>
                  <span className="sm:hidden text-sm font-medium text-gray-500">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Premium Apply Dialog */}
        {selectedJob && (
          <Dialog open onOpenChange={() => setSelectedJob(null)}>
            <DialogContent className="sm:max-w-[460px] p-0 border border-[#E5E7EB] shadow-lg rounded-xl bg-white font-sans overflow-hidden">

              <DialogHeader className="p-6 border-b border-[#E5E7EB] bg-white">
                <DialogTitle className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#F5F6FA] rounded-xl border border-[#E5E7EB] flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {selectedJob.company_logo_url ? (
                      <img src={selectedJob.company_logo_url} alt={selectedJob.company_name} className="w-full h-full object-contain p-1" />
                    ) : (
                      <Building2 className="w-6 h-6 text-[#1F2937]" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="text-left min-w-0 pr-4">
                    <span className="block text-lg font-bold text-[#1F2937] leading-tight truncate">
                      Apply to {selectedJob.company_name}
                    </span>
                    <span className="block text-xs font-semibold text-[#6B7280] mt-1.5 line-clamp-2 sm:line-clamp-3 leading-relaxed break-words">
                      {selectedJob.title} • {selectedJob.location}
                    </span>
                  </div>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Application form for {selectedJob.title}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleApply} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto bg-white">

                {/* Meta details list */}
                <div className="grid grid-cols-2 gap-4 bg-[#F5F6FA] border border-[#E5E7EB] p-4 rounded-xl">
                  <div>
                    <p className="text-[#6B7280] mb-1 text-[10px] font-bold uppercase tracking-wider">Package</p>
                    <p className="font-bold text-sm text-[#9333ea]">{selectedJob.package}</p>
                  </div>
                  {selectedJob.deadline && (
                    <div>
                      <p className="text-[#6B7280] mb-1 text-[10px] font-bold uppercase tracking-wider">Deadline</p>
                      <p className="font-bold text-sm text-[#1F2937] flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#6B7280]" /> {selectedJob.deadline}
                      </p>
                    </div>
                  )}
                </div>

                {/* Requirements */}
                <div className="space-y-5">
                  {selectedJob.eligibility && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-[#1F2937]">Eligibility</h4>
                      <p className="text-sm text-[#6B7280] leading-relaxed bg-[#F5F6FA] p-4 rounded-lg border border-[#E5E7EB]">
                        {selectedJob.eligibility}
                      </p>
                    </div>
                  )}
                  {selectedJob.selection_process && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-[#1F2937]">Selection Process</h4>
                      <p className="text-sm text-[#6B7280] leading-relaxed bg-[#F5F6FA] p-4 rounded-lg border border-[#E5E7EB]">
                        {selectedJob.selection_process}
                      </p>
                    </div>
                  )}
                </div>

                {/* Info Note */}
                <div className="flex gap-3 items-start bg-white p-4 rounded-lg border border-[#E5E7EB]">
                  <Info className="w-5 h-5 text-[#9333ea] shrink-0" />
                  <p className="text-xs font-medium text-[#6B7280] leading-relaxed">
                    Your platform profile (skills, education, and projects) will be attached securely and automatically.
                  </p>
                </div>

                {/* Resume Selection */}
                <div className="space-y-2 pt-4 border-t border-[#E5E7EB]">
                  <Label className="text-sm font-semibold text-[#1F2937]">
                    Select Resume/CV <span className="text-[#9333ea]">*</span>
                  </Label>
                  {resumes.length > 0 ? (
                    <select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                      className="w-full h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#1F2937] shadow-none focus:ring-1 focus:ring-[#9333ea] outline-none cursor-pointer"
                      required
                    >
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} {r.is_default ? "(Default)" : ""}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-220 p-4 rounded-xl flex flex-col gap-2">
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        You have not uploaded any resumes yet.
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        Please upload at least one resume on your Profile page before applying.
                      </p>
                    </div>
                  )}
                </div>

                {/* Dynamic Fields */}
                {(selectedJob.custom_fields || []).length > 0 && (
                  <div className="space-y-5 pt-4 border-t border-[#E5E7EB]">
                    <h4 className="text-sm font-bold text-[#1F2937]">Additional Details</h4>
                    {selectedJob.custom_fields.map((cf) => (
                      <div key={cf.label} className="space-y-2">
                        <Label className="text-sm font-semibold text-[#1F2937]">
                          {cf.label} {cf.required && <span className="text-[#9333ea]">*</span>}
                        </Label>
                        <Input
                          type={cf.type === "url" ? "url" : cf.type === "number" ? "number" : "text"}
                          required={cf.required}
                          value={customAnswers[cf.label] || ""}
                          onChange={(e) => setCustomAnswers((p) => ({ ...p, [cf.label]: e.target.value }))}
                          placeholder={`Enter your ${cf.label.toLowerCase()}`}
                          className="h-11 rounded-lg border-[#E5E7EB] bg-white focus-visible:ring-1 focus-visible:ring-[#9333ea] shadow-none text-sm text-[#1F2937]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 rounded-lg text-sm font-medium text-[#1F2937] hover:text-[#1F2937] border-[#E5E7EB] bg-white hover:bg-[#F5F6FA] shadow-none px-6"
                    onClick={() => setSelectedJob(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={applying}
                    className="h-11 rounded-lg text-sm font-medium bg-[#9333ea] hover:bg-[#9147e0] text-white hover:text-white shadow-none px-6 border border-transparent flex items-center gap-2"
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
