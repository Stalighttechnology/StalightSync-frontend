// src/pages/company/Candidates.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Users, Search, GraduationCap, Mail,
  Code2, BookOpen, Award, Briefcase,
  ChevronDown, ChevronUp, Target
} from "lucide-react";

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
}

interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  allowed_batch_ids: number[];
  batch_application_status: { [batch_id: number]: { total_students: number; applied: number; not_applied: number } };
}

interface BatchSummary {
  batch_id: number;
  batch_name: string;
  batch_year: string;
  batch_department: string;
  batch_section: string;
  job_statuses: { [job_id: number]: { applied: number; not_applied: number } };
  total_students_in_batch?: number;
  total_students_applied?: number;
  total_not_applied?: number;
}

interface StudentInfo {
  student_id: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  cgpa: string | null;
  roll_number: string;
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
  requiredSkills: string;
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
    available_batches: Array<{batch_id: number; batch_name: string; batch_year: number}>;
    available_jobs: Array<{job_id: number; job_title: string}>;
  };
}

function CandidateRow({ candidate, jobs }: { candidate: Candidate; jobs: Job[] }) {
  const [expanded, setExpanded] = useState(false);

  const initials = candidate.student_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const skills =
    candidate.student_skills
      ?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) || [];

  const applicableJobs = jobs.filter(
    (j) => candidate.batch_id && j.allowed_batch_ids.includes(candidate.batch_id)
  );

  const applicationStatus = applicableJobs.map((job) => ({
    ...job,
    application_status: candidate.job_applications[job.id] || 'not_applied',
  }));

  return (
    <>
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50 transition-colors duration-150"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 flex-1">
          <div className="w-9 h-9 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
            <span className="text-sm font-semibold text-white">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900 text-sm">{candidate.student_name}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
              <Mail className="w-3 h-3" />
              {candidate.student_email}
            </p>
            {candidate.batch_name && (
              <p className="text-xs text-violet-600 font-semibold flex items-center gap-1 mt-1">
                <GraduationCap className="w-3 h-3" />
                {candidate.batch_name}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {skills.length > 0 && (
            <div className="hidden md:flex flex-wrap gap-1">
              {skills.slice(0, 3).map((s) => (
                <span key={s} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">
                  {s}
                </span>
              ))}
              {skills.length > 3 && (
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">
                  +{skills.length - 3}
                </span>
              )}
            </div>
          )}
          <span className="text-xs text-gray-400 hidden sm:inline-block">
            {new Date(candidate.assigned_at).toLocaleDateString()}
          </span>
          <div className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      {/* Expanded profile panel */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50 p-5 space-y-5">


          {/* Job Applications Status */}
          {applicationStatus.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Briefcase className="w-3.5 h-3.5 text-violet-400" /> Job Applications & Batch Status
              </p>
              <div className="space-y-3">
                {applicationStatus.map((job) => {
                  const batchStatus = job.batch_application_status[candidate.batch_id!];
                  return (
                    <div
                      key={job.id}
                      className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-sm truncate">{job.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{job.location || 'Location not specified'}</p>
                        </div>
                        <span
                          className={`text-xs px-2.5 py-1 rounded-md font-medium border ml-3 ${
                            job.application_status === 'applied'     ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            job.application_status === 'shortlisted' ? 'bg-violet-50 text-violet-700 border-violet-200' :
                            job.application_status === 'selected'    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            job.application_status === 'rejected'    ? 'bg-red-50 text-red-600 border-red-200' :
                            'bg-gray-100 text-gray-600 border-gray-200'
                          }`}
                        >
                          {job.application_status === 'not_applied'
                            ? 'Not Applied'
                            : job.application_status.charAt(0).toUpperCase() + job.application_status.slice(1)}
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Professional Details */}
          {candidate.student_summary && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <BookOpen className="w-3.5 h-3.5 text-violet-400" /> Professional Summary
              </p>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{candidate.student_summary}</p>
            </div>
          )}

          {candidate.student_education && (
            <div>
              <div className="h-px bg-gray-200 mb-4" />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <GraduationCap className="w-3.5 h-3.5 text-violet-400" /> Education
              </p>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{candidate.student_education}</p>
            </div>
          )}

          {candidate.student_work_experience && (
            <>
              <div className="h-px bg-gray-200" />
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Briefcase className="w-3.5 h-3.5 text-violet-400" /> Work Experience
                </p>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{candidate.student_work_experience}</p>
              </div>
            </>
          )}

          {candidate.student_projects && (
            <>
              <div className="h-px bg-gray-200" />
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Code2 className="w-3.5 h-3.5 text-violet-400" /> Projects
                </p>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{candidate.student_projects}</p>
              </div>
            </>
          )}

          {candidate.student_certifications && (
            <>
              <div className="h-px bg-gray-200" />
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Award className="w-3.5 h-3.5 text-violet-400" /> Certifications
                </p>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{candidate.student_certifications}</p>
              </div>
            </>
          )}

          {skills.length > 0 && (
            <>
              <div className="h-px bg-gray-200" />
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                  <Code2 className="w-3.5 h-3.5 text-violet-400" /> Skills & Technologies
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <span key={s} className="bg-violet-50 text-violet-700 border border-violet-200 text-xs px-2.5 py-1 rounded-md font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

export default function CompanyCandidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [batchSummary, setBatchSummary] = useState<BatchSummary[]>([]);
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [stats, setStats] = useState<Stats>({ total_candidates: 0, total_jobs: 0, total_batches: 0 });
  const [jobBatchStudents, setJobBatchStudents] = useState<JobBatchStudents>({});
  const [availableJobs, setAvailableJobs] = useState<Array<{job_id: number; job_title: string}>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedJobTitle]);

  const requiredSkills = company?.requiredSkills
    ? company.requiredSkills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];

  useEffect(() => {
    API.get("/company/candidates/")
      .then((res: { data: ApiResponse }) => {
        const data = res.data;
        setCandidates(data?.candidates || []);
        setJobs(data?.jobs || []);
        setBatchSummary(data?.batch_summary || []);
        setCompany(data?.company || null);
        setStats(data?.stats || { total_candidates: 0, total_jobs: 0, total_batches: 0 });
        setJobBatchStudents(data?.job_batch_students || {});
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

  const filtered = candidates.filter((c) => {
    const searchLower = search.toLowerCase();
    const matchesSearch =
      c.student_name.toLowerCase().includes(searchLower) ||
      c.student_email.toLowerCase().includes(searchLower) ||
      (c.student_skills || "").toLowerCase().includes(searchLower);
    if (!matchesSearch) return false;

    const applicableJobs = jobs.filter(
      (j) => c.batch_id && j.allowed_batch_ids.includes(c.batch_id)
    );

    if (selectedJobTitle) {
      const hasJobTitle = applicableJobs.some((j) => j.title === selectedJobTitle);
      if (!hasJobTitle) return false;
    }

    return true;
  });

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Assigned Candidates</h2>
          <p className="text-gray-500 text-sm mt-0.5">
            {company ? `${company.jobRole} · ${company.companyName}` : "Loading company info…"}
          </p>
        </div>
        {candidates.length > 0 && (
          <span className="bg-violet-50 text-violet-700 border border-violet-200 text-sm font-semibold px-4 py-2 rounded-lg">
            {candidates.length} candidate{candidates.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-violet-100 rounded-xl">
              <Users className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Candidates</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_candidates}</p>
            </div>
          </div>
        </div>

        {company && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-100 rounded-xl">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_jobs}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <Target className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Batches</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_batches}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Unified Search & Filters */}
      <div className="flex gap-4 items-end bg-white border border-gray-200 shadow-sm p-4 rounded-2xl flex-wrap">
        <div className="relative flex-1 min-w-[280px]">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Search candidates
          </label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or skills…"
              className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
            />
          </div>
        </div>

        {uniqueJobTitles.length > 0 && (
          <div className="min-w-[200px] flex-shrink-0">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Filter by Job Title
            </label>
            <select
              value={selectedJobTitle}
              onChange={(e) => setSelectedJobTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white text-gray-800 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all h-10 cursor-pointer"
            >
              <option value="">All Job Titles</option>
              {availableJobs.length > 0 && availableJobs.map((job) => (
                <option key={job.job_id} value={job.job_title}>{job.job_title}</option>
              ))}
              {availableJobs.length === 0 && uniqueJobTitles.map((jobTitle) => (
                <option key={jobTitle} value={jobTitle}>{jobTitle}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Batch Application Summary */}
      {selectedJobTitle && jobBatchStudents && Object.keys(jobBatchStudents).length > 0 && (
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden transition-all duration-200">
          <button
            onClick={() => setSummaryOpen(!summaryOpen)}
            className="w-full p-5 flex items-center justify-between hover:bg-gray-50/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-violet-600" />
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 text-sm">
                  Batch Application Summary
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Job: <span className="font-semibold text-violet-600">{selectedJobTitle}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="bg-violet-50 text-violet-700 border border-violet-200 text-xs font-semibold px-2.5 py-1 rounded-md">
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
                        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-violet-600" />
                          {job.title}
                        </h3>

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

                                  {/* Applied Students */}
                                  <div className="mb-4">
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                      <p className="font-semibold text-emerald-700 text-sm">
                                        Applied ({batchData.applied.length})
                                      </p>
                                    </div>
                                    {batchData.applied.length > 0 ? (
                                      <div className="space-y-2 ml-4 max-h-48 overflow-y-auto pr-1">
                                        {batchData.applied.map((student) => (
                                          <div key={student.student_id} className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                                            <div>
                                              <p className="font-semibold text-gray-900 text-xs">{student.student_name}</p>
                                              <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                                                <Mail className="w-2.5 h-2.5" />{student.student_email}
                                              </p>
                                              {student.student_skills && (
                                                <p className="text-[10px] text-gray-500 mt-1">Skills: {student.student_skills}</p>
                                              )}
                                              {student.cgpa && (
                                                <p className="text-[10px] text-gray-500">CGPA: {student.cgpa}</p>
                                              )}
                                            </div>
                                            {student.status && (
                                              <span className="text-[10px] bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold shrink-0 ml-3">
                                                {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                                              </span>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-gray-400 ml-4">No students have applied yet</p>
                                    )}
                                  </div>

                                  {/* Not Applied Students */}
                                  <div>
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="h-2 w-2 rounded-full bg-red-500" />
                                      <p className="font-semibold text-red-600 text-sm">
                                        Not Applied ({batchData.not_applied.length})
                                      </p>
                                    </div>
                                    {batchData.not_applied.length > 0 ? (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-4 max-h-60 overflow-y-auto pr-1">
                                        {batchData.not_applied.map((student) => (
                                          <div key={student.student_id} className="p-2.5 bg-red-50 rounded-xl border border-red-100">
                                            <p className="font-semibold text-gray-900 text-xs truncate">{student.student_name}</p>
                                            <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                                              <Mail className="w-2.5 h-2.5 shrink-0" />
                                              <span className="truncate">{student.student_email}</span>
                                            </p>
                                            {student.student_skills && (
                                              <p className="text-[10px] text-gray-500 mt-1 truncate">Skills: {student.student_skills}</p>
                                            )}
                                            {student.cgpa && (
                                              <p className="text-[10px] text-gray-500">CGPA: {student.cgpa}</p>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-xs text-gray-400 ml-4">All students have applied</p>
                                    )}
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
            <div className="text-center py-16 text-gray-400">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-gray-500">No candidates found</p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-50">
                {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((c) => (
                  <CandidateRow key={c.id} candidate={c} jobs={jobs} />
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
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <Button
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                          variant="outline"
                          className="rounded-l-md px-2 py-2"
                          size="sm"
                        >
                          First
                        </Button>
                        <Button
                          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          variant="outline"
                          className="px-2 py-2"
                          size="sm"
                        >
                          Previous
                        </Button>
                        <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                          Page {currentPage} of {Math.ceil(filtered.length / itemsPerPage)}
                        </span>
                        <Button
                          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filtered.length / itemsPerPage)))}
                          disabled={currentPage === Math.ceil(filtered.length / itemsPerPage)}
                          variant="outline"
                          className="px-2 py-2"
                          size="sm"
                        >
                          Next
                        </Button>
                        <Button
                          onClick={() => setCurrentPage(Math.ceil(filtered.length / itemsPerPage))}
                          disabled={currentPage === Math.ceil(filtered.length / itemsPerPage)}
                          variant="outline"
                          className="rounded-r-md px-2 py-2"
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
    </div>
  );
}
