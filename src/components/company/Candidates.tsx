// src/pages/company/Candidates.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { API } from "@/lib/api";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TableRowsSkeleton } from "@/components/common/PageSkeletons";
import { AdminPagination } from "@/components/common/AdminPagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Users, Search, GraduationCap,
  Code2, BookOpen, Award, Briefcase,
  ChevronDown, ChevronUp, Target, Eye, Building2, Calendar, FilterX, FileText
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";

interface Candidate {
  id: number;
  student: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  student_summary: string | null;
  student_education: string | null;
  student_work_experience: string | null;
  student_projects: string | null;
  student_certifications: string | null;
  assigned_at: string;
  batch_id: number | null;
  batch_name: string | null;
  batch_year: string | null;
  batch_department: string | null;
  batch_section: string | null;
  job_applications: { [key: number]: string };
  roll_number?: string;
  organization_name?: string;
}

interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  allowed_batch_ids: number[];
}

interface BatchSummary {
  batch_id: number;
  batch_name: string;
}

interface StudentInfo {
  student_id: number;
  student_name: string;
  status?: string;
}

interface BatchStudentData {
  applied: StudentInfo[];
  not_applied: StudentInfo[];
  applied_count: number;
  not_applied_count: number;
  total: number;
}

interface JobBatchStudents {
  [job_id: number]: {
    [batch_id: number]: BatchStudentData;
  };
}

interface CompanyInfo {
  companyName: string;
  jobRole: string;
}

interface Stats {
  total_candidates: number;
  total_jobs: number;
  total_batches: number;
}

interface ApiResponse {
  candidates: Candidate[];
  jobs: Job[];
  batch_summary: BatchSummary[];
  company: CompanyInfo;
  stats: Stats;
  job_batch_students: JobBatchStudents;
  filters: {
    available_jobs: Array<{ job_id: number; job_title: string }>;
  };
}

