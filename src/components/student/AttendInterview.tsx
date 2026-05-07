"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchMockInterviews } from "@/hooks/react-query/functions";
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, PaginationState, SortingState, useReactTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2 } from "lucide-react";
import { getCurrentUser, apiFetch } from "@/lib/api";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";

export type MockInterviewType = {
  id: string
  name: string
  isCompleted: boolean | null
  createdAt: string
  role: string
  difficultyLevel: string
  interviewType: string
  createdBy?: string | number | { id?: string | number | null } | null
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

  useEffect(() => {
    if (query.data) {
      const filtered = query.data.filter((interview: MockInterviewType) => interview.isCompleted !== true)
      setLocalData(filtered)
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
    if (currentUserId == null) return false
    if (interview.createdBy != null) {
      const creatorId = typeof interview.createdBy === "object" ? interview.createdBy?.id : interview.createdBy
      if (creatorId != null) return String(creatorId) === currentUserId
    }
    return interview.role === "Candidate"
  }

  const handleDelete = (interview: MockInterviewType) => {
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

  const columns: ColumnDef<MockInterviewType>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="flex items-center gap-1">
          Name <ArrowUpDown className="w-4 h-4 opacity-50" />
        </Button>
      ),
      cell: ({ row }) => <div className="capitalize">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="flex items-center gap-1">
          Created Date <ArrowUpDown className="w-4 h-4 opacity-50" />
        </Button>
      ),
      cell: ({ row }) => <div className="lowercase">{new Date(row.getValue<string>("createdAt")).toLocaleDateString()}</div>,
    },
    { accessorKey: "role", header: "Role" },
    { accessorKey: "interviewType", header: "Interview Type" },
    {
      accessorKey: "difficultyLevel",
      header: "Difficulty",
      cell: ({ row }) => {
        const type = row.getValue("difficultyLevel")
        return (
          <div className={`flex rounded-full max-w-[120px] justify-center items-center text-center text-white ${type === "Easy" ? "bg-emerald-500" : type === "Medium" ? "bg-amber-500" : "bg-red-500"}`}>
            <span className="p-2 text-xs font-bold">{String(type)}</span>
          </div>
        )
      }
    },
    {
      accessorKey: "isCompleted",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("isCompleted")
        if (status === false || status == null) {
          return (
            <Link to={"/interview/" + row.original.id} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1d243c] text-sm font-semibold text-white hover:bg-black transition-all">
              Take Interview
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-200 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-sky-400" />
              </span>
            </Link>
          )
        }
        return <div className="text-xs font-bold text-green-600">Submitted</div>
      }
    },
    {
      id: "actions",
      cell: ({ row }) => canDelete(row.original) ? (
        <Button variant="ghost" size="sm" onClick={() => handleDelete(row.original)} disabled={deletingId === row.original.id} className="text-red-500 hover:text-red-700">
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
    <div className="space-y-4 bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
      {query.isLoading ? <Loader /> : (
        <>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => <TableHead key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>)}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  {row.getVisibleCells().map((cell) => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-500">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</Button>
            </div>
          </div>
        </>
      )}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Delete Interview"
        description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"?`}
        confirmText="Delete"
        isLoading={deletingId === confirmDialog.interviewId}
      />
    </div>
  )
}

const AttendInterview = () => {
  const [globalFilter, setGlobalFilter] = useState("");
  const queryResult = useQuery({
    queryKey: [QueryKeys.fetch_interview],
    queryFn: FetchMockInterviews,
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Attend Interview</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Select an assigned interview to begin your session.</p>
        </div>
        <Input
          className="max-w-xs rounded-xl bg-white dark:bg-gray-800"
          placeholder="Search interviews..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
        />
      </div>
      <MockInterviewTable globalFilterValue={globalFilter} query={queryResult} />
    </div>
  );
};

export default AttendInterview;
