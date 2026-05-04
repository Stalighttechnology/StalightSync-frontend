"use client";

import React, { useEffect, useState } from 'react'
import {
  ColumnDef,
  PaginationState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown, Trash2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import ConfirmationDialog from "@/components/ui/confirmation-dialog"
import { useEffect as useReactEffect, useState as useReactState } from "react"
import Loader from "@/components/ui/loader"
import { UseQueryResult } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { apiFetch, getCurrentUser } from "@/lib/api"
import { toast } from "sonner"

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

export const difficultyLevelLevels: Record<string, string> = {
  Easy: "Easy",
  Medium: "Medium",
  Hard: "Hard",
}

type InterviewTableProps = {
  globalFilterValue: string
  query: UseQueryResult<any, Error>
}

export function MockInterviewTable({ globalFilterValue, query }: InterviewTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState<any>("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  // Local list so we can remove deleted rows immediately without waiting for a refetch
  const [localData, setLocalData] = useState<MockInterviewType[]>([])

  // Sync localData whenever the query result changes
  useEffect(() => {
  if (query.data) {
    const filtered = query.data.filter(
      (interview: MockInterviewType) => interview.isCompleted !== true
    )
    setLocalData(filtered)
  }
}, [query.data])

  // Resolve the current user's ID once
  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user?.id != null) setCurrentUserId(String(user.id))
    })
  }, [])

  useEffect(() => {
    setGlobalFilter(globalFilterValue.trim() || "")
  }, [globalFilterValue])

  /** Only show delete when the student created the interview themselves */
  const canDelete = (interview: MockInterviewType): boolean => {
    if (currentUserId == null) return false
    // Primary check: creator match
    if (interview.createdBy != null) {
      const creatorId =
        typeof interview.createdBy === "object"
          ? interview.createdBy?.id
          : interview.createdBy
      if (creatorId != null) {
        return String(creatorId) === currentUserId
      }
    }
    // Fallback: role === "Candidate" means it was self-created via the mock flow
    return interview.role === "Candidate"
  }
  const [confirmDialog, setConfirmDialog] = useState<{
  isOpen: boolean
  interviewId: string | null
  interviewTitle: string
}>({
  isOpen: false,
  interviewId: null,
  interviewTitle: "",
})
  const handleDelete = (interview: MockInterviewType) => {
  setConfirmDialog({
    isOpen: true,
    interviewId: interview.id,
    interviewTitle: interview.name,
  })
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

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || "Failed to delete interview")
    }

    setLocalData((prev) =>
      prev.filter((i) => i.id !== confirmDialog.interviewId)
    )

    toast.success("Interview deleted")

    setConfirmDialog({
      isOpen: false,
      interviewId: null,
      interviewTitle: "",
    })

  } catch (error) {
    toast.error(error instanceof Error ? error.message : "Failed to delete interview")
  } finally {
    setDeletingId(null)
  }
}
    const closeConfirmDialog = () => {
  setConfirmDialog({
    isOpen: false,
    interviewId: null,
    interviewTitle: "",
  })
}

  const columns: ColumnDef<MockInterviewType>[] = [
    {
      accessorKey: "id",
      header: () => null,
      cell: () => null,
      enableSorting: false,
      enableHiding: true,
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Name
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      cell: ({ row }) => <div className="capitalize">{row.getValue("name")}</div>,
      size: 100,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Created Date
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const dateA = new Date(rowA.getValue<string>("createdAt"))
        const dateB = new Date(rowB.getValue<string>("createdAt"))
        return dateA.getTime() - dateB.getTime()
      },
      cell: ({ row }) => (
        <div className="lowercase">
          {new Date(row.getValue<string>("createdAt")).toLocaleDateString()}
        </div>
      ),
      size: 100,
    },
    {
      accessorKey: "role",
      header: () => "Role",
      cell: ({ row }) => <div className="lowercase">{row.getValue("role")}</div>,
      size: 100,
    },
    {
      accessorKey: "interviewType",
      header: () => "Interview Type",
      cell: ({ row }) => <div className="lowercase">{row.getValue("interviewType")}</div>,
      size: 120,
    },
    {
      accessorKey: "difficultyLevel",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Difficulty Level
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      cell: ({ row }) => {
        const type: "Easy" | "Medium" | "Hard" = row.getValue("difficultyLevel")
        return (
          <div
            className={`flex rounded-4xl max-w-[120px] justify-center items-center text-center ${
              type === "Easy"
                ? "bg-[#46c6c2]"
                : type === "Medium"
                ? "bg-[#ffb700]"
                : "bg-[#f63737]"
            }`}
          >
            <span className="text-center p-2">{row.getValue("difficultyLevel")}</span>
          </div>
        )
      },
      enableSorting: true,
      size: 100,
      maxSize: 100,
    },
    {
      accessorKey: "isCompleted",
      header: () => "Status",
      cell: ({ row }) => {
        const status = row.getValue("isCompleted")
        const isInProgress = status === false || status == null
        if (isInProgress) {
          return (
            <div className="max-w-[160px]">
              <Link
                to={"/interview/" + row.getValue("id")}
                className="h-[38px] flex cursor-pointer py-4 px-4 rounded-full bg-[#1d243c] text-sm font-semibold text-center text-white hover:bg-black transition-colors duration-200"
              >
                <span className="relative flex items-center gap-2">
                  <span>Take Interview</span>
                  <span className="relative flex items-center size-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-200 opacity-75" />
                    <span className="relative inline-flex size-3 rounded-full bg-sky-400" />
                  </span>
                </span>
              </Link>
            </div>
          )
        }
        return (
          <div className="inline-flex items-center rounded-full bg-green-100 text-green-700 px-3 py-1 text-xs font-semibold border border-green-200">
            Submitted
          </div>
        )
      },
      maxSize: 100,
    },
    {
      // Delete action column — only renders a button when the student owns the interview
      id: "actions",
      header: () => null,
      cell: ({ row }) => {
        const interview = row.original
        if (!canDelete(interview)) return null
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(interview)}
            disabled={deletingId === interview.id}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
            title="Delete interview"
          >
            {deletingId === interview.id ? (
              <span className="text-xs">Deleting…</span>
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </Button>
        )
      },
      size: 50,
    },
  ]

  const table = useReactTable({
    columns,
    data: localData,
    state: { sorting, globalFilter, pagination },
    initialState: { columnVisibility: { id: false } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
  })

  return (
    <div className="space-y-4 bg-white dark:bg-gray-800 min-h-[465px] flex flex-col justify-between px-10 py-4 rounded-4xl z-50 border border-gray-200 dark:border-gray-700">
      {query.isLoading || query.isFetching ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader />
        </div>
      ) : query.isError ? (
        <div className="flex justify-center items-center min-h-[400px] text-red-600 dark:text-red-400">
          Failed to load interviews. Please refresh.
        </div>
      ) : localData.length === 0 ? (
        <div className="flex justify-center items-center min-h-[400px] text-gray-600 dark:text-gray-300">
          No interviews available yet.
        </div>
      ) : (
        <>
          <Table className="w-full h-full overflow-auto">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      className="p-2 bg-transparent text-left border-b-2 border-gray-400 dark:border-gray-600 border-dotted text-gray-900 dark:text-white"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="h-full">
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  className="p-4 border-none rounded-[45px] hover:bg-[#e7e9fb] dark:hover:bg-gray-700"
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell, i) => {
                    const isFirst = i === 0
                    const isLast = i === row.getVisibleCells().length - 1
                    return (
                      <TableCell
                        key={cell.id}
                        style={{ width: cell.column.getSize() }}
                        className={`p-4 text-gray-900 dark:text-white ${
                          isFirst ? "rounded-l-[45px]" : ""
                        } ${isLast ? "rounded-r-[45px]" : ""}`}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount().toLocaleString()}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
      <ConfirmationDialog
  isOpen={confirmDialog.isOpen}
  onClose={closeConfirmDialog}
  onConfirm={confirmDelete}
  title="Delete Interview"
  description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"? This cannot be undone.`}
  confirmText="Delete"
  isLoading={deletingId === confirmDialog.interviewId}
/>
    </div>
  )
}
export default MockInterviewTable
