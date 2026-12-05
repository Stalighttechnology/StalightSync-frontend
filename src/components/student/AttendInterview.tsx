"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchMockInterviews } from "@/hooks/react-query/functions";
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, PaginationState, SortingState, useReactTable } from "@tanstack/react-table";
import { ArrowUpDown, Trash2, ShieldAlert, Award } from "lucide-react";
import { getCurrentUser, apiFetch } from "@/lib/api";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import { PreCheckModal } from "@/components/proctoring/PreCheckModal";

export type MockInterviewType = {
  id: string
  name: string
  isCompleted: boolean | null
  createdAt: string
  role: string
  difficultyLevel: string
  interviewType: string
  createdBy?: string | number | { id?: string | number | null } | null
  startDate?: string | null
  endDate?: string | null
  durationMinutes?: number | null
  timeLimitPerQuestion?: number
  autoSubmit?: boolean
  allowLateEntry?: string
  recurring?: string
  candidateAccessTiming?: string
  showCountdown?: boolean
  questions_count?: number
  companyName?: string | null
  companyLogo?: string | null
  proctoring_enabled?: boolean
  is_public?: boolean
}

function CountdownBadge({ targetDate }: { targetDate: Date }) {
  const [timeLeft, setTimeLeft] = useState("")

  useEffect(() => {
    const updateTime = () => {
      const diff = targetDate.getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft("Starting...")
        return
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
      const minutes = Math.floor((diff / (1000 * 60)) % 60)
      const seconds = Math.floor((diff / 1000) % 60)

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h ${minutes}m`)
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
      } else {
        setTimeLeft(`${minutes}m ${seconds}s`)
      }
    }

    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [targetDate])

  return (
    <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 animate-pulse">
      Opens in {timeLeft}
    </span>
  )
}

function MockInterviewTable({ globalFilterValue, query }: { globalFilterValue: string, query: any }) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState<any>("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [localData, setLocalData] = useState<MockInterviewType[]>([])
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    interviewId: string | null
    interviewTitle: string
  }>({
    isOpen: false,
    interviewId: null,
    interviewTitle: "",
  })
  const [preCheckModal, setPreCheckModal] = useState<{
    isOpen: boolean
    interviewId: string
    interviewName: string
  }>({
    isOpen: false,
    interviewId: "",
    interviewName: "",
  })

  useEffect(() => {
    if (query.data) {
      setLocalData(query.data)
    }
  }, [query.data])

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user?.id != null) setCurrentUserId(String(user.id))
    })
  }, [])

  useEffect(() => {
    setGlobalFilter(globalFilterValue.trim() || "")
  }, [globalFilterValue])

  const canDelete = (interview: MockInterviewType): boolean => {
    const status = interview.isCompleted
    if (status === false || status == null) {
      const now = new Date()
      const endDate = interview.endDate ? new Date(interview.endDate) : null
      const isAfterEnd = endDate && endDate < now
      if (isAfterEnd) return true
    }
    return false
  }

  const handleDelete = (interview: MockInterviewType) => {
    setConfirmDialog({ isOpen: true, interviewId: interview.id, interviewTitle: interview.name })
  }

  const confirmDelete = async () => {
    if (!confirmDialog.interviewId) return
    try {
      setDeletingId(confirmDialog.interviewId)
      const res = await apiFetch("/interview/submit/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId: confirmDialog.interviewId,
          totalScore: 0,
          feedback: "Not Attended",
          termination_reason: "Not Attended"
        }),
      })
      if (!res.ok) throw new Error("Failed to mark interview as not attended")
      setLocalData((prev) => prev.filter((i) => i.id !== confirmDialog.interviewId))
      toast.success("Interview marked as not attended")
      setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: "" })
    } catch (error) {
      toast.error("Failed to update interview")
    } finally {
      setDeletingId(null)
    }
  }

  const columns: ColumnDef<MockInterviewType>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="flex items-center gap-1 hover:bg-slate-100/60 dark:hover:bg-slate-800/50 -ml-4 font-semibold text-slate-700 dark:text-slate-300">
          Name <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-semibold text-slate-800 dark:text-slate-200 capitalize">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "companyName",
      header: "Company",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.companyLogo && (
            <img src={row.original.companyLogo} alt="Logo" className="w-6 h-6 rounded-md object-contain" />
          )}
          <span className="font-semibold text-slate-800 dark:text-slate-200">{row.original.companyName || 'Unknown'}</span>
        </div>
      ),
    },
    {
      accessorKey: "questions_count",
      header: "Question Count",
      cell: ({ row }) => (
        <span className="text-slate-600 dark:text-slate-300 font-medium">
          {row.original.questions_count || 0} Questions
        </span>
      ),
    },
    {
      accessorKey: "interviewType",
      header: "Interview Type",
      cell: ({ row }) => <span className="text-slate-600 dark:text-slate-300 font-medium">{row.getValue("interviewType")}</span>
    },
    {
      accessorKey: "durationMinutes",
      header: "Duration",
      cell: ({ row }) => {
        const duration = row.original.durationMinutes;
        return <div className="font-semibold text-slate-700 dark:text-slate-300">{duration ? `${duration} mins` : "30 mins"}</div>;
      }
    },
    {
      accessorKey: "endDate",
      header: "Deadline",
      cell: ({ row }) => {
        const endDate = row.original.endDate;
        if (!endDate) return <div className="text-slate-400 italic">No deadline</div>;
        const dateObj = new Date(endDate);
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {dateObj.toLocaleDateString()}
            </span>
            <span className="text-xs text-slate-400">
              {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        );
      }
    },
    {
      accessorKey: "difficultyLevel",
      header: "Difficulty",
      cell: ({ row }) => {
        const type = row.getValue("difficultyLevel")
        const getDiffStyles = (lvl: string) => {
          switch (lvl) {
            case "Easy": return "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30"
            case "Medium": return "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30"
            case "Hard": return "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30"
            default: return "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-100"
          }
        }
        return (
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${getDiffStyles(String(type))}`}>
            {String(type)}
          </span>
        )
      }
    },
    {
      accessorKey: "isCompleted",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("isCompleted")
        if (status === false || status == null) {
          const now = new Date()
          const startDate = row.original.startDate ? new Date(row.original.startDate) : null
          const endDate = row.original.endDate ? new Date(row.original.endDate) : null

          const isBeforeStart = startDate && startDate > now
          const isAfterEnd = endDate && endDate < now

          if (isBeforeStart) {
            return (
              <div className="flex flex-col items-start gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
                  Starts: {startDate.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </span>
                {row.original.showCountdown !== false && (
                  <CountdownBadge targetDate={startDate} />
                )}
                <Button disabled className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200/40 dark:border-slate-700/40">
                  Locked
                </Button>
              </div>
            )
          }

          if (isAfterEnd) {
            return (
              <div className="flex flex-col items-start gap-1">
                <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" /> Overdue
                </span>
                <Button disabled className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200/40 dark:border-slate-700/40">
                  Locked
                </Button>
              </div>
            )
          }

          return (
            <button
              onClick={() => setPreCheckModal({
                isOpen: true,
                interviewId: row.original.id,
                interviewName: row.original.name,
              })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d243c] text-xs font-bold text-white hover:bg-black transition-all hover:scale-[1.02] hover:shadow-sm"
            >
              <span>Take Interview</span>
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-200 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-sky-400" />
              </span>
            </button>
          )
        }
        return (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Submitted
          </span>
        )
      }
    },
    {
      id: "actions",
      cell: ({ row }) => canDelete(row.original) ? (
        <Button variant="ghost" size="sm" onClick={() => handleDelete(row.original)} disabled={deletingId === row.original.id} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-2 rounded-lg transition-colors">
          <Trash2 className="w-4 h-4" />
        </Button>
      ) : null,
    }
  ]

  const table = useReactTable({
    columns,
    data: localData,
    state: { sorting, globalFilter, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="space-y-4 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)] transition-all duration-300">
      {query.isLoading ? <Loader /> : (
        <>
          {/* Desktop Table View */}
          <div className="hidden xl:block overflow-x-auto no-scrollbar">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-800/30">
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} className="hover:bg-transparent border-slate-100 dark:border-slate-800/60">
                    {hg.headers.map((h) => (
                      <TableHead key={h.id} className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 py-3">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="text-center py-12 text-slate-400 dark:text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Award className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                        <span className="font-semibold text-sm">No active mock interviews found.</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} className="border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/40 dark:hover:bg-slate-800/30 transition-colors">
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-4 text-slate-700 dark:text-slate-350 text-sm font-medium">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Tablet & Mobile Card List View */}
          <div className="xl:hidden flex flex-col divide-y divide-slate-100 dark:divide-slate-800/60 w-full">
            {table.getRowModel().rows.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500">
                <div className="flex flex-col items-center justify-center gap-3">
                  <Award className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                  <span className="font-semibold text-sm">No active mock interviews found.</span>
                </div>
              </div>
            ) : (
              table.getRowModel().rows.map((row) => {
                const item = row.original;
                const now = new Date();
                const startDate = item.startDate ? new Date(item.startDate) : null;
                const endDate = item.endDate ? new Date(item.endDate) : null;
                const isBeforeStart = startDate && startDate > now;
                const isAfterEnd = endDate && endDate < now;

                return (
                  <div key={row.id} className="py-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-base capitalize truncate block max-w-[280px]">
                          {item.name}
                        </span>
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border inline-flex items-center justify-center ${
                          item.difficultyLevel === "Easy"
                            ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100/50 dark:border-emerald-900/30"
                            : item.difficultyLevel === "Medium"
                              ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100/50 dark:border-amber-900/30"
                              : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100/50 dark:border-rose-900/30"
                        }`}>
                          {item.difficultyLevel}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {item.companyName && (
                          <span className="flex items-center gap-1.5">
                            {item.companyLogo && (
                              <img src={item.companyLogo} alt="Logo" className="w-4 h-4 rounded object-contain" />
                            )}
                            <span className="font-semibold text-slate-700 dark:text-slate-350">{item.companyName}</span>
                          </span>
                        )}
                        {item.companyName && <span>•</span>}
                        <span>{item.questions_count || 0} Questions</span>
                        <span>•</span>
                        <span>{item.interviewType}</span>
                        <span>•</span>
                        <span>{item.durationMinutes ? `${item.durationMinutes} mins` : "30 mins"}</span>
                      </div>

                      {endDate && (
                        <div className="text-xs text-slate-400">
                          Deadline: {new Date(endDate).toLocaleDateString()} {new Date(endDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800/60">
                      {isBeforeStart ? (
                        <div className="flex flex-col items-start sm:items-end gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100/50 dark:border-amber-900/30">
                            Starts: {startDate.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                          {item.showCountdown !== false && (
                            <CountdownBadge targetDate={startDate} />
                          )}
                          <Button disabled className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200/40 dark:border-slate-700/40">
                            Locked
                          </Button>
                        </div>
                      ) : isAfterEnd ? (
                        <div className="flex flex-col items-start sm:items-end gap-1">
                          <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5" /> Overdue
                          </span>
                          <Button disabled className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200/40 dark:border-slate-700/40">
                            Locked
                          </Button>
                        </div>
                      ) : item.isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          Submitted
                        </span>
                      ) : (
                        <button
                          onClick={() => setPreCheckModal({
                            isOpen: true,
                            interviewId: item.id,
                            interviewName: item.name,
                          })}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d243c] dark:bg-purple-600 text-xs font-bold text-white hover:bg-black dark:hover:bg-purple-750 transition-all hover:scale-[1.02] hover:shadow-sm"
                        >
                          <span>Take Interview</span>
                          <span className="relative flex size-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-200 opacity-75" />
                            <span className="relative inline-flex size-2 rounded-full bg-sky-400" />
                          </span>
                        </button>
                      )}

                      {canDelete(item) && (
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(item)} disabled={deletingId === item.id} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-2 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="rounded-xl border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 text-xs font-bold">Previous</Button>
              <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="rounded-xl border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 text-xs font-bold">Next</Button>
            </div>
          </div>
        </>
      )}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Delete Interview"
        description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"? It will be marked as not attended.`}
        confirmText="Delete"
        isLoading={deletingId === confirmDialog.interviewId}
      />

      {/* Pre-Check Modal */}
      <PreCheckModal
        isOpen={preCheckModal.isOpen}
        interviewId={preCheckModal.interviewId}
        interviewName={preCheckModal.interviewName}
        proctoringEnabled={localData.find((i) => String(i.id) === String(preCheckModal.interviewId))?.proctoring_enabled}
        onClose={() => setPreCheckModal({ isOpen: false, interviewId: "", interviewName: "" })}
      />
    </div>
  )
}

const AttendInterview = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeTab, setActiveTab] = useState<'my' | 'public'>('my');
  const [publicInterviews, setPublicInterviews] = useState<any[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(false);

  const queryResult = useQuery({
    queryKey: [QueryKeys.fetch_interview],
    queryFn: FetchMockInterviews,
  });

  const fetchPublicInterviews = async () => {
    try {
      setLoadingPublic(true);
      const res = await apiFetch('/interview/public/');
      if (res.ok) {
        const data = await res.json();
        setPublicInterviews(data);
      }
    } catch (e) {
      console.error("Error fetching public interviews:", e);
    } finally {
      setLoadingPublic(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'public') {
      fetchPublicInterviews();
    }
  }, [activeTab]);

  const handleRegisterPublic = async (interviewId: string) => {
    try {
      const res = await apiFetch(`/interview/${interviewId}/register/`, {
        method: 'POST',
      });
      if (res.ok) {
        toast.success("Successfully registered for public interview!");
        queryResult.refetch();
        fetchPublicInterviews();
      } else {
        toast.error("Failed to register. Please try again.");
      }
    } catch (e) {
      console.error("Error registering public interview:", e);
      toast.error("An error occurred during registration.");
    }
  };

  const filteredPublic = publicInterviews.filter(iv => 
    iv.name.toLowerCase().includes(globalFilter.toLowerCase())
  );

  return (
    <div className="w-full py-4 space-y-6 px-4 sm:px-6 lg:px-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Attend Interview</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Select an assigned assessment or enroll in public ones.</p>
        </div>
        <div className="relative w-full sm:w-auto sm:min-w-64">
          <Input
            className="w-full rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 focus:ring-purple-500 focus:border-purple-500"
            placeholder="Search interviews..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </div>
      </div>

      {/* Tabs Control */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('my')}
          className={`px-6 py-3 font-bold text-sm border-b-2 whitespace-nowrap transition-all duration-200 ${
            activeTab === 'my'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          My Interviews
        </button>
        <button
          onClick={() => setActiveTab('public')}
          className={`px-6 py-3 font-bold text-sm border-b-2 whitespace-nowrap transition-all duration-200 ${
            activeTab === 'public'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          Available Public Assessments
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'my' ? (
        <MockInterviewTable globalFilterValue={globalFilter} query={queryResult} />
      ) : (
        <div className="space-y-4 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.01)]">
          {loadingPublic ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredPublic.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 dark:text-slate-500 gap-3">
              <svg className="w-12 h-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-sm font-semibold">No public assessments available</p>
              <p className="text-xs">Any open assessments on the platform will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPublic.map((iv) => (
                <div
                  key={iv.id}
                  className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group overflow-hidden"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 px-2.5 py-0.5 rounded-full border border-purple-200/30 dark:border-purple-800/30">
                        {iv.interview_type || iv.interviewType || 'Interview'}
                      </span>
                      {iv.proctoring_enabled && (
                        <span className="text-[10px] font-extrabold uppercase tracking-widest bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-200/30 dark:border-amber-800/30">
                          Proctored
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-800 dark:text-white capitalize truncate">
                        {iv.name}
                      </h3>
                      {iv.description && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 line-clamp-2">
                          {iv.description}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Difficulty</span>
                        <span className="text-slate-700 dark:text-slate-300">{iv.difficulty_level || iv.difficultyLevel || 'Medium'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Duration</span>
                        <span className="text-slate-700 dark:text-slate-300">{iv.durationMinutes || iv.duration || 30} Min</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-5 mt-4 border-t border-slate-100 dark:border-slate-800/50">
                    <button
                      onClick={() => handleRegisterPublic(iv.id)}
                      className="w-full h-9 rounded-xl text-xs font-bold text-white transition-all shadow-sm hover:scale-[1.02]"
                      style={{ background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))' }}
                    >
                      ✓ Register &amp; Enroll
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AttendInterview;
