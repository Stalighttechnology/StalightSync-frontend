// src/pages/company/Candidates.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
          {/* Batch Information */}
          {candidate.batch_name && (
            <div className="bg-violet-50 p-4 rounded-xl border border-violet-100">
              <p className="text-xs font-semibold text-violet-600 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <GraduationCap className="w-3.5 h-3.5" /> Batch Information
              </p>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-violet-500 font-semibold">Year</p>
                  <p className="text-gray-800 font-medium mt-0.5">{candidate.batch_year}</p>
                </div>
                <div>
                  <p className="text-xs text-violet-500 font-semibold">Department</p>
                  <p className="text-gray-800 font-medium mt-0.5">{candidate.batch_department}</p>
                </div>
                <div>
                  <p className="text-xs text-violet-500 font-semibold">Section</p>
                  <p className="text-gray-800 font-medium mt-0.5">{candidate.batch_section}</p>
                </div>
              </div>
            </div>
          )}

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

                      {batchStatus && (
                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100">
                          <div className="text-center">
                            <p className="text-xs text-gray-500 font-semibold">Total</p>
                            <p className="text-sm font-bold text-gray-900 mt-0.5">{batchStatus.total_students}</p>
                          </div>
                          <div className="text-center bg-emerald-50 rounded-lg py-1">
                            <p className="text-xs text-emerald-600 font-semibold">Applied</p>
                            <p className="text-sm font-bold text-emerald-700 mt-0.5">{batchStatus.applied}</p>
                          </div>
                          <div className="text-center bg-red-50 rounded-lg py-1">
                            <p className="text-xs text-red-500 font-semibold">Not Applied</p>
                            <p className="text-sm font-bold text-red-600 mt-0.5">{batchStatus.not_applied}</p>
                          </div>
                        </div>
                      )}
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
  const [availableBatches, setAvailableBatches] = useState<Array<{batch_id: number; batch_name: string; batch_year: number}>>([]);
  const [availableJobs, setAvailableJobs] = useState<Array<{job_id: number; job_title: string}>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [selectedJobTitle, setSelectedJobTitle] = useState<string>("");

  const requiredSkills = company?.requiredSkills
    ? company.requiredSkills.split(",").map((skill) => skill.trim()).filter(Boolean)
    : [];

  useEffect(() => {
    API.get("/company/candidates/")
      .then((res: { data: ApiResponse }) => {
        console.log("Candidates API Response:", res.data);
        setCandidates(res.data?.candidates || []);
        setJobs(res.data?.jobs || []);
        setBatchSummary(res.data?.batch_summary || []);
        setCompany(res.data?.company || null);
        setStats(res.data?.stats || { total_candidates: 0, total_jobs: 0, total_batches: 0 });
        setJobBatchStudents(res.data?.job_batch_students || {});
        setAvailableBatches(res.data?.filters?.available_batches || []);
        setAvailableJobs(res.data?.filters?.available_jobs || []);
      })
      .catch((err) => {
        console.error("Failed to fetch candidates:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const uniqueBatches = availableBatches.length > 0
    ? availableBatches.map(b => b.batch_name).sort()
    : Array.from(
        new Map(
          candidates
            .filter((c) => c.batch_name)
            .map((c) => [c.batch_id, c.batch_name])
        ).values()
      ).sort();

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
    if (selectedBatch && c.batch_id?.toString() !== selectedBatch) return false;
    if (selectedJobTitle) {
      const applicableJobs = jobs.filter(
        (j) => c.batch_id && j.allowed_batch_ids.includes(c.batch_id)
      );
      const hasJobTitle = applicableJobs.some((j) => j.title === selectedJobTitle);
      if (!hasJobTitle) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 px-6 py-6">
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

      {/* Required Skills banner */}
      {requiredSkills.length > 0 && (
        <div className="bg-violet-50 border-2 border-violet-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] rounded-lg">
              <Target className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-violet-900 text-sm mb-2">
                Required Skills for {company?.jobRole || "assigned jobs"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {requiredSkills.map((s) => (
                  <span key={s} className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white text-xs px-2.5 py-1 rounded-md font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or skills…"
            className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {uniqueJobTitles.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                Filter by Job Title
              </label>
              <select
                value={selectedJobTitle}
                onChange={(e) => setSelectedJobTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white text-gray-800 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all h-10"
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

          {uniqueBatches.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
                Filter by Batch
              </label>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white text-gray-800 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all h-10"
              >
                <option value="">All Batches</option>
                {availableBatches.map((batch) => (
                  <option key={batch.batch_id} value={batch.batch_id}>{batch.batch_name}</option>
                ))}
                {availableBatches.length === 0 &&
                  uniqueBatches.map((batchName, idx) => (
                    <option
                      key={idx}
                      value={candidates.find((c) => c.batch_name === batchName)?.batch_id || ""}
                    >
                      {batchName}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Batch Application Summary */}
      {selectedJobTitle && jobBatchStudents && Object.keys(jobBatchStudents).length > 0 && (
        <div className="bg-violet-50 border-2 border-violet-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-violet-200 bg-white">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-violet-600" />
                Batch Application Summary
                <span className="text-sm font-normal text-violet-600">
                  (Job: {selectedJobTitle}
                  {selectedBatch && ` • Batch: ${candidates.find(c => c.batch_id?.toString() === selectedBatch)?.batch_name || selectedBatch}`})
                </span>
              </h3>
            </div>

            {selectedBatch && (
              <div className="mt-3 p-3 bg-violet-50 rounded-lg border border-violet-200">
                <p className="text-xs text-violet-700">
                  📌 Showing students from <strong>{candidates.find(c => c.batch_id?.toString() === selectedBatch)?.batch_name || selectedBatch}</strong> who applied or didn't apply to <strong>{selectedJobTitle}</strong>
                </p>
              </div>
            )}
          </div>

          <div className="p-5">
            <div className="space-y-6">
              {jobs
                .filter((job) => job.title === selectedJobTitle)
                .map((job) => {
                  const jobStudents = jobBatchStudents[job.id] || {};
                  const batchesToShow = Object.keys(jobStudents)
                    .map(Number)
                    .filter((batchId) => !selectedBatch || batchId.toString() === selectedBatch);

                  return (
                    <div key={job.id}>
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-violet-600" />
                        {job.title}
                      </h3>

                      {batchesToShow.length === 0 ? (
                        <p className="text-gray-500 text-sm">
                          {selectedBatch ? "No data for selected batch" : "No batch data available for this job"}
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
                                    <div className="space-y-2 ml-4">
                                      {batchData.applied.map((student) => (
                                        <div key={student.student_id} className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                          <p className="font-semibold text-gray-900 text-sm">{student.student_name}</p>
                                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                            <Mail className="w-3 h-3" />{student.student_email}
                                          </p>
                                          {student.student_skills && (
                                            <p className="text-xs text-gray-500 mt-1">Skills: {student.student_skills}</p>
                                          )}
                                          {student.cgpa && (
                                            <p className="text-xs text-gray-500">CGPA: {student.cgpa}</p>
                                          )}
                                          {student.status && (
                                            <span className="inline-block text-xs mt-2 bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                                              Status: {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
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
                                    <div className="space-y-2 ml-4">
                                      {batchData.not_applied.map((student) => (
                                        <div key={student.student_id} className="p-3 bg-red-50 rounded-xl border border-red-100">
                                          <p className="font-semibold text-gray-900 text-sm">{student.student_name}</p>
                                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                            <Mail className="w-3 h-3" />{student.student_email}
                                          </p>
                                          {student.student_skills && (
                                            <p className="text-xs text-gray-500 mt-1">Skills: {student.student_skills}</p>
                                          )}
                                          {student.cgpa && (
                                            <p className="text-xs text-gray-500">CGPA: {student.cgpa}</p>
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
            <div className="divide-y divide-gray-50">
              {filtered.map((c) => (
                <CandidateRow key={c.id} candidate={c} jobs={jobs} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
