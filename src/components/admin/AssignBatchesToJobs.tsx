// src/pages/admin/AssignBatchesToJobs.tsx
// A standalone page for batch-to-job assignment if you want it as a separate route.
// The dialog is also embedded in AdminJobsDashboard.
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Briefcase, GraduationCap, Search, Loader2, Plus, Trash2,
  CheckCircle2, Building2, Users, ChevronLeft, ChevronRight, X, Maximize2,
} from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BatchMin { id: number; name: string; }
interface Job {
  id: number; title: string; company_name: string; status: string;
  applicant_count: number; allowed_batches: BatchMin[];
}

export default function AssignBatchesToJobs() {
  const [jobs, setJobs]             = useState<Job[]>([]);
  const [totalJobs, setTotalJobs]   = useState(0);
  const [totalJobPages, setTotalJobPages] = useState(0);
  const [batches, setBatches]       = useState<BatchMin[]>([]);
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [selectedBatchIds, setSelectedBatchIds] = useState<number[]>([]);
  const [assigned, setAssigned]     = useState<BatchMin[]>([]);
  const [search, setSearch]         = useState("");
  const [batchPage, setBatchPage]   = useState(1);
  const [loading, setLoading]       = useState(true);
  const [assigning, setAssigning]   = useState(false);
  const [removing, setRemoving]     = useState<number | null>(null);

  // Assignment filters
  const [assignBatchId, setAssignBatchId] = useState<number | null>(null);
  const [assignBranch, setAssignBranch] = useState("");
  const [assignSemester, setAssignSemester] = useState("");

  const [availableBranches, setAvailableBranches] = useState<string[]>([]);
  const [availableSemesters, setAvailableSemesters] = useState<string[]>([]);
  const [fetchingFilters, setFetchingFilters] = useState(false);

  // Job pagination states
  const [showJobSelector, setShowJobSelector] = useState(false);
  const [jobPage, setJobPage] = useState(1);
  const [jobSearch, setJobSearch] = useState("");

  const batchesPerPage = 10;
  const jobsPerPage = 10;

  useEffect(() => {
    fetchJobs(1);
  }, []);

  const fetchJobs = (page: number) => {
    API.get(`/admin/jobs/?page=${page}&page_size=${jobsPerPage}`)
      .then((jRes) => {
        setJobs(jRes.data.jobs || []);
        setTotalJobs(jRes.data.total || 0);
        setTotalJobPages(jRes.data.total_pages || 1);
        setBatches(jRes.data.batches || []);
        setJobPage(page);
        setSelectedJob("all");
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!selectedJob || selectedJob === "all") { 
      setAssigned([]); 
      return; 
    }
    const job = jobs.find(j => j.id === parseInt(selectedJob));
    setAssigned(job?.allowed_batches || []);
    setSelectedBatchIds([]);
    setAssignBatchId(null);
    setBatchPage(1);
  }, [selectedJob, jobs]);

  // Fetch branches and semesters when batch is selected
  useEffect(() => {
    if (!assignBatchId) {
      setAvailableBranches([]);
      setAvailableSemesters([]);
      setAssignBranch("");
      setAssignSemester("");
      return;
    }
    
    setFetchingFilters(true);
    setAssignBranch("");
    setAssignSemester("");
    
    API.get(`/admin/batch/${assignBatchId}/filters/`)
      .then(res => {
        setAvailableBranches(res.data.branches || []);
        setAvailableSemesters(res.data.semesters || []);
      })
      .catch(() => toast.error("Failed to load batch filters"))
      .finally(() => setFetchingFilters(false));
  }, [assignBatchId]);

  // Smart pagination indexing for jobs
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

  // Smart pagination indexing for batches
  const getBatchPageNumbers = () => {
    const pages: number[] = [];
    if (totalBatchPages <= 5) {
      for (let i = 1; i <= totalBatchPages; i++) pages.push(i);
    } else if (batchPage <= 3) {
      for (let i = 1; i <= 5; i++) pages.push(i);
    } else if (batchPage >= totalBatchPages - 2) {
      for (let i = totalBatchPages - 4; i <= totalBatchPages; i++) pages.push(i);
    } else {
      for (let i = batchPage - 2; i <= batchPage + 2; i++) pages.push(i);
    }
    return pages;
  };

  const assignedIds   = selectedJob === "all" ? new Set() : new Set(assigned.map(b => b.id));
  const available     = batches.filter(b => !assignedIds.has(b.id));
  const filteredAvail = available.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination for filtered available batches
  const totalBatchPages = Math.ceil(filteredAvail.length / batchesPerPage);
  const startIdx = (batchPage - 1) * batchesPerPage;
  const endIdx = startIdx + batchesPerPage;
  const paginatedBatches = filteredAvail.slice(startIdx, endIdx);

  const toggle = (id: number) =>
    setSelectedBatchIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleAssign = async () => {
    if (!selectedJob || selectedJob === "all" || !assignBatchId || !assignBranch || !assignSemester) return;
    setAssigning(true);
    try {
      const res = await API.post("/admin/assign-batches/", {
        jobId: parseInt(selectedJob), 
        batchIds: [assignBatchId],
        branch: assignBranch.trim() || undefined,
        semester: assignSemester.trim() || undefined,
      });
      toast.success(res.data?.message || "Batch assigned!");
      const newBatches = batches.filter(b => b.id === assignBatchId);
      const updated    = [...assigned, ...newBatches.filter(b => !assignedIds.has(b.id))];
      setAssigned(updated);
      setJobs(prev => prev.map(j => j.id === parseInt(selectedJob) ? { ...j, allowed_batches: updated } : j));
      setAssignBatchId(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Assignment failed");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (batch: BatchMin) => {
    if (!selectedJob || selectedJob === "all") return;
    setRemoving(batch.id);
    try {
      await API.delete("/admin/assign-batches/", {
        data: { jobId: parseInt(selectedJob), batchId: batch.id }
      });
      const updated = assigned.filter(b => b.id !== batch.id);
      setAssigned(updated);
      setJobs(prev => prev.map(j => j.id === parseInt(selectedJob) ? { ...j, allowed_batches: updated } : j));
      toast.success(`"${batch.name}" removed`);
    } catch {
      toast.error("Remove failed");
    } finally {
      setRemoving(null);
    }
  };

  const jobObj = selectedJob && selectedJob !== "all" ? jobs.find(j => j.id === parseInt(selectedJob)) : null;

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Assign Batches to Jobs</h2>
        <p className="text-gray-600 dark:text-gray-300">Control which student batches can see and apply to each job</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Jobs",    value: totalJobs,    icon: Briefcase,     bg: "bg-blue-100 dark:bg-blue-900",   color: "text-blue-600"   },
          { label: "Total Batches", value: batches.length, icon: GraduationCap, bg: "bg-purple-100 dark:bg-purple-900",color:"text-purple-600" },
          { label: "Assigned Batches", value: assigned.length, icon: CheckCircle2, bg: "bg-green-100 dark:bg-green-900",  color: "text-green-600"  },
        ].map(({ label, value, icon: Icon, bg, color }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`p-3 ${bg} rounded-lg`}><Icon className={`w-6 h-6 ${color}`} /></div>
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{loading ? "–" : value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Job + Batch selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job selector */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Briefcase className="w-5 h-5 text-blue-600" /> Select Job
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-blue-500" /></div>
              ) : (
                <>
                  {/* Job Selector Button */}
                  <Button
                    onClick={() => setShowJobSelector(!showJobSelector)}
                    variant="outline"
                    className="w-full justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      {selectedJob === "all" ? "All Jobs" : (jobObj?.title || "Choose a job...")}
                    </span>
                    <Maximize2 className="w-4 h-4" />
                  </Button>

                  {/* Job Selector Modal */}
                  {showJobSelector && (
                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800 space-y-3 mt-3">
                      {/* Search */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          value={jobSearch}
                          onChange={(e) => setJobSearch(e.target.value)}
                          placeholder="Search jobs by title or company..."
                          className="pl-9"
                        />
                      </div>

                      {/* All Jobs Option */}
                      <label className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${
                        selectedJob === "all" ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}>
                        <Checkbox checked={selectedJob === "all"} onCheckedChange={() => { setSelectedJob("all"); setShowJobSelector(false); }} />
                        <span className="font-medium text-gray-900 dark:text-white text-sm">All Jobs</span>
                      </label>

                      {/* Jobs List */}
                      <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                        {jobs.map(j => {
                          const isSel = selectedJob === String(j.id);
                          return (
                            <label key={j.id} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border-2 transition-all ${
                              isSel ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                            }`}>
                              <Checkbox checked={isSel} onCheckedChange={() => { setSelectedJob(String(j.id)); setShowJobSelector(false); }} />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{j.title}</p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">{j.company_name}</p>
                              </div>
                              {j.allowed_batches?.length > 0 && (
                                <Badge variant="secondary" className="text-xs flex-shrink-0">{j.allowed_batches.length}</Badge>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {/* Pagination */}
                      {totalJobPages > 1 && (
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              Page <span className="font-semibold">{jobPage}</span> of <span className="font-semibold">{totalJobPages}</span>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => fetchJobs(Math.max(1, jobPage - 1))}
                                disabled={jobPage <= 1}
                                className="h-7 w-7 p-0"
                              >
                                <ChevronLeft className="w-3 h-3" />
                              </Button>

                              {/* Indexed Page Numbers */}
                              {getJobPageNumbers().map(pageNum => (
                                <Button
                                  key={pageNum}
                                  variant={pageNum === jobPage ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => fetchJobs(pageNum)}
                                  className="h-7 w-7 p-0 text-xs"
                                >
                                  {pageNum}
                                </Button>
                              ))}

                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => fetchJobs(Math.min(totalJobPages, jobPage + 1))}
                                disabled={jobPage >= totalJobPages}
                                className="h-7 w-7 p-0"
                              >
                                <ChevronRight className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 text-center">{totalJobs} total jobs</p>
                        </div>
                      )}

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowJobSelector(false)}
                        className="w-full"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Close
                      </Button>
                    </div>
                  )}
                </>
              )}
              {jobObj && (
                <div className="mt-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3">
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-200">{jobObj.title}</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">{jobObj.company_name} · {jobObj.status}</p>
                </div>
              )}
              {selectedJob === "all" && (
                <div className="mt-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 p-3">
                  <p className="text-sm font-medium text-purple-800 dark:text-purple-200">All Jobs</p>
                  <p className="text-xs text-purple-600 dark:text-purple-400">Showing batches across all jobs</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Batch selector */}
          {selectedJob && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <GraduationCap className="w-5 h-5 text-purple-600" /> {selectedJob === "all" ? "All Available Batches" : "Select Batch to Add"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {available.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p className="font-medium text-sm">All batches are already assigned</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Batch</label>
                      <Select
                        value={assignBatchId ? String(assignBatchId) : undefined}
                        onValueChange={(val) => setAssignBatchId(Number(val))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a batch..." />
                        </SelectTrigger>
                        <SelectContent>
                          {available.map(batch => (
                            <SelectItem key={batch.id} value={String(batch.id)}>
                              {batch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex gap-4">
                      <div className="space-y-2 flex-1">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Branch</label>
                        <Select
                          value={assignBranch || undefined}
                          onValueChange={(val) => setAssignBranch(val)}
                          disabled={!assignBatchId || fetchingFilters || availableBranches.length === 0}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={fetchingFilters ? "Loading..." : "Select a branch..."} />
                          </SelectTrigger>
                          <SelectContent>
                            {availableBranches.map(branch => (
                              <SelectItem key={branch} value={branch}>{branch}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 flex-1">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Semester</label>
                        <Select
                          value={assignSemester || undefined}
                          onValueChange={(val) => setAssignSemester(val)}
                          disabled={!assignBatchId || fetchingFilters || availableSemesters.length === 0}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={fetchingFilters ? "Loading..." : "Select a semester..."} />
                          </SelectTrigger>
                          <SelectContent>
                            {availableSemesters.map(semester => (
                              <SelectItem key={String(semester)} value={String(semester)}>{semester}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {assignBatchId && (
                      <div className="flex items-center justify-end pt-3 border-t border-gray-200 dark:border-gray-700">
                        <Button onClick={handleAssign} disabled={assigning || !assignBranch || !assignSemester} className="gap-2">
                          {assigning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                          Assign to Job
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Current assignments */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="w-5 h-5 text-green-600" /> Assigned Batches
                {assigned.length > 0 && <Badge className="ml-auto">{assigned.length}</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedJob || selectedJob === "all" ? (
                <div className="text-center py-10 text-gray-500">
                  <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">{selectedJob === "all" ? "Select a specific job to view assigned batches" : "Select a job to view assigned batches"}</p>
                </div>
              ) : assigned.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">No batches assigned</p>
                  <p className="text-xs mt-1 text-amber-600">This job is invisible to students</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {assigned.map(batch => (
                    <div key={batch.id}
                      className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg group">
                      <span className="font-medium text-gray-900 dark:text-white flex items-center gap-2 text-sm">
                        <GraduationCap className="w-4 h-4 text-purple-500" />{batch.name}
                      </span>
                      <Button variant="ghost" size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 h-7 w-7 p-0"
                        disabled={removing === batch.id}
                        onClick={() => handleRemove(batch)}>
                        {removing === batch.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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
