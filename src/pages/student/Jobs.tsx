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
  full_time: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border-blue-200",
  internship: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 border-purple-200",
  contract: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300 border-orange-200",
  part_time: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300 border-cyan-200",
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

  // Extract package number for display
  const formatPackage = (pkg: string): string => {
    const match = pkg.match(/(\d+(?:\.\d+)?)/);
    return match ? match[1] : pkg;
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 px-4">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Job Opportunities
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Browse and apply to open positions
            </p>
          </div>
          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border border-blue-200 px-4 py-2 text-base">
            {filtered.length} job{filtered.length !== 1 ? "s" : ""}
          </Badge>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Available Jobs</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{jobs.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-green-100 dark:bg-green-900 rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Applied</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {Object.values(applied).filter(Boolean).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Match Rate</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {jobs.length > 0 ? Math.round((Object.values(applied).filter(Boolean).length / jobs.length) * 100) : 0}%
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 dark:bg-amber-900 rounded-lg">
              <TrendingUp className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500">New This Week</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {jobs.filter((j) => {
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return new Date(j.created_at) > weekAgo;
                }).length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, company, or skills..."
            className="pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Types</option>
          {Object.entries(JOB_TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-gray-500">
            <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-semibold">No jobs found</p>
            <p className="text-sm mt-1">Try adjusting your search filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((job) => {
            const isApplied = applied[job.id];
            const skills = job.required_skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            const packageNum = formatPackage(job.package);

            return (
              <Card
                key={job.id}
                className="hover:shadow-lg transition-all border-2 border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700"
              >
                <CardContent className="p-5 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex-shrink-0 shadow-md">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-0.5">
                          {job.title}
                        </h3>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          {job.company_name}
                        </p>
                      </div>
                    </div>
                    <Badge
                      className={`border text-xs flex-shrink-0 ${
                        JOB_TYPE_COLORS[job.job_type] || ""
                      }`}
                    >
                      {JOB_TYPE_LABELS[job.job_type] || job.job_type}
                    </Badge>
                  </div>

                  {/* Key Details */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <MapPin className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Location</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {job.location}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                        <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Package (LPA)</p>
                        <p className="text-sm font-bold text-green-700 dark:text-green-400">
                          ₹{packageNum}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    {job.deadline && (
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-red-500" />
                        <span className="text-red-600 dark:text-red-400 font-medium">
                          Due {job.deadline}
                        </span>
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      {job.applicant_count || 0} applied
                    </span>
                  </div>

                  {/* Skills */}
                  {skills.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Required Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 5).map((s) => (
                          <Badge
                            key={s}
                            variant="secondary"
                            className="text-xs bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                          >
                            {s}
                          </Badge>
                        ))}
                        {skills.length > 5 && (
                          <Badge variant="secondary" className="text-xs">
                            +{skills.length - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Description Preview */}
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    {job.description}
                  </p>

                  {/* Apply Button */}
                  <Button
                    style={isApplied ? { backgroundColor: "#16a34a", color: "white", borderColor: "#16a34a" } : { backgroundColor: "#2563eb", color: "white" }}
                    className={`w-full gap-2 font-semibold transition-all ${
                      isApplied
                        ? "hover:!bg-green-700"
                        : "hover:!bg-blue-700 shadow-md hover:shadow-lg"
                    }`}
                    onClick={() => !isApplied && openApply(job)}
                    disabled={isApplied}
                  >
                    {isApplied ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Already Applied
                      </>
                    ) : (
                      <>
                        <ChevronRight className="w-4 h-4" /> Apply Now
                      </>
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
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                Apply — {selectedJob.title}
              </DialogTitle>
              <DialogDescription>
                {selectedJob.company_name} · {selectedJob.location}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleApply} className="space-y-5 mt-2">
              {/* Job Summary */}
              <div className="rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Package</span>
                  <span className="font-bold text-blue-700 dark:text-blue-300">
                    {selectedJob.package}
                  </span>
                </div>
                {selectedJob.deadline && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Deadline</span>
                    <span className="font-medium text-red-600 dark:text-red-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {selectedJob.deadline}
                    </span>
                  </div>
                )}
                {selectedJob.eligibility && (
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 mb-1 font-medium">
                      Eligibility
                    </p>
                    <p className="text-gray-800 dark:text-gray-200">
                      {selectedJob.eligibility}
                    </p>
                  </div>
                )}
                {selectedJob.selection_process && (
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 mb-1 font-medium">
                      Selection Process
                    </p>
                    <p className="text-gray-800 dark:text-gray-200">
                      {selectedJob.selection_process}
                    </p>
                  </div>
                )}
              </div>

              {/* Auto-submit Note */}
              <div className="rounded-lg border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20 p-3 text-sm text-blue-800 dark:text-blue-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p>
                  Your profile (skills, education, experience, projects) will be automatically
                  shared with the company.
                </p>
              </div>

              {/* Custom Fields */}
              {(selectedJob.custom_fields || []).length > 0 && (
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Additional Information
                  </p>
                  {selectedJob.custom_fields.map((cf) => (
                    <div key={cf.label} className="space-y-1.5">
                      <Label className="text-sm">
                        {cf.label}
                        {cf.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      <Input
                        type={
                          cf.type === "url" ? "url" : cf.type === "number" ? "number" : "text"
                        }
                        required={cf.required}
                        value={customAnswers[cf.label] || ""}
                        onChange={(e) =>
                          setCustomAnswers((p) => ({ ...p, [cf.label]: e.target.value }))
                        }
                        placeholder={cf.type === "url" ? "https://..." : cf.label}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setSelectedJob(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={applying}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white gap-2"
                >
                  {applying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  Submit Application
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}