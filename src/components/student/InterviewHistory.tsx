"use client";
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchInterviewHistory } from "@/hooks/react-query/functions";
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, PaginationState, SortingState, useReactTable } from "@tanstack/react-table";
import { ArrowUpDown, Trash2, Search, Calendar, Award, ShieldAlert } from "lucide-react";
import { getCurrentUser, apiFetch } from "@/lib/api";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";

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
}

function InterviewHistoryTable({ globalFilterValue, query }: { globalFilterValue: string, query: any }) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 6 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [localData, setLocalData] = useState<InterviewHistoryType[]>([])
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    interviewId: string | null
    interviewTitle: string
  }>({
    isOpen: false,
    interviewId: null,
    interviewTitle: "",
  })

  useEffect(() => {
    if (query.data) setLocalData(query.data)
  }, [query.data])

  useEffect(() => {
    getCurrentUser().then((user) => {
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

  const canDelete = (interview: InterviewHistoryType): boolean => {
    if (currentUserId == null) return false
    if (interview.createdBy != null) {
      const creatorId = typeof interview.createdBy === "object" ? interview.createdBy?.id : interview.createdBy
      if (creatorId != null) return String(creatorId) === currentUserId
    }
    return interview.role === "Candidate"
  }

  const handleDelete = (interview: InterviewHistoryType) => {
    setConfirmDialog({ isOpen: true, interviewId: interview.id, interviewTitle: interview.name })
  }

  const confirmDelete = async () => {
    if (!confirmDialog.interviewId) return
    try {
      setDeletingId(confirmDialog.interviewId)
      const res = await apiFetch("/admin/interviews/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interviewId: confirmDialog.interviewId }),
      })
      if (!res.ok) throw new Error("Failed to delete interview")
      setLocalData((prev) => prev.filter((i) => i.id !== confirmDialog.interviewId))
      toast.success("Interview deleted")
      setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: "" })
    } catch (error) {
      toast.error("Failed to delete interview")
    } finally {
      setDeletingId(null)
    }
  }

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
        <div className="font-semibold text-slate-800 dark:text-slate-200 capitalize max-w-[240px] truncate">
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
      accessorKey: "role", 
      header: () => <span className="text-slate-700 dark:text-slate-300 font-bold">Role</span>,
      cell: ({ row }) => (
        <span className="px-2.5 py-1 text-xs font-semibold bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 rounded-full">
          {row.getValue("role")}
        </span>
      )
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
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full border inline-flex items-center justify-center ${
            type === "Easy" 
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
        const score = row.getValue<number | null>("totalScore")
        if (typeof score !== "number") {
          return <span className="text-slate-400 dark:text-slate-600 font-medium">---</span>
        }
        return (
          <span className={`font-extrabold text-sm flex items-center gap-1 ${
            score >= 80 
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
      cell: ({ row }) => canDelete(row.original) ? (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => handleDelete(row.original)} 
          disabled={deletingId === row.original.id} 
          className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors p-1.5 h-auto w-auto"
          title="Delete History Record"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      ) : null,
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
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader className="bg-slate-50/75 dark:bg-slate-900/40">
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} className="border-b border-slate-200/60 dark:border-slate-800/80">
                    {hg.headers.map((h) => (
                      <TableHead key={h.id} className="px-6 py-4 text-xs tracking-wider uppercase">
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
                        <TableCell key={cell.id} className="px-6 py-4">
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
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Delete History"
        description={`Are you sure you want to delete this record?`}
        confirmText="Delete"
        isLoading={deletingId === confirmDialog.interviewId}
      />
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
    <div className="py-4 max-w-[1400px] mx-auto space-y-6 animate-in fade-in duration-700 px-4 md:px-0">
      {/* Title Header with Modern Design */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900/60 p-6 rounded-2xl border border-gray-200/60 dark:border-slate-800/80 shadow-sm">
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
        
        <div className="relative w-full md:w-80 shrink-0">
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
