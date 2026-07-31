"use client";

import { useEffect, useState, useRef } from "react";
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

  const jobSelectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (jobSelectorRef.current && !jobSelectorRef.current.contains(event.target as Node)) {
        setShowJobSelector(false);
      }
    }
    if (showJobSelector) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showJobSelector]);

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

  const isAlreadyAssigned =
    !!assignBatchId &&
    isCampusBatch &&
    !!assignBranch &&
    !!assignSemester &&
    assignedIds.has(`${assignBatchId}-${assignBranch}-${assignSemester}`);

  // Assign button enabled logic
  const canAssign =
    !!assignBatchId &&
    (!isCampusBatch || (!!assignBranch && !!assignSemester)) &&
    !isAlreadyAssigned;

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
          { label: "Total Jobs", value: totalJobs, icon: Briefcase, theme: "blue" as const, subtext: "Listed opportunities" },
          { label: "Total Batches", value: batches.length, icon: GraduationCap, theme: "purple" as const, subtext: "Created batches" },
          { label: "Assignments", value: assigned.length, icon: CheckCircle2, theme: "emerald" as const, subtext: "Active mappings" },
        ].map(({ label, value, icon: Icon, theme, subtext }) => {
          const themeClasses = {
            blue: {
              bg: "bg-blue-50/40 dark:bg-blue-950/10",
              border: "border-blue-100 dark:border-blue-900/30",
              text: "text-blue-600 dark:text-blue-400",
              iconBg: "bg-blue-100/60 dark:bg-blue-900/30",
              iconColor: "text-blue-600 dark:text-blue-400"
            },
            emerald: {
              bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
              border: "border-emerald-100 dark:border-emerald-900/30",
              text: "text-emerald-600 dark:text-emerald-400",
              iconBg: "bg-emerald-100/60 dark:bg-emerald-900/30",
              iconColor: "text-emerald-600 dark:text-emerald-400"
            },
            purple: {
              bg: "bg-purple-50/40 dark:bg-purple-950/10",
              border: "border-purple-100 dark:border-purple-900/30",
              text: "text-purple-600 dark:text-purple-400",
              iconBg: "bg-purple-100/60 dark:bg-purple-900/30",
              iconColor: "text-purple-600 dark:text-purple-400"
            }
          };
          const cfg = themeClasses[theme] || themeClasses.blue;
          return (
            <div
              key={label}
              className={`relative rounded-2xl border ${cfg.bg} ${cfg.border}
                shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group backdrop-blur-md`}
            >
              <div className="p-5 pl-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      {label}
                    </p>
                    <div className={`text-3xl font-black ${cfg.text} tracking-tight leading-none`}>
                      {loading ? "–" : value}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-3.5 font-medium">
                      {subtext}
                    </p>
                  </div>

                  <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
                    <span className="flex items-center justify-center w-4 h-4" style={{ color: "currentColor" }}>
                      <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ── Left: Job + Batch selection ── */}
        <div className="xl:col-span-2 space-y-6">

          {/* Job selector */}
          <Card className="overflow-visible">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Briefcase className="w-5 h-5 text-blue-600" /> Select Job
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <>
                <div ref={jobSelectorRef} className="relative">
                  <Button
                    onClick={() => setShowJobSelector(!showJobSelector)}
                    variant="outline"
                    className="w-full justify-between h-10 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold hover:border-purple-400 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-purple-500" />
                      {jobObj?.title || "Choose a job..."}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </Button>

                  {showJobSelector && (
                    <div className="absolute z-50 left-0 right-0 top-full mt-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-white dark:bg-zinc-950 shadow-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-850">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#7C3AED]">Select Job Listing</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowJobSelector(false)}
                          className="h-6 w-6 rounded-lg text-slate-400 hover:text-slate-655 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        <Input
                          value={jobSearch}
                          onChange={(e) => setJobSearch(e.target.value)}
                          placeholder="Search jobs by title or company..."
                          className="pl-9 pr-9 h-10 bg-slate-50/50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-sm font-medium shadow-2xs w-full"
                        />
                        {loading && (
                          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-purple-650" />
                        )}
                      </div>

                      <div className="max-h-64 overflow-y-auto space-y-2 pr-1 relative">
                        {loading && jobs.length === 0 ? (
                          <div className="flex justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-purple-650" />
                          </div>
                        ) : jobs.length === 0 ? (
                          <p className="text-center text-sm text-slate-400 py-4">No matching jobs found</p>
                        ) : jobs.map(j => {
                          const isSel = selectedJob === String(j.id);
                          return (
                            <label
                              key={j.id}
                              className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer border transition-all ${
                                isSel
                                  ? "border-purple-500 bg-purple-50/40 dark:bg-purple-950/20"
                                  : "border-slate-200/60 dark:border-slate-800/80 hover:border-purple-400/40 bg-white dark:bg-slate-900"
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
                                <p className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">
                                  {j.title}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                  {j.company_name}
                                </p>
                              </div>
                              {j.batch_assignments?.length > 0 && (
                                <Badge variant="secondary" className="text-[10px] font-extrabold bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300 border border-purple-100/50 dark:border-purple-900/30 rounded-lg flex-shrink-0">
                                  {j.batch_assignments.length} assigned
                                </Badge>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {/* Job pagination */}
                      {totalJobPages > 1 && (
                        <div className="border-t border-slate-100 dark:border-slate-850 pt-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                              Page <span className="font-bold text-slate-800 dark:text-slate-200">{jobPage}</span> of{" "}
                              <span className="font-bold text-slate-800 dark:text-slate-200">{totalJobPages}</span>
                            </p>
                            <div className="flex gap-1.5">
                              <Button
                                variant="outline" size="sm"
                                onClick={() => fetchJobs(Math.max(1, jobPage - 1))}
                                disabled={jobPage <= 1}
                                className="h-7 w-7 p-0 rounded-lg"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </Button>
                              {getJobPageNumbers().map(n => (
                                <Button
                                  key={n}
                                  variant={n === jobPage ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => fetchJobs(n)}
                                  className={`h-7 w-7 p-0 text-xs font-bold rounded-lg ${n === jobPage ? "bg-purple-600 text-white hover:bg-purple-700" : ""}`}
                                >
                                  {n}
                                </Button>
                              ))}
                              <Button
                                variant="outline" size="sm"
                                onClick={() => fetchJobs(Math.min(totalJobPages, jobPage + 1))}
                                disabled={jobPage >= totalJobPages}
                                className="h-7 w-7 p-0 rounded-lg"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowJobSelector(false)}
                        className="w-full h-9 rounded-xl text-xs font-bold"
                      >
                        <X className="w-3.5 h-3.5 mr-2" /> Close Selector
                      </Button>
                    </div>
                  )}
                </div>

                {jobObj && (
                  <div className="mt-3 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 p-3 flex items-center justify-between gap-3 shadow-xs">
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                        {jobObj.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-0.5">
                        {jobObj.company_name} · <span className="capitalize text-[11px] font-extrabold">{jobObj.status}</span>
                      </p>
                    </div>
                    {jobObj.batch_assignments?.length > 0 && (
                      <Badge variant="secondary" className="bg-purple-100/60 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200/30 font-extrabold text-[10px] py-0.5 px-2 rounded-lg">
                        {jobObj.batch_assignments.length} assigned
                      </Badge>
                    )}
                  </div>
                )}
              </>
            </CardContent>
          </Card>

          {/* Batch + Filter selector */}
          {selectedJob && selectedJob !== "all" && (
            <Card className="overflow-visible">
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
                      <Select
                        value={assignBatchId ? String(assignBatchId) : "none"}
                        onValueChange={(val) => setAssignBatchId(val === "none" ? null : Number(val))}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a batch..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none" className="hidden">Select a batch...</SelectItem>
                          {available.map(b => (
                            <SelectItem key={String(b.id)} value={String(b.id)}>
                              {b.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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

                    {/* Branch + Semester */}
                    <div className="flex gap-4 mt-4">
                      <div className="space-y-2 flex-1">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Branch <span className="text-red-500">*</span>
                        </label>
                        <Select
                          value={assignBranch || "none"}
                          onValueChange={(val) => setAssignBranch(val === "none" ? "" : val)}
                          disabled={!isCampusBatch || fetchingFilters || availableBranches.length === 0}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={fetchingFilters ? "Loading..." : "Select branch..."} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none" className="hidden">Select branch...</SelectItem>
                            {availableBranches.map(b => (
                              <SelectItem key={String(b)} value={String(b)}>{b}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 flex-1">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Semester <span className="text-red-500">*</span>
                        </label>
                        <Select
                          value={assignSemester || "none"}
                          onValueChange={(val) => setAssignSemester(val === "none" ? "" : val)}
                          disabled={!isCampusBatch || fetchingFilters || availableSemesters.length === 0}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={fetchingFilters ? "Loading..." : "Select semester..."} />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none" className="hidden">Select semester...</SelectItem>
                            {availableSemesters.map(s => (
                              <SelectItem key={String(s)} value={String(s)}>
                                Semester {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Assign button */}
                    <div className="flex items-center justify-end pt-3 border-t border-gray-200 dark:border-gray-700 mt-4">
                      <Button
                        onClick={handleAssign}
                        disabled={assigning || !canAssign || isAlreadyAssigned}
                        className="gap-2"
                      >
                        {assigning ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isAlreadyAssigned ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        {isAlreadyAssigned ? "Already Assigned" : "Assign to Job"}
                      </Button>
                    </div>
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