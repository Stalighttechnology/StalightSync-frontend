// src/pages/company/Candidates.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Users, Search, GraduationCap,
  Code2, BookOpen, Award, Briefcase,
  ChevronDown, ChevronUp, Target, Eye, Building2, Calendar, FilterX, FileText, X
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose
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
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden rounded-xl border border-gray-200 shadow-2xl p-0 bg-white [&>button.absolute]:hidden">
        <div className="p-6 border-b border-gray-100 bg-white z-50 shrink-0 sticky top-0 pointer-events-auto flex items-start justify-between">
          <DialogHeader className="flex-1">
            <DialogTitle className="flex items-center gap-4 text-gray-900 pr-4">
              <div className="w-14 h-14 bg-gradient-to-br from-violet-400 to-purple-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-xl font-bold text-white">
                  {candidate.student_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                </span>
              </div>
              <div>
                <p className="font-extrabold text-2xl tracking-tight">{candidate.student_name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1 font-medium">
                  {candidate.roll_number && (
                    <span className="text-gray-700 bg-gray-200 px-2 py-0.5 rounded-md">{candidate.roll_number}</span>
                  )}
                  {candidate.organization_name && (
                    <>
                      {candidate.roll_number && <span className="text-gray-300">•</span>}
                      <span className="flex items-center gap-1 text-primary">
                        <Building2 className="w-3.5 h-3.5" />
                        {candidate.organization_name}
                      </span>
                    </>
                  )}
                  {candidate.batch_name && (
                    <>
                      <span className="text-gray-300">•</span>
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

          <DialogClose className="rounded-md p-2 bg-gray-50 opacity-70 transition-all hover:bg-gray-200 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-violet-500 shrink-0">
            <X className="h-5 w-5 text-gray-600" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </div>

        <div className="p-7 space-y-7 overflow-y-auto">
          {/* Applications */}
          {applications.length > 0 && (
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-violet-500" /> Applications With Your Company
              </p>
              <div className="space-y-3">
                {applications.map(app => (
                  <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-gray-50">
                    <span className="font-semibold text-gray-900 text-sm">{app.title}</span>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-md font-bold border ${app.application_status === 'applied' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          app.application_status === 'shortlisted' ? 'bg-primary/10 text-violet-700 border-violet-200' :
                            app.application_status === 'interview_scheduled' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              app.application_status === 'selected' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                app.application_status === 'rejected' ? 'bg-red-50 text-red-600 border-red-200' :
                                  app.application_status === 'offer_released' ? 'bg-cyan-50 text-cyan-700 border-cyan-200' :
                                    app.application_status === 'offer_accepted' ? 'bg-green-50 text-green-700 border-green-200' :
                                      app.application_status === 'offer_declined' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                        'bg-gray-100 text-gray-600 border-gray-200'
                        }`}
                    >
                      {app.application_status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="h-px bg-gray-100" />

          {/* Professional Details */}
          {[
            { label: "Professional Summary", value: candidate.student_summary, icon: BookOpen },
            { label: "Education", value: candidate.student_education, icon: GraduationCap },
            { label: "Work Experience", value: candidate.student_work_experience, icon: Briefcase },
            { label: "Projects", value: candidate.student_projects, icon: Code2 },
            { label: "Certifications", value: candidate.student_certifications, icon: Award }
          ].filter(s => s.value).map(({ label, value, icon: Icon }) => (
            <div key={label}>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Icon className="w-4 h-4 text-violet-500" /> {label}
              </p>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-4 rounded-lg border border-gray-100">
                {value}
              </p>
            </div>
          ))}

        </div>
      </DialogContent>
    </Dialog>
  );
}

function CandidateRow({ candidate, onView }: { candidate: Candidate; onView: () => void }) {
  const initials = candidate.student_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const appliedCount = Object.values(candidate.job_applications || {}).filter(status => status !== 'not_applied').length;

  return (
    <div className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors duration-150 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-4 flex-1">
        <div className="w-10 h-10 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <span className="text-sm font-semibold text-white">{initials}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-bold text-gray-900 text-sm">{candidate.student_name}</p>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-500 mt-1 flex-wrap">
            {candidate.organization_name && (
              <span className="flex items-center gap-1 font-medium">
                <Building2 className="w-3.5 h-3.5 text-violet-400" />
                {candidate.organization_name}
              </span>
            )}
            <span className="flex items-center gap-1 font-medium text-emerald-600">
              <FileText className="w-3.5 h-3.5 text-emerald-500" />
              {appliedCount} Application{appliedCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-gray-200 text-gray-600 hover:text-primary hover:bg-primary/10 hover:border-primary/30 font-semibold transition-all"
          onClick={onView}
        >
          <Eye className="w-4 h-4" /> View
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
      <div className="flex justify-between items-start sm:items-center flex-col sm:flex-row gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Assigned Candidates</h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage candidates across your company job postings
          </p>
        </div>
        {candidates.length > 0 && (
          <span className="bg-primary/10 text-violet-700 border border-violet-200 text-sm font-semibold px-4 py-2 rounded-lg shrink-0">
            {candidates.length} Candidate{candidates.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Unified Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-gray-200 shadow-sm p-4 sm:p-5 rounded-2xl items-end">
        <div className="lg:col-span-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or USN..."
              className="pl-10 h-10 w-full bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
            />
          </div>
        </div>

        {uniqueJobTitles.length > 0 && (
          <div className="w-full">
            <StringFilterDropdown
              options={uniqueJobTitles}
              value={selectedJobTitle}
              onChange={(val) => setSelectedJobTitle(val)}
              placeholder="All Job Titles"
            />
          </div>
        )}

        <div className="w-full flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <StringFilterDropdown
              options={uniqueOrganizations}
              value={orgFilter}
              onChange={(val) => setOrgFilter(val)}
              placeholder="All Organizations"
              alignRight={true}
            />
          </div>

          {(search || selectedJobTitle !== "all" || orgFilter !== "all") && (
            <Button
              variant="outline"
              title="Clear all filters"
              className="h-10 w-10 p-0 shrink-0 rounded-xl border border-gray-200 text-gray-500 hover:bg-primary/10 hover:text-violet-700 hover:border-primary/30 transition-all shadow-sm"
              onClick={() => { setSearch(""); setSelectedJobTitle("all"); setOrgFilter("all"); setCurrentPage(1); }}
            >
              <FilterX className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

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
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-500" />
            Candidate List
            {filtered.length > 0 && (
              <span className="ml-auto text-xs font-medium text-gray-500">{filtered.length} results</span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center h-36">
              <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
                <Users className="w-10 h-10 mb-3 opacity-40" />
                <p className="text-sm font-semibold text-foreground">No candidates found</p>
              </div>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-50">
                {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((c) => (
                  <CandidateRow key={c.id} candidate={c} onView={() => setViewCandidate(c)} />
                ))}
              </div>

              {/* Pagination controls */}
              {Math.ceil(filtered.length / itemsPerPage) > 1 && (
                <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 bg-gray-50/50">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <Button
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      variant="outline"
                      size="sm"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filtered.length / itemsPerPage)))}
                      disabled={currentPage === Math.ceil(filtered.length / itemsPerPage)}
                      variant="outline"
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
                        <span className="font-medium">
                          {Math.min(currentPage * itemsPerPage, filtered.length)}
                        </span>{" "}
                        of <span className="font-medium">{filtered.length}</span> results
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex items-center gap-2" aria-label="Pagination">
                        <Button
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                          variant="outline"
                          className="px-3 py-2"
                          size="sm"
                        >
                          First
                        </Button>
                        <Button
                          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          variant="outline"
                          className="px-3 py-2"
                          size="sm"
                        >
                          Previous
                        </Button>
                        <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 shadow-sm">
                          Page {currentPage} of {Math.ceil(filtered.length / itemsPerPage)}
                        </span>
                        <Button
                          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filtered.length / itemsPerPage)))}
                          disabled={currentPage === Math.ceil(filtered.length / itemsPerPage)}
                          variant="outline"
                          className="px-3 py-2"
                          size="sm"
                        >
                          Next
                        </Button>
                        <Button
                          onClick={() => setCurrentPage(Math.ceil(filtered.length / itemsPerPage))}
                          disabled={currentPage === Math.ceil(filtered.length / itemsPerPage)}
                          variant="outline"
                          className="px-3 py-2"
                          size="sm"
                        >
                          Last
                        </Button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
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
