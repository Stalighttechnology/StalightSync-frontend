// src/pages/company/Candidates.tsx
// UI matches BatchAdminDashboardTab style exactly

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

  // Get applications for jobs this batch can apply to
  const applicableJobs = jobs.filter(
    (j) => candidate.batch_id && j.allowed_batch_ids.includes(candidate.batch_id)
  );

  const applicationStatus = applicableJobs.map((job) => ({
    ...job,
    application_status: candidate.job_applications[job.id] || 'not_applied',
  }));

  return (
    <>
      {/* Row — same style as BatchAdminDashboardTab list items */}
      <div
        className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {initials}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-gray-900 dark:text-white">
              {candidate.student_name}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {candidate.student_email}
            </p>
            {candidate.batch_name && (
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1 mt-1">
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
          <Badge variant="secondary" className="text-xs hidden sm:inline-flex">
            {new Date(candidate.assigned_at).toLocaleDateString()}
          </Badge>
          <div className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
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
        <div className="border border-gray-200 dark:border-gray-700 border-t-0 rounded-b-lg bg-gray-50 dark:bg-gray-900/50 p-5 -mt-1 space-y-4">
          {/* Batch Information */}
          {candidate.batch_name && (
            <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <GraduationCap className="w-3.5 h-3.5" /> Batch Information
              </p>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold">Year</p>
                  <p className="text-blue-900 dark:text-blue-100 font-medium">{candidate.batch_year}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold">Department</p>
                  <p className="text-blue-900 dark:text-blue-100 font-medium">{candidate.batch_department}</p>
                </div>
                <div>
                  <p className="text-xs text-blue-600 dark:text-blue-300 font-semibold">Section</p>
                  <p className="text-blue-900 dark:text-blue-100 font-medium">{candidate.batch_section}</p>
                </div>
              </div>
            </div>
          )}

          {/* Job Applications Status */}
          {applicationStatus.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Briefcase className="w-3.5 h-3.5" /> Job Applications & Batch Status
              </p>
              <div className="space-y-3">
                {applicationStatus.map((job) => {
                  const batchStatus = job.batch_application_status[candidate.batch_id!];
                  return (
                    <div
                      key={job.id}
                      className="p-3 bg-gray-100 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate">
                            {job.title}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {job.location || 'Location not specified'}
                          </p>
                        </div>
                        <Badge
                          variant={
                            job.application_status === 'applied'
                              ? 'default'
                              : job.application_status === 'shortlisted'
                              ? 'secondary'
                              : job.application_status === 'selected'
                              ? 'outline'
                              : job.application_status === 'rejected'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="text-xs whitespace-nowrap"
                        >
                          {job.application_status === 'not_applied'
                            ? 'Not Applied'
                            : job.application_status.charAt(0).toUpperCase() +
                              job.application_status.slice(1)}
                        </Badge>
                      </div>

                      {/* Batch Status for this Job */}
                      {batchStatus && (
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-300 dark:border-gray-600">
                          <div className="text-center">
                            <p className="text-xs text-gray-600 dark:text-gray-400 font-semibold">
                              Total
                            </p>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                              {batchStatus.total_students}
                            </p>
                          </div>
                          <div className="text-center bg-green-50 dark:bg-green-900/20 rounded">
                            <p className="text-xs text-green-700 dark:text-green-300 font-semibold">
                              Applied
                            </p>
                            <p className="text-sm font-bold text-green-600 dark:text-green-400">
                              {batchStatus.applied}
                            </p>
                          </div>
                          <div className="text-center bg-red-50 dark:bg-red-900/20 rounded">
                            <p className="text-xs text-red-700 dark:text-red-300 font-semibold">
                              Not Applied
                            </p>
                            <p className="text-sm font-bold text-red-600 dark:text-red-400">
                              {batchStatus.not_applied}
                            </p>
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
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Professional Summary
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {candidate.student_summary}
              </p>
            </div>
          )}

          {candidate.student_education && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                <GraduationCap className="w-3.5 h-3.5" /> Education
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {candidate.student_education}
              </p>
            </div>
          )}

          {candidate.student_work_experience && (
            <>
              <div className="h-px bg-gray-200 dark:bg-gray-700" />
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                  <Briefcase className="w-3.5 h-3.5" /> Work Experience
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                  {candidate.student_work_experience}
                </p>
              </div>
            </>
          )}

          {candidate.student_projects && (
            <>
              <div className="h-px bg-gray-200 dark:bg-gray-700" />
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                  <Code2 className="w-3.5 h-3.5" /> Projects
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                  {candidate.student_projects}
                </p>
              </div>
            </>
          )}

          {candidate.student_certifications && (
            <>
              <div className="h-px bg-gray-200 dark:bg-gray-700" />
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                  <Award className="w-3.5 h-3.5" /> Certifications
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                  {candidate.student_certifications}
                </p>
              </div>
            </>
          )}

          {skills.length > 0 && (
            <>
              <div className="h-px bg-gray-200 dark:bg-gray-700" />
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <Code2 className="w-3.5 h-3.5" /> Skills & Technologies
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <Badge
                      key={s}
                      className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-700"
                    >
                      {s}
                    </Badge>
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

  // Get unique batch names from available batches or batch summary
  const uniqueBatches = availableBatches.length > 0 
    ? availableBatches.map(b => b.batch_name).sort()
    : Array.from(
        new Map(
          candidates
            .filter((c) => c.batch_name)
            .map((c) => [c.batch_id, c.batch_name])
        ).values()
      ).sort();

  // Get unique job titles
  const uniqueJobTitles = availableJobs.length > 0 
    ? availableJobs.map(j => j.job_title).sort()
    : Array.from(new Set(jobs.map((j) => j.title))).sort();

  // Filter candidates
  const filtered = candidates.filter((c) => {
    // Search filter
    const searchLower = search.toLowerCase();
    const matchesSearch =
      c.student_name.toLowerCase().includes(searchLower) ||
      c.student_email.toLowerCase().includes(searchLower) ||
      (c.student_skills || "").toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    // Batch filter
    if (selectedBatch && c.batch_id?.toString() !== selectedBatch) {
      return false;
    }

    // Job title filter - show only candidates whose applicable jobs have the selected title
    if (selectedJobTitle) {
      const applicableJobs = jobs.filter(
        (j) => c.batch_id && j.allowed_batch_ids.includes(c.batch_id)
      );
      const hasJobTitle = applicableJobs.some(
        (j) => j.title === selectedJobTitle
      );
      if (!hasJobTitle) return false;
    }

    return true;
  });

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 px-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Assigned Candidates
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {company
              ? `${company.jobRole} · ${company.companyName}`
              : "Loading company info…"}
          </p>
        </div>
        {candidates.length > 0 && (
          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-700 px-4 py-2 text-base">
            {candidates.length} candidate{candidates.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Candidates
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.total_candidates}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {company && (
          <>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                    <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total Jobs
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats.total_jobs}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Total Batches
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats.total_batches}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Required Skills banner */}
      {requiredSkills.length > 0 && (
        <Card className="border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Target className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Required Skills for {company?.jobRole || "assigned jobs"}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {requiredSkills.map((s) => (
                    <Badge
                      key={s}
                      className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or skills…"
            className="pl-9"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Job Title Filter */}
          {uniqueJobTitles.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Filter by Job Title
              </label>
              <select
                value={selectedJobTitle}
                onChange={(e) => setSelectedJobTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Job Titles</option>
                {availableJobs.length > 0 && availableJobs.map((job) => (
                  <option key={job.job_id} value={job.job_title}>
                    {job.job_title}
                  </option>
                ))}
                {availableJobs.length === 0 && uniqueJobTitles.map((jobTitle) => (
                  <option key={jobTitle} value={jobTitle}>
                    {jobTitle}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Batch Filter */}
          {uniqueBatches.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Filter by Batch
              </label>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Batches</option>
                {availableBatches.map((batch) => (
                  <option key={batch.batch_id} value={batch.batch_id}>
                    {batch.batch_name}
                  </option>
                ))}
                {availableBatches.length === 0 &&
                  uniqueBatches.map((batchName, idx) => (
                    <option
                      key={idx}
                      value={
                        candidates.find((c) => c.batch_name === batchName)
                          ?.batch_id || ""
                      }
                    >
                      {batchName}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Batch Application Summary - With Student Lists */}
      {selectedJobTitle && jobBatchStudents && Object.keys(jobBatchStudents).length > 0 && (
        <Card className="border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Batch Application Summary
                <span className="text-sm font-normal text-blue-600 dark:text-blue-400">
                  (Job: {selectedJobTitle}
                  {selectedBatch && ` • Batch: ${candidates.find(c => c.batch_id?.toString() === selectedBatch)?.batch_name || selectedBatch}`})
                </span>
              </CardTitle>
            </div>
            
            {/* Quick Filter Reminder */}
            {selectedBatch && (
              <div className="mt-3 p-2 bg-blue-100 dark:bg-blue-900/50 rounded border border-blue-300 dark:border-blue-700">
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  📌 Showing students from <strong>{candidates.find(c => c.batch_id?.toString() === selectedBatch)?.batch_name || selectedBatch}</strong> who applied or didn't apply to <strong>{selectedJobTitle}</strong>
                </p>
              </div>
            )}
          </CardHeader>
          <CardContent>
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
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        {job.title}
                      </h3>

                      {batchesToShow.length === 0 ? (
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                          {selectedBatch 
                            ? "No data for selected batch"
                            : "No batch data available for this job"}
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {batchesToShow.map((batchId) => {
                            const batchData = jobStudents[batchId];
                            const batchInfo = batchSummary.find(b => b.batch_id === batchId);

                            return (
                              <div
                                key={`${job.id}-${batchId}`}
                                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800"
                              >
                                {/* Batch Header */}
                                <div className="mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
                                  <p className="font-semibold text-gray-900 dark:text-white">
                                    {batchInfo?.batch_name || `Batch ${batchId}`}
                                  </p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                    {batchData.applied_count + batchData.not_applied_count} total students in batch
                                  </p>
                                </div>

                                {/* Applied Students Section */}
                                <div className="mb-4">
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="h-2 w-2 rounded-full bg-green-500" />
                                    <p className="font-medium text-green-700 dark:text-green-400">
                                      Applied ({batchData.applied.length})
                                    </p>
                                  </div>
                                  {batchData.applied.length > 0 ? (
                                    <div className="space-y-2 ml-4">
                                      {batchData.applied.map((student) => (
                                        <div
                                          key={student.student_id}
                                          className="p-2 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800"
                                        >
                                          <p className="font-medium text-gray-900 dark:text-white text-sm">
                                            {student.student_name}
                                          </p>
                                          <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                                            <Mail className="w-3 h-3" />
                                            {student.student_email}
                                          </p>
                                          {student.student_skills && (
                                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                              Skills: {student.student_skills}
                                            </p>
                                          )}
                                          {student.cgpa && (
                                            <p className="text-xs text-gray-600 dark:text-gray-400">
                                              CGPA: {student.cgpa}
                                            </p>
                                          )}
                                          {student.status && (
                                            <Badge
                                              variant="outline"
                                              className="text-xs mt-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700"
                                            >
                                              Status: {student.status.charAt(0).toUpperCase() + student.status.slice(1)}
                                            </Badge>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 ml-4">
                                      No students have applied yet
                                    </p>
                                  )}
                                </div>

                                {/* Not Applied Students Section */}
                                <div>
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="h-2 w-2 rounded-full bg-red-500" />
                                    <p className="font-medium text-red-700 dark:text-red-400">
                                      Not Applied ({batchData.not_applied.length})
                                    </p>
                                  </div>
                                  {batchData.not_applied.length > 0 ? (
                                    <div className="space-y-2 ml-4">
                                      {batchData.not_applied.map((student) => (
                                        <div
                                          key={student.student_id}
                                          className="p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-200 dark:border-red-800"
                                        >
                                          <p className="font-medium text-gray-900 dark:text-white text-sm">
                                            {student.student_name}
                                          </p>
                                          <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                                            <Mail className="w-3 h-3" />
                                            {student.student_email}
                                          </p>
                                          {student.student_skills && (
                                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                              Skills: {student.student_skills}
                                            </p>
                                          )}
                                          {student.cgpa && (
                                            <p className="text-xs text-gray-600 dark:text-gray-400">
                                              CGPA: {student.cgpa}
                                            </p>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-xs text-gray-500 dark:text-gray-400 ml-4">
                                      All students have applied
                                    </p>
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
          </CardContent>
        </Card>
      )}

    </div>
  );
}