function StringFilterDropdown({ options, value, onChange, placeholder, alignRight }: { options: string[], value: string, onChange: (val: string) => void, placeholder: string, alignRight?: boolean }) {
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

  const filteredOpts = options.filter(opt => opt.toLowerCase().includes(search.toLowerCase()));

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
        className="h-10 w-full flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-300 transition-all text-left font-medium shadow-sm"
      >
        <span className="truncate mr-2">
          {value === "all" ? placeholder : value}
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
              className="w-full bg-gray-50 border border-gray-100 text-gray-800 outline-none text-sm pl-8 pr-3 py-2 rounded-lg focus:ring-2 focus:ring-violet-400 transition-all placeholder:text-gray-400"
              placeholder={`Search...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1.5 custom-scrollbar">
            <button
              onClick={() => { onChange("all"); setOpen(false); setSearch(""); }}
              className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 hover:text-primary transition-colors ${value === "all" ? "bg-primary/10 text-primary font-semibold" : "text-gray-800 font-medium"}`}
            >
              {placeholder}
            </button>
            {filteredOpts.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">No results found</div>
            ) : (
              filteredOpts.map((opt) => (
                <button
                  key={opt}
                  title={opt}
                  onClick={() => { onChange(opt); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 hover:text-primary transition-colors truncate block ${value === opt ? "bg-primary/10 text-primary font-semibold" : "text-gray-800 font-medium"}`}
                >
                  {opt}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ViewCandidateModal({ candidate, jobs, onClose }: { candidate: Candidate; jobs: Job[]; onClose: () => void }) {
  const applications = jobs.map((job) => ({
    ...job,
    application_status: candidate.job_applications[job.id] || 'not_applied',
  })).filter(job => job.application_status !== 'not_applied');

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl w-[95vw] max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-0 bg-white dark:bg-slate-900">
        <div className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
          <DialogHeader className="text-left space-y-0">
            <DialogTitle className="flex items-center gap-3.5 text-slate-900 dark:text-white">
              <div className="w-11 h-11 bg-primary/10 text-primary rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-base font-bold">
                  {candidate.student_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-lg tracking-tight leading-tight truncate">{candidate.student_name}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                  {candidate.roll_number && (
                    <span className="text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-semibold">{candidate.roll_number}</span>
                  )}
                  {candidate.organization_name && (
                    <>
                      {candidate.roll_number && <span className="text-slate-300 dark:text-slate-700">•</span>}
                      <span className="flex items-center gap-1 text-primary">
                        <Building2 className="w-3.5 h-3.5" />
                        {candidate.organization_name}
                      </span>
                    </>
                  )}
                  {candidate.batch_name && (
                    <>
                      <span className="text-slate-300 dark:text-slate-700">•</span>
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5" />
                        {candidate.batch_name}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="flex-1 px-6 py-5 space-y-5 overflow-y-auto">
          {/* Candidate Contact & Academic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Email</p>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-1 break-words">
                {candidate.student_email || 'N/A'}
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Organization</p>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-1 truncate">
                {candidate.organization_name || 'N/A'}
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Batch</p>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-1 truncate">
                {candidate.batch_name || 'N/A'}
              </p>
            </div>
          </div>

          {/* Applications */}
          <div className="space-y-2.5">
            <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-primary" /> Applications With Your Company
            </p>
            {applications.length > 0 ? (
              <div className="space-y-2">
                {applications.map(app => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">{app.title}</span>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${app.application_status === 'applied' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          app.application_status === 'shortlisted' ? 'bg-purple-50 text-primary border-purple-200' :
                            app.application_status === 'interview_scheduled' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              app.application_status === 'selected' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                app.application_status === 'rejected' ? 'bg-red-50 text-red-600 border-red-200' :
                                  app.application_status === 'offer_released' ? 'bg-cyan-50 text-cyan-700 border-cyan-200' :
                                    app.application_status === 'offer_accepted' ? 'bg-green-50 text-green-700 border-green-200' :
                                      app.application_status === 'offer_declined' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                        'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                    >
                      {app.application_status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 px-4 py-3 text-xs text-slate-400 dark:text-slate-500">
                No applications submitted to your company yet.
              </div>
            )}
          </div>

          {/* Professional Details */}
          {(() => {
            const detailSections = [
              { label: "Professional Summary", value: candidate.student_summary, icon: BookOpen },
              { label: "Education", value: candidate.student_education, icon: GraduationCap },
              { label: "Work Experience", value: candidate.student_work_experience, icon: Briefcase },
              { label: "Projects", value: candidate.student_projects, icon: Code2 },
              { label: "Certifications", value: candidate.student_certifications, icon: Award }
            ].filter(s => s.value);

            if (detailSections.length === 0) {
              return (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-center py-6 px-4 text-slate-400 dark:text-slate-500">
                  <p className="text-xs font-medium">This candidate hasn&apos;t added professional details yet.</p>
                </div>
              );
            }

            return detailSections.map(({ label, value, icon: Icon }) => (
              <div key={label} className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-primary" /> {label}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  {value}
                </p>
              </div>
            ));
          })()}

        </div>

        <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex justify-end flex-shrink-0">
          <Button onClick={onClose} className="rounded-xl text-xs font-bold px-5 h-9 shadow-sm">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CandidateRow({ candidate, onView }: { candidate: Candidate; onView: () => void }) {
  const initials = candidate.student_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const appliedCount = Object.values(candidate.job_applications || {}).filter(status => status !== 'not_applied').length;

  return (
    <div className="flex items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors gap-4">
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
          {initials}
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="font-bold text-foreground text-sm truncate">{candidate.student_name}</p>

          <div className="flex items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground flex-wrap">
            {candidate.organization_name && (
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                {candidate.organization_name}
              </span>
            )}
            {candidate.organization_name && <span className="text-border">•</span>}
            <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <FileText className="w-3.5 h-3.5" />
              {appliedCount} Application{appliedCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs gap-1.5 rounded-lg font-semibold px-3"
          onClick={onView}
        >
          <Eye className="w-3.5 h-3.5 text-primary" /> View
        </Button>
      </div>
    </div>
  );
}

export default function CompanyCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [batchSummary, setBatchSummary] = useState<BatchSummary[]>([]);
  const [jobBatchStudents, setJobBatchStudents] = useState<JobBatchStudents>({});
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [stats, setStats] = useState<Stats>({ total_candidates: 0, total_jobs: 0, total_batches: 0 });
  const [availableJobs, setAvailableJobs] = useState<Array<{ job_id: number; job_title: string }>>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>("all");
  const [orgFilter, setOrgFilter] = useState("all");
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [viewCandidate, setViewCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedJobTitle, orgFilter]);

  useEffect(() => {
    API.get("/company/candidates/")
      .then((res: { data: ApiResponse }) => {
        const data = res.data;
        setCandidates(data?.candidates || []);
        setJobs(data?.jobs || []);
        setBatchSummary(data?.batch_summary || []);
        setJobBatchStudents(data?.job_batch_students || {});
        setCompany(data?.company || null);
        setStats(data?.stats || { total_candidates: 0, total_jobs: 0, total_batches: 0 });
        setAvailableJobs(data?.filters?.available_jobs || []);
      })
      .catch((err) => {
        console.error("Failed to fetch candidates:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const uniqueJobTitles = availableJobs.length > 0
    ? availableJobs.map(j => j.job_title).sort()
    : Array.from(new Set(jobs.map((j) => j.title))).sort();

  const uniqueOrganizations = Array.from(
    new Set(candidates.map(c => c.organization_name).filter(Boolean))
  ) as string[];

  const STATUSES = ["applied", "shortlisted", "interview_scheduled", "selected", "rejected", "offer_released", "offer_accepted", "offer_declined", "not_applied"];

  const filtered = candidates.filter((c) => {
    const s = debouncedSearch.toLowerCase();
    const matchesSearch =
      c.student_name.toLowerCase().includes(s) ||
      c.student_email.toLowerCase().includes(s) ||
      (c.roll_number || "").toLowerCase().includes(s);
    if (!matchesSearch) return false;

    if (orgFilter !== "all" && c.organization_name !== orgFilter) {
      return false;
    }

    if (selectedJobTitle !== "all") {
      const applicableJobs = jobs.filter(
        (j) => c.batch_id && j.allowed_batch_ids.includes(c.batch_id)
      );
      const hasJobTitle = applicableJobs.some((j) => j.title === selectedJobTitle);
      if (!hasJobTitle) return false;
    }

    return true;
  });

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Assigned Candidates</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Manage candidates across your company job postings
          </p>
        </div>
        {candidates.length > 0 && (
          <Badge variant="outline" className="text-xs font-semibold px-3 py-1.5 rounded-full w-fit">
            {candidates.length} Candidate{candidates.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Unified Search & Filters */}
      <Card className="overflow-visible">
        <CardContent className="p-4">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            <div className="flex-1 min-w-0 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or USN..."
                className="pl-10 h-10 w-full rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:flex xl:flex-row xl:items-center gap-3 shrink-0">
              {uniqueJobTitles.length > 0 && (
                <div className="w-full xl:w-[200px]">
                  <StringFilterDropdown
                    options={uniqueJobTitles}
                    value={selectedJobTitle}
                    onChange={(val) => setSelectedJobTitle(val)}
                    placeholder="All Job Titles"
                  />
                </div>
              )}

              <div className="w-full xl:w-[200px]">
                <StringFilterDropdown
                  options={uniqueOrganizations}
                  value={orgFilter}
                  onChange={(val) => setOrgFilter(val)}
                  placeholder="All Organizations"
                  alignRight={true}
                />
              </div>
            </div>

            {(search || selectedJobTitle !== "all" || orgFilter !== "all") && (
              <Button
                size="sm"
                className="h-10 gap-1.5 rounded-xl px-4 font-semibold text-xs shrink-0 shadow-sm w-full xl:w-auto"
                onClick={() => { setSearch(""); setSelectedJobTitle("all"); setOrgFilter("all"); setCurrentPage(1); }}
              >
                <FilterX className="w-3.5 h-3.5" /> Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Batch Application Summary */}
      {selectedJobTitle !== "all" && jobBatchStudents && Object.keys(jobBatchStudents).length > 0 && (
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden transition-all duration-200">
          <button
            onClick={() => setSummaryOpen(!summaryOpen)}
            className="w-full p-5 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-primary" />
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 text-sm">
                  Batch Application Summary
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Job: <span className="font-semibold text-primary">{selectedJobTitle}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="bg-primary/10 text-violet-700 border border-violet-200 text-xs font-semibold px-2.5 py-1 rounded-md">
                Click to {summaryOpen ? 'Collapse' : 'Expand Details'}
              </span>
              {summaryOpen ? (
                <ChevronUp className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              )}
            </div>
          </button>

          {summaryOpen && (
            <div className="p-5 border-t border-gray-100 bg-gray-50/30">
              <div className="space-y-6">
                {jobs
                  .filter((job) => job.title === selectedJobTitle)
                  .map((job) => {
                    const jobStudents = jobBatchStudents[job.id] || {};
                    const batchesToShow = Object.keys(jobStudents).map(Number);

                    return (
                      <div key={job.id}>
                        {batchesToShow.length === 0 ? (
                          <p className="text-gray-500 text-sm">
                            No batch data available for this job
                          </p>
                        ) : (
                          <div className="space-y-4">
                            {batchesToShow.map((batchId) => {
                              const batchData = jobStudents[batchId];
                              const batchInfo = batchSummary.find(b => b.batch_id === batchId);

                              return (
                                <div key={`${job.id}-${batchId}`} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                                  <div className="mb-4 pb-3 border-b border-gray-100">
                                    <p className="font-semibold text-gray-900 text-sm">
                                      {batchInfo?.batch_name || `Batch ${batchId}`}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                      {batchData.applied_count + batchData.not_applied_count} total students in batch
                                    </p>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Applied Students */}
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                        <p className="font-semibold text-emerald-700 text-sm">
                                          Applied ({batchData.applied.length})
                                        </p>
                                      </div>
                                      {batchData.applied.length > 0 ? (
                                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                          {batchData.applied.map((student) => (
                                            <div key={student.student_id} className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                                              <p className="font-semibold text-gray-900 text-xs truncate mr-2">{student.student_name}</p>
                                              {student.status && (
                                                <span className="text-[10px] bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold shrink-0">
                                                  {student.status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                                </span>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <p className="text-xs text-gray-400">No students have applied yet</p>
                                      )}
                                    </div>

                                    {/* Not Applied Students */}
                                    <div>
                                      <div className="flex items-center gap-2 mb-3">
                                        <div className="h-2 w-2 rounded-full bg-gray-300" />
                                        <p className="font-semibold text-gray-600 text-sm">
                                          Not Applied ({batchData.not_applied.length})
                                        </p>
                                      </div>
                                      {batchData.not_applied.length > 0 ? (
                                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                                          {batchData.not_applied.map((student) => (
                                            <div key={student.student_id} className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                                              <p className="font-semibold text-gray-700 text-xs truncate mr-2">{student.student_name}</p>
                                              <span className="text-[10px] bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 rounded-md font-semibold shrink-0">
                                                Not Applied
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      ) : (
                                        <p className="text-xs text-gray-400">All students have applied</p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Candidates List */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border flex flex-row items-center justify-between py-4 space-y-0">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Candidate List
          </CardTitle>
          {filtered.length > 0 && (
            <Badge variant="outline" className="text-xs font-semibold rounded-full">
              {filtered.length} results
            </Badge>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <TableRowsSkeleton rows={6} />
          ) : filtered.length === 0 ? (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
                <Users className="w-10 h-10 mb-3 opacity-40" />
                <p className="text-sm font-semibold text-foreground">No candidates found</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((c) => (
                <CandidateRow key={c.id} candidate={c} onView={() => setViewCandidate(c)} />
              ))}
            </div>
          )}
        </CardContent>
        {filtered.length > 0 && (
          <CardFooter className="p-0">
            <AdminPagination
              pagination={{
                page: currentPage,
                pageSize: itemsPerPage,
                totalPages: Math.ceil(filtered.length / itemsPerPage) || 1,
                totalItems: filtered.length,
              }}
              onPageChange={(p) => setCurrentPage(p)}
            />
          </CardFooter>
        )}
      </Card>

      {viewCandidate && (
        <ViewCandidateModal
          candidate={viewCandidate}
          jobs={jobs}
          onClose={() => setViewCandidate(null)}
        />
      )}
    </div>
  );
}
