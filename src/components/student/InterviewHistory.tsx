"use client";
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchInterviewHistory } from "@/hooks/react-query/functions";
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, PaginationState, SortingState, useReactTable } from "@tanstack/react-table";
import {
  ArrowUpDown, Trash2, Search, Calendar, Award, ShieldAlert,
  Eye, Shield, AlertTriangle, ShieldCheck, Info, FileText, CheckCircle, X,
  RefreshCw, LogOut, MonitorOff, Clipboard, Volume2, Users, EyeOff, HelpCircle, ListTodo,
  Building2, XCircle, Smartphone, UserPlus, UserMinus, NavigationOff, ChevronLeft, ChevronRight
} from "lucide-react";
import { getCurrentUser, apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { VoiceInterviewResultModal } from "@/components/common/VoiceInterviewResultModal";
import Loader from "@/components/ui/loader";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export type InterviewHistoryType = {
  id: string
  name: string
  createdAt: Date
  role: string
  interviewType: string
  difficultyLevel: string
  feedBack: string | null
  totalScore?: number | null
  createdBy?: string | number | { id?: string | number | null } | null
  companyName?: string | null
  companyLogo?: string | null
  feedbackDetail?: any
  questions?: any
  assignedByName?: string | null
  assignedByRole?: string | null
  durationMinutes?: number | null
  submissions?: any
}

function InterviewHistoryTable({ globalFilterValue, query }: { globalFilterValue: string, query: any }) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 6 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [localData, setLocalData] = useState<InterviewHistoryType[]>([])
  const [selectedInterview, setSelectedInterview] = useState<InterviewHistoryType | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [fetchError, setFetchError] = useState(false)
  const [currentPage, setCurrentPage] = useState(0)

  const handleView = async (interview: InterviewHistoryType) => {
    setCurrentPage(0);
    setSelectedInterview(interview);
    setFetchError(false);
    setIsDetailOpen(true);
    setIsLoadingDetails(true);
    try {
      const res = await apiFetch(`/interview/get/${interview.id}/`);
      if (res.ok) {
        const fullInterview = await res.json();
        setSelectedInterview(fullInterview);
      } else {
        setFetchError(true);
      }
    } catch (error) {
      setFetchError(true);
    } finally {
      setIsLoadingDetails(false);
    }
  }

  useEffect(() => {
    if (query.data) setLocalData(query.data)
  }, [query.data])

  useEffect(() => {
    getCurrentUser().then((user: any) => {
      if (user?.id != null) setCurrentUserId(String(user.id))
    })
  }, [])

  const filteredData = React.useMemo(() => {
    if (!globalFilterValue) return localData
    const search = globalFilterValue.toLowerCase().trim()
    return localData.filter((item) => {
      const nameMatch = item.name?.toLowerCase().includes(search)
      const roleMatch = item.role?.toLowerCase().includes(search)
      const typeMatch = item.interviewType?.toLowerCase().includes(search)
      const diffMatch = item.difficultyLevel?.toLowerCase().includes(search)

      const scoreString = item.totalScore != null ? `${Math.round(item.totalScore)}%` : ""
      const scoreMatch = scoreString.toLowerCase().includes(search)

      const dateString = item.createdAt
        ? new Date(item.createdAt).toLocaleDateString("en-US", {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })
        : ""
      const dateMatch = dateString.toLowerCase().includes(search)

      return !!(nameMatch || roleMatch || typeMatch || diffMatch || scoreMatch || dateMatch)
    })
  }, [localData, globalFilterValue])

  const columns: ColumnDef<InterviewHistoryType>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="flex items-center gap-1.5 p-0 hover:bg-transparent text-slate-700 dark:text-slate-300 font-bold hover:text-slate-900 dark:hover:text-white"
        >
          Name <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-semibold text-slate-800 dark:text-slate-200 capitalize max-w-[110px] md:max-w-[160px] lg:max-w-[200px] xl:max-w-[240px] truncate">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="flex items-center gap-1.5 p-0 hover:bg-transparent text-slate-700 dark:text-slate-300 font-bold hover:text-slate-900 dark:hover:text-white"
        >
          Completed Date <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />
        </Button>
      ),
      cell: ({ row }) => {
        const dateVal = row.getValue<Date>("createdAt");
        return (
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              {new Date(dateVal).toLocaleDateString("en-US", {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "interviewType",
      header: () => <span className="text-slate-700 dark:text-slate-300 font-bold">Type</span>,
      cell: ({ row }) => (
        <span className="text-slate-600 dark:text-slate-400 font-medium text-sm">
          {row.getValue("interviewType")}
        </span>
      )
    },
    {
      accessorKey: "difficultyLevel",
      header: () => <span className="text-slate-700 dark:text-slate-300 font-bold">Difficulty</span>,
      cell: ({ row }) => {
        const type = row.getValue("difficultyLevel")
        return (
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border inline-flex items-center justify-center ${type === "Easy"
            ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100/50 dark:border-emerald-900/30"
            : type === "Medium"
              ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100/50 dark:border-amber-900/30"
              : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100/50 dark:border-rose-900/30"
            }`}>
            {String(type)}
          </span>
        )
      }
    },
    {
      accessorKey: "totalScore",
      header: () => <span className="text-slate-700 dark:text-slate-300 font-bold">Score</span>,
      cell: ({ row }) => {
        const fbStr = row.original.feedBack;
        let isNotAttended = false;
        if (fbStr) {
          try {
            const fbObj = JSON.parse(fbStr);
            isNotAttended = fbObj.termination_reason === "Not Attended" || fbObj.feedback === "Not Attended";
          } catch (e) {
            isNotAttended = fbStr === "Not Attended";
          }
        }

        if (isNotAttended) {
          return <span className="text-slate-400 dark:text-slate-500 font-bold uppercase text-[10px] tracking-widest whitespace-nowrap">Not Attended</span>;
        }

        const score = row.getValue<number | null>("totalScore");
        if (typeof score !== "number") {
          return <span className="text-slate-400 dark:text-slate-600 font-medium">---</span>;
        }
        return (
          <span className={`font-extrabold text-sm flex items-center gap-1 ${score >= 80
            ? "text-emerald-600 dark:text-emerald-400"
            : score >= 50
              ? "text-amber-600 dark:text-amber-400"
              : "text-rose-600 dark:text-rose-400"
            }`}>
            <Award className="w-4 h-4 opacity-80" />
            {Math.round(score)}%
          </span>
        )
      }
    },
    {
      id: "actions",
      header: () => <span className="text-slate-700 dark:text-slate-300 font-bold block text-right pr-2">View</span>,
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 justify-end">
          <Button
            size="sm"
            onClick={() => handleView(row.original)}
            className="bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors"
          >
            View Result
          </Button>
        </div>
      ),
    }
  ]

  const table = useReactTable({
    columns,
    data: filteredData,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl overflow-hidden shadow-sm flex flex-col transition-all duration-300">
      {query.isFetching ? (
        <div className="py-20 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <>
          {/* Table view - shown at md (768px tablet)+ */}
          <div className="hidden md:block overflow-x-auto w-full">
            <Table>
              <TableHeader className="bg-slate-50/75 dark:bg-slate-900/40">
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} className="border-b border-slate-200/60 dark:border-slate-800/80">
                    {hg.headers.map((h) => (
                      <TableHead key={h.id} className="px-2 md:px-3 lg:px-5 xl:px-6 py-3 text-xs tracking-wider uppercase whitespace-nowrap">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      className="border-b border-slate-150/50 dark:border-slate-850/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="px-2 md:px-3 lg:px-5 xl:px-6 py-2.5 lg:py-3 xl:py-4">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-40 text-center text-slate-400 dark:text-slate-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShieldAlert className="w-8 h-8 opacity-40" />
                        <span className="font-medium text-sm">No interview records found.</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile-only Card list view - only below 768px */}
          <div className="md:hidden flex flex-col divide-y divide-slate-100 dark:divide-slate-800/60 w-full">
            {filteredData.length > 0 ? (
              filteredData.map((item) => {
                const fbStr = item.feedBack;
                let isNotAttended = false;
                if (fbStr) {
                  try {
                    const fbObj = JSON.parse(fbStr);
                    isNotAttended = fbObj.termination_reason === "Not Attended" || fbObj.feedback === "Not Attended";
                  } catch (e) {
                    isNotAttended = fbStr === "Not Attended";
                  }
                }

                return (
                  <div key={item.id} className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors">
                    {/* Left: Info */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-base capitalize truncate block max-w-[280px]">
                          {item.name}
                        </span>
                        {item.role && (
                          <span className="px-2 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/20 border border-violet-100/50 dark:border-violet-900/30 rounded-full uppercase tracking-wide">
                            {item.role}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(item.createdAt).toLocaleDateString("en-US", {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                        <span>•</span>
                        <span>{item.interviewType}</span>
                        <span>•</span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border inline-flex items-center justify-center ${item.difficultyLevel === "Easy"
                          ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100/50 dark:border-emerald-900/30"
                          : item.difficultyLevel === "Medium"
                            ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100/50 dark:border-amber-900/30"
                            : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border-rose-100/50 dark:border-rose-900/30"
                          }`}>
                          {item.difficultyLevel}
                        </span>
                      </div>
                    </div>

                    {/* Right: Score & View Result */}
                    <div className="flex items-center justify-between sm:justify-end gap-5 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800/60">
                      <div>
                        {isNotAttended ? (
                          <span className="text-slate-400 dark:text-slate-500 font-bold uppercase text-[9px] tracking-widest whitespace-nowrap">Not Attended</span>
                        ) : typeof item.totalScore === "number" ? (
                          <span className={`font-extrabold text-sm flex items-center gap-1 ${item.totalScore >= 80
                            ? "text-emerald-600 dark:text-emerald-400"
                            : item.totalScore >= 50
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-rose-600 dark:text-rose-400"
                            }`}>
                            <Award className="w-4 h-4 opacity-80" />
                            {Math.round(item.totalScore)}%
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-600 font-medium">---</span>
                        )}
                      </div>

                      <Button
                        size="sm"
                        onClick={() => handleView(item)}
                        className="bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors"
                      >
                        View Result
                      </Button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-20 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center justify-center gap-2">
                <ShieldAlert className="w-8 h-8 opacity-40" />
                <span className="font-medium text-sm">No interview records found.</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 px-6 py-4 border-t border-slate-200/60 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-900/20">
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="rounded-xl border-slate-200 dark:border-slate-800 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-850 px-3 h-8"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="rounded-xl border-slate-200 dark:border-slate-800 font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-850 px-3 h-8"
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {/* ── Voice Interview Modal — matches AssessmentResultModal exactly ── */}
      {(() => {
        const isVoiceSelected =
          (selectedInterview as any)?.interviewType?.toLowerCase().includes('voice') ||
          (selectedInterview as any)?.interview_type?.toLowerCase().includes('voice') ||
          (selectedInterview as any)?.interviewType?.toLowerCase().includes('ai');
        if (!isVoiceSelected || !selectedInterview) return null;

        const vs = (selectedInterview as any)?.voice_scores || null;

        return (
          <VoiceInterviewResultModal
            isOpen={isDetailOpen}
            onOpenChange={setIsDetailOpen}
            isLoading={isLoadingDetails}
            fetchError={fetchError}
            interviewName={selectedInterview.name || 'Voice Interview'}
            companyName={selectedInterview.companyName || undefined}
            role={selectedInterview.role || undefined}
            assignedByName={selectedInterview.assignedByName || undefined}
            voiceScores={vs}
          />
        );
      })()}

      {/* ── Non-voice Interview Detail Modal (existing design) ── */}
      {(() => {
        const isVoiceSelected =
          (selectedInterview as any)?.interviewType?.toLowerCase().includes('voice') ||
          (selectedInterview as any)?.interview_type?.toLowerCase().includes('voice') ||
          (selectedInterview as any)?.interviewType?.toLowerCase().includes('ai');
        if (isVoiceSelected) return null;
        return (
          <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
            <DialogContent className="max-w-3xl max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-0 dark:text-white overflow-hidden flex flex-col">
              <ScrollArea className="flex-1 overflow-y-auto p-6">
              {selectedInterview && (
                <>
                  <DialogHeader className="border-b border-slate-100 dark:border-slate-800 pb-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      {/* Left: Company Logo and Name Details */}
                      <div className="flex items-center gap-4">
                        {/* Logo container */}
                        <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 border-2 border-indigo-50 dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow-md transition-all duration-300 hover:scale-105">
                          {selectedInterview.companyLogo ? (
                            <img
                              src={selectedInterview.companyLogo}
                              alt={selectedInterview.companyName || "Company"}
                              className="w-full h-full object-contain p-2"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-tr from-[#6366f1] via-[#8b5cf6] to-[#ec4899] text-white flex flex-col items-center justify-center p-1">
                              <Building2 className="w-6 h-6 text-white/90 drop-shadow-sm" />
                              <span className="text-[9px] font-extrabold tracking-wider uppercase opacity-90 mt-0.5">
                                {(selectedInterview.companyName || "CO").substring(0, 3).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Company and Assignment details */}
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                              {selectedInterview.companyName || "Self-Initiated Practice"}
                            </h2>
                            {selectedInterview.role && (
                              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 rounded-md">
                                {selectedInterview.role}
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                            {/* Title of the test/interview */}
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {selectedInterview.name}
                            </span>

                            <span className="opacity-40">•</span>

                            {/* HR Recruiter Info (muted, not highlighted as much) */}
                            {selectedInterview.assignedByName && (
                              <>
                                <span className="text-slate-400 dark:text-slate-500">
                                  Assigned by {selectedInterview.assignedByName} (HR Recruiter)
                                </span>
                                <span className="opacity-40">•</span>
                              </>
                            )}

                            {/* Completed Date */}
                            <span className="text-slate-400 dark:text-slate-505">
                              Completed on {new Date(selectedInterview.createdAt).toLocaleDateString("en-US", {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Difficulty & Type badges */}
                      <div className="flex items-center gap-2.5 self-start md:self-center">
                        <span className="px-3 py-1.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-150 dark:border-slate-800 rounded-xl">
                          {selectedInterview.interviewType}
                        </span>
                        <span className={`px-3 py-1.5 text-xs font-bold rounded-xl border inline-flex items-center justify-center ${selectedInterview.difficultyLevel === "Easy"
                            ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border-emerald-100 dark:border-emerald-900/30"
                            : selectedInterview.difficultyLevel === "Medium"
                              ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30"
                              : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455 border-rose-100 dark:border-rose-900/30"
                          }`}>
                          {selectedInterview.difficultyLevel}
                        </span>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="space-y-6 pt-4">
                    {isLoadingDetails ? (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                        <div className="w-8 h-8 border-4 border-slate-200 border-t-purple-600 rounded-full animate-spin mb-4" />
                        <p className="text-sm">Loading Interview Report...</p>
                      </div>
                    ) : fetchError ? (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-500 text-center">
                        <AlertTriangle className="w-8 h-8 text-rose-500 mb-4" />
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Unable to load interview report.</p>
                        <p className="text-xs mt-1">Please try again later.</p>
                      </div>
                    ) : (
                      <>
                        {(() => {
                          const vs = (selectedInterview as any).voice_scores as {
                            communication_score: number | null;
                            technical_score: number | null;
                            behavioral_score: number | null;
                            hr_score: number | null;
                            overall_score: number | null;
                            ai_recommendation: string | null;
                            summary: string | null;
                          } | null;

                          return (
                            <div className="flex justify-center mb-4">
                              {/* Score */}
                              <div className="w-full max-w-sm bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850 p-6 rounded-3xl flex flex-col items-center justify-center text-center shadow-sm">
                                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Overall Score</span>
                                {(() => {
                                  const fbStr = selectedInterview.feedBack;
                                  let isNotAttended = false;
                                  if (fbStr) {
                                    try {
                                      const fbObj = JSON.parse(fbStr);
                                      isNotAttended = fbObj.termination_reason === "Not Attended" || fbObj.feedback === "Not Attended";
                                    } catch (e) {
                                      isNotAttended = fbStr === "Not Attended";
                                    }
                                  }
                                  if (isNotAttended) {
                                    return <span className="text-base font-bold text-slate-500 uppercase tracking-widest mt-2 text-center leading-snug">Not Attended</span>;
                                  }
                                  return selectedInterview.totalScore != null ? (
                                    <>
                                      <span className={`text-5xl font-extrabold flex items-center gap-1 my-1 ${selectedInterview.totalScore >= 80
                                          ? "text-emerald-600 dark:text-emerald-400"
                                          : selectedInterview.totalScore >= 50
                                            ? "text-amber-600 dark:text-amber-400"
                                            : "text-rose-600 dark:text-rose-400"
                                        }`}>
                                        {Math.round(selectedInterview.totalScore)}%
                                      </span>
                                      {((selectedInterview as any).score != null || selectedInterview.feedbackDetail?.score != null) &&
                                        ((selectedInterview as any).max_score != null || (selectedInterview as any).maxScore != null || selectedInterview.feedbackDetail?.max_score != null) && (
                                          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
                                            {(selectedInterview as any).score ?? selectedInterview.feedbackDetail?.score} / {(selectedInterview as any).max_score ?? (selectedInterview as any).maxScore ?? selectedInterview.feedbackDetail?.max_score} Marks
                                          </span>
                                        )}
                                      <span className={`text-xs font-bold uppercase tracking-wider mt-2 px-3 py-1 rounded-full ${
                                        selectedInterview.totalScore >= 70 
                                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" 
                                          : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400"
                                      }`}>
                                        {selectedInterview.totalScore >= 70 ? "Passed" : "Below Criteria"}
                                      </span>
                                    </>
                                  ) : (
                                    <span className="text-2xl font-bold text-slate-400 mt-2">---</span>
                                  );
                                })()}
                              </div>
                            </div>
                          );
                        })()}

                        {/* Integrity & Proctoring report section */}
                        {(() => {
                          const v = selectedInterview.feedbackDetail?.violations;
                          if (!v) return null;

                          const totalV = v?.totalViolations ?? 0;

                          return (
                            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5">
                              <h3 className="text-sm font-bold text-slate-850 dark:text-slate-250 mb-3 flex items-center gap-2">
                                <Shield className="w-4.5 h-4.5 text-purple-500" />
                                Proctoring Integrity Report
                              </h3>

                              {totalV === 0 ? (
                                <div className="flex items-center gap-3 p-4 bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/20 rounded-2xl">
                                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-450 shrink-0">
                                    <ShieldCheck className="w-5.5 h-5.5" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-emerald-800 dark:text-emerald-450">100% Secure Session Maintained</p>
                                    <p className="text-xs text-emerald-700/80 dark:text-emerald-500/80 mt-0.5">All integrity guidelines were followed correctly during this assessment round.</p>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-4">
                                  <div className="flex items-center gap-3 p-4 bg-rose-50/40 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/20 rounded-2xl">
                                    <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/40 flex items-center justify-center text-rose-600 dark:text-rose-455 shrink-0">
                                      <AlertTriangle className="w-5.5 h-5.5" />
                                    </div>
                                    <div>
                                      <p className="text-sm font-bold text-rose-800 dark:text-rose-455">Integrity Warnings Logged</p>
                                      <p className="text-xs text-rose-700/80 dark:text-rose-550 mt-0.5">
                                        The system logged {totalV} warning violation{totalV > 1 ? 's' : ''} during the security monitoring.
                                      </p>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {[
                                      { label: "Tab Switches", count: v.tabSwitches, icon: RefreshCw },
                                      { label: "Fullscreen Exits", count: v.fullscreenExits, icon: LogOut },
                                      { label: "Window Blurs", count: v.windowBlurs, icon: MonitorOff },
                                      { label: "Copy Attempts", count: v.copyAttempts, icon: Clipboard },
                                      { label: "Paste Attempts", count: v.pasteAttempts, icon: FileText },
                                      { label: "Right Clicks", count: v.rightClicks, icon: Info },
                                      { label: "Dev Tools Attempts", count: v.developerToolsAttempts, icon: AlertTriangle },
                                      { label: "Noise Alerts", count: v.noiseAlerts, icon: Volume2 },
                                      { label: "Multiple People", count: v.multipleFaceAlerts, icon: Users },
                                      { label: "No Face Detected", count: v.noFaceAlerts, icon: EyeOff },
                                      { label: "Partial Face", count: v.partialFaceAlerts, icon: UserMinus },
                                      { label: "Looking Away", count: v.lookingAwayAlerts, icon: NavigationOff },
                                      { label: "Mobile Phone", count: v.mobilePhoneAlerts, icon: Smartphone },
                                      { label: "Additional Person", count: v.additionalPersonAlerts, icon: UserPlus },
                                    ].filter(c => typeof c.count === 'number' && c.count > 0).map((c, idx) => {
                                      const Icon = c.icon;
                                      return (
                                        <div key={idx} className="border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/20 p-3 rounded-xl flex items-center gap-2.5">
                                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0">
                                            <Icon className="w-4 h-4" />
                                          </div>
                                          <div className="min-w-0">
                                            <p className="text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider truncate">{c.label}</p>
                                            <p className="text-sm font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">{c.count}</p>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* Questions Details list */}
                        <div className="space-y-3">
                          <h3 className="text-sm font-bold text-slate-850 dark:text-slate-250 flex items-center gap-2">
                            <ListTodo className="w-4.5 h-4.5 text-purple-500" />
                            Interview Questions & Details
                          </h3>

                          {(() => {
                            const qs = selectedInterview.questions;
                            const subs = selectedInterview.submissions || {};
                            if (!qs || !Array.isArray(qs) || qs.length === 0) {
                              return (
                                <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-100 dark:border-slate-855">
                                  <HelpCircle className="w-4.5 h-4.5 text-slate-455" />
                                  No detailed questions list available for this interview type.
                                </div>
                              );
                            }

                            const isPaginatedRound = selectedInterview.interviewType?.toLowerCase().includes("coding") || selectedInterview.interviewType?.toLowerCase().includes("aptitude");
                            
                            const renderQuestion = (q: any, index: number) => {
                                  const title = q.title || q.question || `Question ${index + 1}`;
                                  const description = q.description || q.question || "";
                                  const difficulty = q.difficulty || selectedInterview.difficultyLevel || "Medium";
                                  const type = q.type || selectedInterview.interviewType || "technical";

                                  // Determine the question key to lookup in submissions
                                  const questionKey = q.id || q.questionId || q.question_id || `question-${index}`;
                                  const submission = subs[questionKey];

                                  const isCoding = selectedInterview.interviewType?.toLowerCase().includes("coding") || type === "coding";
                                  const isAptitude = selectedInterview.interviewType?.toLowerCase().includes("aptitude") || type === "aptitude";

                                  return (
                                    <div key={index} className="border border-slate-150/60 dark:border-slate-850 bg-white dark:bg-slate-900/30 p-5 rounded-2xl hover:border-slate-250 dark:hover:border-slate-750 transition-all space-y-3">
                                      {/* Header */}
                                      <div className="flex items-start justify-between gap-3 flex-wrap">
                                        <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200 capitalize max-w-[80%] leading-snug">
                                          {index + 1}. {title}
                                        </h4>
                                        <div className="flex gap-1.5 shrink-0 flex-wrap">
                                          {isAptitude && submission?.marks_awarded != null && (
                                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                                              Number(submission.marks_awarded) > 0
                                                ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400"
                                                : Number(submission.marks_awarded) < 0
                                                  ? "bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400"
                                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                            }`}>
                                              {Number(submission.marks_awarded) > 0 ? `+${submission.marks_awarded}` : submission.marks_awarded} Marks
                                            </span>
                                          )}
                                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                                            {type}
                                          </span>
                                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${difficulty === "Easy"
                                              ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450"
                                              : difficulty === "Medium"
                                                ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450"
                                                : "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-455"
                                            }`}>
                                            {difficulty}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Description if different from title */}
                                      {description && description !== title && (
                                        <p className="text-xs text-slate-505 dark:text-slate-400 leading-relaxed">
                                          {description}
                                        </p>
                                      )}

                                      {/* MCQ (Aptitude) Layout */}
                                      {isAptitude && q.options && (
                                        <div className="grid grid-cols-1 gap-2 pt-1">
                                          {(() => {
                                            let opts: { key: string; originalLetter?: string; text: string }[] = [];
                                            if (typeof q.options === 'object' && !Array.isArray(q.options)) {
                                              opts = Object.entries(q.options).map(([k, v]) => ({ key: String(k), text: String(v) }));
                                            } else if (Array.isArray(q.options)) {
                                              opts = q.options.map((v: any, i: number) => {
                                                if (typeof v === 'object' && v !== null && 'id' in v) {
                                                  return { key: String.fromCharCode(65 + i), originalLetter: String.fromCharCode(65 + v.id), text: String(v.text) };
                                                }
                                                return { key: String.fromCharCode(65 + i), originalLetter: String.fromCharCode(65 + i), text: String(v) };
                                              });
                                            }

                                            const userSelectedKey = submission?.code || "";
                                            const correctKey = String(q.correctAnswer || "").trim().toUpperCase();

                                            return opts.map((optObj, idx) => {
                                              const isSelected = userSelectedKey.trim().toUpperCase() === optObj.key.trim().toUpperCase() ||
                                                userSelectedKey.trim().toLowerCase() === optObj.text.trim().toLowerCase();
                                              const isCorrect = correctKey === (optObj.originalLetter || optObj.key).trim().toUpperCase() ||
                                                correctKey === optObj.text.trim().toUpperCase();

                                              let borderClass = "border-slate-100 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-900/10 text-slate-700 dark:text-slate-300";
                                              let badge = null;

                                              if (isSelected) {
                                                if (isCorrect || !q.correctAnswer) {
                                                  borderClass = "border-emerald-200 dark:border-emerald-900 bg-emerald-50/20 dark:bg-emerald-950/10 text-emerald-900 dark:text-emerald-300 font-bold";
                                                  badge = <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-450 ml-auto shrink-0 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Correct Choice</span>;
                                                } else {
                                                  borderClass = "border-rose-200 dark:border-rose-900 bg-rose-50/20 dark:bg-rose-950/10 text-rose-900 dark:text-rose-300 font-bold";
                                                  badge = <span className="text-[10px] font-bold text-rose-600 dark:text-rose-450 ml-auto shrink-0 flex items-center gap-1">❌ Your Selection</span>;
                                                }
                                              } else if (isCorrect && q.correctAnswer) {
                                                borderClass = "border-emerald-150 dark:border-emerald-950 bg-emerald-50/10 dark:bg-emerald-950/5 text-emerald-850 dark:text-emerald-400 font-semibold";
                                                badge = <span className="text-[10px] font-bold text-emerald-550 dark:text-emerald-450 ml-auto shrink-0 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Correct Answer</span>;
                                              }

                                              return (
                                                <div key={idx} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-xs transition-colors ${borderClass}`}>
                                                  <span className="font-bold">{optObj.key}.</span>
                                                  <span className="break-words">{optObj.text}</span>
                                                  {badge}
                                                </div>
                                              );
                                            });
                                          })()}
                                        </div>
                                      )}

                                      {/* Coding solution layout */}
                                      {isCoding && submission && (
                                        <div className="pt-1">
                                          <details className="group border border-slate-150 dark:border-slate-850 rounded-xl overflow-hidden transition-all duration-300">
                                            <summary className="flex items-center justify-between px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-900/40 cursor-pointer select-none hover:bg-slate-50 dark:hover:bg-slate-900/60">
                                              <span>My Solution Code ({submission.language || 'code'})</span>
                                              <span className="transition-transform group-open:rotate-180 text-slate-400">
                                                ▼
                                              </span>
                                            </summary>
                                            <div className="p-4 bg-slate-950 border-t border-slate-150 dark:border-slate-850 text-slate-200 font-mono text-xs overflow-x-auto whitespace-pre leading-relaxed rounded-b-xl max-h-[300px]">
                                              <code>{submission.code || "// No code was submitted."}</code>
                                            </div>
                                          </details>
                                        </div>
                                      )}
                                    </div>
                                  );
                            };

                            return (
                              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
                                {isPaginatedRound ? (
                                  <>
                                    {qs[currentPage] && renderQuestion(qs[currentPage], currentPage)}
                                    <div className="px-1 py-2 flex justify-between items-center w-full mt-2 border-t border-slate-100 dark:border-slate-800">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                                        disabled={currentPage === 0}
                                        className="rounded-full w-8 h-8 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                                      >
                                        <ChevronLeft className="w-5 h-5" />
                                      </Button>
                                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 tracking-wide">
                                        Question {currentPage + 1} of {qs.length}
                                      </span>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setCurrentPage(p => Math.min(qs.length - 1, p + 1))}
                                        disabled={currentPage === qs.length - 1}
                                        className="rounded-full w-8 h-8 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                                      >
                                        <ChevronRight className="w-5 h-5" />
                                      </Button>
                                    </div>
                                  </>
                                ) : (
                                  qs.map((q: any, index: number) => renderQuestion(q, index))
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
              </ScrollArea>
            </DialogContent>
          </Dialog>
        );
      })()}
    </div>
  )
}

const InterviewHistory = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const queryResult = useQuery({
    queryKey: [QueryKeys.fetch_interview_history],
    queryFn: FetchInterviewHistory,
  });

  return (
    <div className="w-full py-4 space-y-6 animate-in fade-in duration-700 px-4 sm:px-6 lg:px-8">
      {/* Title Header with Modern Design */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900/60 p-6 rounded-2xl border border-gray-200/60 dark:border-slate-800/80 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 dark:bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 shadow-sm border border-purple-100 dark:border-purple-500/20">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Interview History
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
              Review your past performance, scoring reports, and feedback
            </p>
          </div>
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4.5 h-4.5" />
          </div>
          <Input
            className="pl-10 pr-4 rounded-xl bg-gray-50/50 dark:bg-slate-800/50 border-gray-200/80 dark:border-slate-700 focus-visible:ring-purple-600/20 focus-visible:border-purple-400 text-[14.5px] h-11 shadow-sm transition-all hover:border-gray-300 dark:hover:border-slate-600"
            placeholder="Search history by name, role..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </div>
      </div>

      <InterviewHistoryTable globalFilterValue={globalFilter} query={queryResult} />
    </div>
  );
};

export default InterviewHistory;
