"use client";

import { useEffect, useState, useRef } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DashboardCard from "@/components/common/DashboardCard";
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
          { label: "Total Jobs", value: totalJobs, icon: Briefcase, subtext: "Listed opportunities" },
          { label: "Total Batches", value: batches.length, icon: GraduationCap, subtext: "Created batches" },
          { label: "Assignments", value: assigned.length, icon: CheckCircle2, subtext: "Active mappings" },
        ].map(({ label, value, icon: Icon, subtext }) => (
          <DashboardCard
            key={label}
            title={label}
            value={loading ? "–" : value}
            description={subtext}
            icon={<Icon className="w-4 h-4" />}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">

        {/* ── Left: Unified Job + Batch Assignment Form ── */}
        <div className="xl:col-span-2 flex flex-col">
          <Card className="overflow-visible border-border bg-card shadow-sm flex-1 flex flex-col">
            <CardHeader className="pb-4 border-b border-border bg-muted/20">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                Assign Batch to Job
              </CardTitle>
            </CardHeader>
            <CardContent className="relative pt-5 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                {/* 1. Select Job */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Select Job <span className="text-destructive">*</span>
                  </label>
                  <div ref={jobSelectorRef} className="relative">
                    <Button
                      onClick={() => setShowJobSelector(!showJobSelector)}
                      variant="outline"
                      className="w-full justify-between h-10 rounded-lg border-border bg-background text-sm font-medium hover:border-primary/50 transition-all shadow-xs"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Briefcase className="w-4 h-4 text-primary shrink-0" />
                        <span className="truncate">{jobObj?.title || "Choose a job..."}</span>
                      </span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                    </Button>

                    {showJobSelector && (
                      <div className="absolute z-50 left-0 right-0 top-full mt-2 border border-border rounded-xl p-4 bg-popover text-popover-foreground shadow-xl space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                        <div className="flex items-center justify-between pb-2 border-b border-border">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Select Job Listing</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setShowJobSelector(false)}
                            className="h-6 w-6 rounded-lg text-muted-foreground hover:text-foreground"
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                          <Input
                            value={jobSearch}
                            onChange={(e) => setJobSearch(e.target.value)}
                            placeholder="Search jobs by title or company..."
                            className="pl-9 pr-9 h-10 bg-background border-border rounded-lg focus-visible:ring-primary text-sm w-full"
                          />
                          {loading && (
                            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-primary" />
                          )}
                        </div>

                        <div className="max-h-64 overflow-y-auto space-y-2 pr-1 relative">
                          {loading && jobs.length === 0 ? (
                            <div className="flex justify-center py-8">
                              <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            </div>
                          ) : jobs.length === 0 ? (
                            <p className="text-center text-sm text-muted-foreground py-4">No matching jobs found</p>
                          ) : jobs.map(j => {
                            const isSel = selectedJob === String(j.id);
                            return (
                              <label
                                key={j.id}
                                className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer border transition-all ${
                                  isSel
                                    ? "border-primary bg-primary/5"
                                    : "border-border hover:border-primary/40 bg-card"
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
                                  <p className="font-semibold text-foreground text-sm truncate">
                                    {j.title}
                                  </p>
                                  <p className="text-xs text-muted-foreground font-medium">
                                    {j.company_name}
                                  </p>
                                </div>
                                {j.batch_assignments?.length > 0 && (
                                  <Badge variant="secondary" className="text-[10px] font-bold bg-primary/10 text-primary border-primary/20 rounded-md flex-shrink-0">
                                    {j.batch_assignments.length} assigned
                                  </Badge>
                                )}
                              </label>
                            );
                          })}
                        </div>

                        {totalJobPages > 1 && (
                          <div className="border-t border-border pt-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-xs text-muted-foreground">
                                Page <span className="font-bold text-foreground">{jobPage}</span> of{" "}
                                <span className="font-bold text-foreground">{totalJobPages}</span>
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
                                    className="h-7 w-7 p-0 text-xs font-bold rounded-lg"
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
                          className="w-full h-9 rounded-lg text-xs font-semibold"
                        >
                          <X className="w-3.5 h-3.5 mr-2" /> Close Selector
                        </Button>
                      </div>
                    )}
                  </div>

                  {jobObj && (
                    <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground leading-snug">
                          {jobObj.title}
                        </p>
                        <p className="text-xs text-muted-foreground font-medium mt-0.5">
                          {jobObj.company_name} · <span className="capitalize font-semibold">{jobObj.status}</span>
                        </p>
                      </div>
                      {jobObj.batch_assignments?.length > 0 && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 font-bold text-[10px] py-0.5 px-2 rounded-md">
                          {jobObj.batch_assignments.length} assigned
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Batch select */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Select Batch <span className="text-destructive">*</span>
                  </label>
                  <Select
                    value={assignBatchId ? String(assignBatchId) : "none"}
                    onValueChange={(val) => setAssignBatchId(val === "none" ? null : Number(val))}
                    disabled={!selectedJob || selectedJob === "all" || available.length === 0}
                  >
                    <SelectTrigger className="w-full bg-background border-border">
                      <SelectValue placeholder={!selectedJob || selectedJob === "all" ? "Select a job first..." : available.length === 0 ? "All batches assigned" : "Select a batch..."} />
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
                {selectedJob && selectedJob !== "all" && assignBatchId && !fetchingFilters && (
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border ${isCampusBatch
                    ? "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                    : "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                    }`}>
                    {isCampusBatch ? (
                      <>
                        <Filter className="w-3.5 h-3.5 shrink-0" />
                        Campus batch — branch and semester required
                      </>
                    ) : (
                      <>
                        <Users className="w-3.5 h-3.5 shrink-0" />
                        Sync-only batch — all students will see this job
                      </>
                    )}
                  </div>
                )}

                {/* 3. Branch + Semester */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Branch <span className="text-destructive">*</span>
                    </label>
                    <Select
                      value={assignBranch || "none"}
                      onValueChange={(val) => setAssignBranch(val === "none" ? "" : val)}
                      disabled={!selectedJob || selectedJob === "all" || !isCampusBatch || fetchingFilters || availableBranches.length === 0}
                    >
                      <SelectTrigger className="w-full bg-background border-border">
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

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Semester <span className="text-destructive">*</span>
                    </label>
                    <Select
                      value={assignSemester || "none"}
                      onValueChange={(val) => setAssignSemester(val === "none" ? "" : val)}
                      disabled={!selectedJob || selectedJob === "all" || !isCampusBatch || fetchingFilters || availableSemesters.length === 0}
                    >
                      <SelectTrigger className="w-full bg-background border-border">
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
              </div>

              {/* Assign button */}
              <div className="flex items-center justify-end pt-4 border-t border-border mt-4">
                <Button
                  onClick={handleAssign}
                  disabled={!selectedJob || selectedJob === "all" || assigning || !canAssign || isAlreadyAssigned}
                  className="w-full sm:w-auto gap-2"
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
            </CardContent>
          </Card>
        </div>

        {/* ── Right: Assigned panel ── */}
        <div className="flex flex-col">
          <Card className="border-border bg-card shadow-sm flex-1 flex flex-col">
            <CardHeader className="pb-4 border-b border-border bg-muted/20">
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                Assigned Batches
                {assigned.length > 0 && (
                  <Badge className="ml-auto">{assigned.length}</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5 flex-1 flex flex-col">
              {!selectedJob || selectedJob === "all" ? (
                <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20 text-center">
                  <Briefcase className="w-8 h-8 text-muted-foreground/60 mb-2" />
                  <p className="text-sm text-muted-foreground">Select a job to view assignments</p>
                </div>
              ) : assigned.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 rounded-lg border-2 border-dashed border-border bg-muted/20 text-center">
                  <GraduationCap className="w-8 h-8 text-muted-foreground/60 mb-2" />
                  <p className="text-sm font-medium text-foreground">No batches assigned</p>
                  <p className="text-xs mt-1 text-amber-600 dark:text-amber-400">
                    Job is invisible to students
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {assigned.map(a => (
                    <div
                      key={a.assignment_id}
                      className="flex items-center justify-between p-3 border border-border rounded-lg group hover:bg-accent/40 transition-colors"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-medium text-foreground flex items-center gap-2 text-sm">
                          <GraduationCap className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="truncate">{a.batch_name}</span>
                        </span>
                        {a.mode === 'filtered' ? (
                          <span className="text-xs text-muted-foreground ml-6">
                            {a.branch} · Sem {a.semester}
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 ml-6">
                            All students
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost" size="sm"
                        className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10 h-7 w-7 p-0 flex-shrink-0"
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