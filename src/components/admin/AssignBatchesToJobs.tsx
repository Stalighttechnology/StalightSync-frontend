"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Briefcase, GraduationCap, Search, Loader2, Plus, Trash2,
  CheckCircle2, ChevronLeft, ChevronRight, X, Maximize2,
  Filter, Users,
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ChevronDown } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface BatchMin {
  id: number;
  name: string;
}

interface BatchAssignment {
  assignment_id: number;
  batch_id: number;
  batch_name: string;
  mode: 'batch_only' | 'filtered';
  branch: string;
  semester: string;
}

interface Job {
  id: number;
  title: string;
  company_name: string;
  status: string;
  applicant_count: number;
  allowed_batches: BatchMin[];
  batch_assignments: BatchAssignment[];
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AssignBatchesToJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalJobPages, setTotalJobPages] = useState(0);
  const [batches, setBatches] = useState<BatchMin[]>([]);
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [assigned, setAssigned] = useState<BatchAssignment[]>([]);

  // Assign form state
  const [assignBatchId, setAssignBatchId] = useState<number | null>(null);
  const [assignBranch, setAssignBranch] = useState("");
  const [assignSemester, setAssignSemester] = useState("");
  const [availableBranches, setAvailableBranches] = useState<string[]>([]);
  const [availableSemesters, setAvailableSemesters] = useState<string[]>([]);
  const [fetchingFilters, setFetchingFilters] = useState(false);
  const [isCampusBatch, setIsCampusBatch] = useState(false);

  // UI state
  const [showJobSelector, setShowJobSelector] = useState(false);
  const [jobPage, setJobPage] = useState(1);
  const [jobSearch, setJobSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);

  const jobsPerPage = 10;

  // ── Fetch jobs ──────────────────────────────────────────────────────────────

  const fetchJobs = (page: number, searchArg?: string) => {
    const activeSearch = searchArg !== undefined ? searchArg : jobSearch;
    setLoading(true);

    let url = `/admin/jobs/?page=${page}&page_size=${jobsPerPage}&minimal=true`;
    if (activeSearch) {
      url += `&search=${encodeURIComponent(activeSearch)}`;
    }

    API.get(url)
      .then((res) => {
        setJobs(res.data.jobs || []);
        setTotalJobs(res.data.total || 0);
        setTotalJobPages(res.data.total_pages || 1);
        // Do not overwrite batches with filtered ones if a search is active,
        // so that the dropdown still has the full list of batches.
        if (!activeSearch) {
          setBatches(res.data.batches || []);
        }
        setJobPage(page);
      })
      .catch(() => toast.error("Failed to load jobs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchJobs(1, jobSearch);
    }, 400);
    return () => clearTimeout(delay);
  }, [jobSearch]);

  // ── When job changes, load its assignments ──────────────────────────────────

  useEffect(() => {
    if (!selectedJob || selectedJob === "all") {
      setAssigned([]);
      return;
    }
    const job = jobs.find(j => j.id === parseInt(selectedJob));
    setAssigned(job?.batch_assignments || []);
    setAssignBatchId(null);
    setAssignBranch("");
    setAssignSemester("");
    setAvailableBranches([]);
    setAvailableSemesters([]);
    setIsCampusBatch(false);
  }, [selectedJob, jobs]);

  // ── When batch changes, fetch its filters ───────────────────────────────────

  useEffect(() => {
    if (!assignBatchId) {
      setAvailableBranches([]);
      setAvailableSemesters([]);
      setAssignBranch("");
      setAssignSemester("");
      setIsCampusBatch(false);
      return;
    }

    setFetchingFilters(true);
    setAssignBranch("");
    setAssignSemester("");

    API.get(`/batch/${assignBatchId}/filters/`)
      .then(res => {
        const branches = res.data.branches || [];
        const semesters = res.data.semesters || [];
        setAvailableBranches(branches);
        setAvailableSemesters(semesters);
        // Campus batch: org was created via Campus ecosystem (campus_org_id is set)
        setIsCampusBatch(!!res.data.is_campus_org);
      })
      .catch(() => toast.error("Failed to load batch filters"))
      .finally(() => setFetchingFilters(false));
  }, [assignBatchId]);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const getJobPageNumbers = () => {
    const pages: number[] = [];
    if (totalJobPages <= 5) {
      for (let i = 1; i <= totalJobPages; i++) pages.push(i);
    } else if (jobPage <= 3) {
      for (let i = 1; i <= 5; i++) pages.push(i);
    } else if (jobPage >= totalJobPages - 2) {
      for (let i = totalJobPages - 4; i <= totalJobPages; i++) pages.push(i);
    } else {
      for (let i = jobPage - 2; i <= jobPage + 2; i++) pages.push(i);
    }
    return pages;
  };

  // Already assigned batch+branch+semester combos for this job
  const assignedIds = new Set(
    assigned.map(a => `${a.batch_id}-${a.branch}-${a.semester}`)
  );

  // Available batches = all batches not fully assigned
  // (a batch can appear multiple times with diff branch/sem so
  //  we only hide it if it has a batch_only assignment already)
  const batchOnlyAssignedIds = new Set(
    assigned
      .filter(a => a.mode === 'batch_only')
      .map(a => a.batch_id)
  );
  const available = batches.filter(b => !batchOnlyAssignedIds.has(b.id));

  // Assign button enabled logic
  const canAssign =
    !!assignBatchId &&
    (!isCampusBatch || (!!assignBranch && !!assignSemester));

  const jobObj = selectedJob && selectedJob !== "all"
    ? jobs.find(j => j.id === parseInt(selectedJob))
    : null;

  // ── Assign ──────────────────────────────────────────────────────────────────

  const handleAssign = async () => {
    if (!selectedJob || selectedJob === "all" || !assignBatchId) return;
    setAssigning(true);
    try {
      const res = await API.post("/admin/assign-batches/", {
        jobId: parseInt(selectedJob),
        batchIds: [assignBatchId],
        branch: assignBranch || undefined,
        semester: assignSemester || undefined,
      });

      toast.success(res.data?.message || "Batch assigned!");

      // Update local state with returned assignments
      const updatedAssignments: BatchAssignment[] =
        res.data.batch_assignments || [];
      setAssigned(updatedAssignments);
      setJobs(prev => prev.map(j =>
        j.id === parseInt(selectedJob)
          ? { ...j, batch_assignments: updatedAssignments }
          : j
      ));

      // Reset form
      setAssignBatchId(null);
      setAssignBranch("");
      setAssignSemester("");
      setAvailableBranches([]);
      setAvailableSemesters([]);
      setIsCampusBatch(false);

    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Assignment failed");
    } finally {
      setAssigning(false);
    }
  };

  // ── Remove ──────────────────────────────────────────────────────────────────

  const handleRemove = async (a: BatchAssignment) => {
    if (!selectedJob || selectedJob === "all") return;

    const result = await Swal.fire({
      title: "Remove Batch Assignment?",
      text: "Students from this batch will no longer be able to view or apply for this job.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Remove Assignment"
    });

    if (!result.isConfirmed) return;

    setRemoving(a.assignment_id);
    try {
      await API.delete("/admin/assign-batches/", {
        assignment_id: a.assignment_id
      });

      const updated = assigned.filter(
        x => x.assignment_id !== a.assignment_id
      );
      setAssigned(updated);
      setJobs(prev => prev.map(j =>
        j.id === parseInt(selectedJob)
          ? { ...j, batch_assignments: updated }
          : j
      ));

      Swal.fire({
        title: "Assignment Removed",
        text: "The batch assignment has been removed successfully.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err: any) {
      if (err.response?.status === 400 && err.response?.data?.error) {
        Swal.fire({
          title: "Cannot Remove Assignment",
          text: err.response.data.error,
          icon: "error",
          confirmButtonText: "OK"
        });
      } else {
        toast.error("Remove failed");
      }
    } finally {
      setRemoving(null);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Assign Batches to Jobs
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Control which student batches can see and apply to each job
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Jobs",
            value: totalJobs,
            icon: Briefcase,
            bg: "bg-blue-100 dark:bg-blue-900",
            color: "text-blue-600",
          },
          {
            label: "Total Batches",
            value: batches.length,
            icon: GraduationCap,
            bg: "bg-purple-100 dark:bg-purple-900",
            color: "text-purple-600",
          },
          {
            label: "Assignments",
            value: assigned.length,
            icon: CheckCircle2,
            bg: "bg-green-100 dark:bg-green-900",
            color: "text-green-600",
          },
        ].map(({ label, value, icon: Icon, bg, color }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`p-3 ${bg} rounded-lg`}>
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {loading ? "–" : value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Left: Job + Batch selection ── */}
        <div className="xl:col-span-2 space-y-6">

          {/* Job selector */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Briefcase className="w-5 h-5 text-blue-600" /> Select Job
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <>
                <Button
                  onClick={() => setShowJobSelector(!showJobSelector)}
                  variant="outline"
                  className="w-full justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    {jobObj?.title || "Choose a job..."}
                  </span>
                  <Maximize2 className="w-4 h-4" />
                </Button>

                {showJobSelector && (
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800 space-y-3 mt-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={jobSearch}
                        onChange={(e) => setJobSearch(e.target.value)}
                        placeholder="Search jobs..."
                        className="pl-9 pr-9"
                      />
                      {loading && (
                        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-blue-500" />
                      )}
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2 pr-1 relative">
                      {loading && jobs.length === 0 ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                        </div>
                      ) : jobs.length === 0 ? (
                        <p className="text-center text-sm text-gray-500 py-4">No matching jobs found</p>
                      ) : jobs.map(j => {
                        const isSel = selectedJob === String(j.id);
                        return (
                          <label
                            key={j.id}
                            className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${isSel
                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                              }`}
                          >
                            <Checkbox
                              checked={isSel}
                              onCheckedChange={() => {
                                setSelectedJob(String(j.id));
                                setShowJobSelector(false);
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                                {j.title}
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {j.company_name}
                              </p>
                            </div>
                            {j.batch_assignments?.length > 0 && (
                              <Badge variant="secondary" className="text-xs flex-shrink-0">
                                {j.batch_assignments.length}
                              </Badge>
                            )}
                          </label>
                        );
                      })}
                    </div>

                    {/* Job pagination */}
                    {totalJobPages > 1 && (
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            Page <span className="font-semibold">{jobPage}</span> of{" "}
                            <span className="font-semibold">{totalJobPages}</span>
                          </p>
                          <div className="flex gap-1">
                            <Button
                              variant="outline" size="sm"
                              onClick={() => fetchJobs(Math.max(1, jobPage - 1))}
                              disabled={jobPage <= 1}
                              className="h-7 w-7 p-0"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </Button>
                            {getJobPageNumbers().map(n => (
                              <Button
                                key={n}
                                variant={n === jobPage ? "default" : "outline"}
                                size="sm"
                                onClick={() => fetchJobs(n)}
                                className="h-7 w-7 p-0 text-xs"
                              >
                                {n}
                              </Button>
                            ))}
                            <Button
                              variant="outline" size="sm"
                              onClick={() => fetchJobs(Math.min(totalJobPages, jobPage + 1))}
                              disabled={jobPage >= totalJobPages}
                              className="h-7 w-7 p-0"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 text-center">
                          {jobSearch ? `Showing ${totalJobs} matching jobs` : `${totalJobs} total jobs`}
                        </p>
                      </div>
                    )}

                    {totalJobPages <= 1 && (
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                        <p className="text-xs text-gray-500 text-center">
                          {jobSearch ? `Showing ${totalJobs} matching jobs` : `${totalJobs} total jobs`}
                        </p>
                      </div>
                    )}

                    <Button
                      variant="outline" size="sm"
                      onClick={() => setShowJobSelector(false)}
                      className="w-full"
                    >
                      <X className="w-4 h-4 mr-2" /> Close
                    </Button>
                  </div>
                )}

                {jobObj && (
                  <div className="mt-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3">
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      {jobObj.title}
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      {jobObj.company_name} · {jobObj.status}
                    </p>
                  </div>
                )}
              </>
            </CardContent>
          </Card>

          {/* Batch + Filter selector */}
          {selectedJob && selectedJob !== "all" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <GraduationCap className="w-5 h-5 text-purple-600" />
                  Add Batch Assignment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {available.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="font-medium text-sm">All batches assigned</p>
                  </div>
                ) : (
                  <>
                    {/* Batch select */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Select Batch <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={assignBatchId ? String(assignBatchId) : ""}
                          onChange={(e) => setAssignBatchId(Number(e.target.value))}
                          className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none pr-8 cursor-pointer"
                        >
                          <option value="" disabled>Select a batch...</option>
                          {available.map(b => (
                            <option key={b.id} value={String(b.id)}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50 pointer-events-none" />
                      </div>
                    </div>

                    {/* Campus batch indicator */}
                    {assignBatchId && !fetchingFilters && (
                      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${isCampusBatch
                          ? "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border border-orange-200"
                          : "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200"
                        }`}>
                        {isCampusBatch ? (
                          <>
                            <Filter className="w-3.5 h-3.5" />
                            Campus batch — branch and semester required
                          </>
                        ) : (
                          <>
                            <Users className="w-3.5 h-3.5" />
                            Sync-only batch — all students will see this job
                          </>
                        )}
                      </div>
                    )}

                    {/* Branch + Semester — only for campus batches */}
                    {isCampusBatch && (
                      <div className="flex gap-4">
                        <div className="space-y-2 flex-1">
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Branch <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <select
                              value={assignBranch}
                              onChange={(e) => setAssignBranch(e.target.value)}
                              disabled={fetchingFilters || availableBranches.length === 0}
                              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none pr-8 cursor-pointer"
                            >
                              <option value="" disabled>{fetchingFilters ? "Loading..." : "Select branch..."}</option>
                              {availableBranches.map(b => (
                                <option key={b} value={b}>{b}</option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50 pointer-events-none" />
                          </div>
                        </div>

                        <div className="space-y-2 flex-1">
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Semester <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <select
                              value={assignSemester}
                              onChange={(e) => setAssignSemester(e.target.value)}
                              disabled={fetchingFilters || availableSemesters.length === 0}
                              className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none pr-8 cursor-pointer"
                            >
                              <option value="" disabled>{fetchingFilters ? "Loading..." : "Select semester..."}</option>
                              {availableSemesters.map(s => (
                                <option key={String(s)} value={String(s)}>
                                  Semester {s}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50 pointer-events-none" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Assign button */}
                    {assignBatchId && (
                      <div className="flex items-center justify-end pt-3 border-t border-gray-200 dark:border-gray-700">
                        <Button
                          onClick={handleAssign}
                          disabled={assigning || !canAssign}
                          className="gap-2"
                        >
                          {assigning
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Plus className="w-4 h-4" />
                          }
                          Assign to Job
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Right: Assigned panel ── */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                Assigned Batches
                {assigned.length > 0 && (
                  <Badge className="ml-auto">{assigned.length}</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedJob || selectedJob === "all" ? (
                <div className="text-center py-10 text-gray-500">
                  <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Select a job to view assignments</p>
                </div>
              ) : assigned.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">No batches assigned</p>
                  <p className="text-xs mt-1 text-amber-600">
                    Job is invisible to students
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {assigned.map(a => (
                    <div
                      key={a.assignment_id}
                      className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg group"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-medium text-gray-900 dark:text-white flex items-center gap-2 text-sm">
                          <GraduationCap className="w-4 h-4 text-purple-500 flex-shrink-0" />
                          <span className="truncate">{a.batch_name}</span>
                        </span>
                        {a.mode === 'filtered' ? (
                          <span className="text-xs text-gray-500 ml-6">
                            {a.branch} · Sem {a.semester}
                          </span>
                        ) : (
                          <span className="text-xs text-green-600 ml-6">
                            All students
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost" size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 h-7 w-7 p-0 flex-shrink-0"
                        disabled={removing === a.assignment_id}
                        onClick={() => handleRemove(a)}
                      >
                        {removing === a.assignment_id
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <Trash2 className="w-3.5 h-3.5" />
                        }
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}