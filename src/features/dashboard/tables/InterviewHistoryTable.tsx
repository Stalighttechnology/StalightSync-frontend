import {
  SortingState,
  PaginationState,
  useReactTable,
  getFilteredRowModel,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  ColumnDef,
  flexRender,
} from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import ConfirmationDialog from "@/components/ui/confirmation-dialog"
import {
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Table,
} from "@/components/ui/table"
import Loader from "@/components/ui/loader"
import { useEffect, useState } from "react"
import { ArrowUp, ArrowDown, ArrowUpDown, Trash2 } from "lucide-react"
import { FeedBackDialog } from "@/features/dashboard/components/FeedbackDialog"
import { UseQueryResult } from "@tanstack/react-query"
import { apiFetch, getCurrentUser } from "@/lib/api"
import { toast } from "sonner"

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

type InterviewHistoryTableProps = {
  globalFilterValue: string
  query: UseQueryResult<any, Error>
}

export function InterviewHistoryTable({ globalFilterValue, query }: InterviewHistoryTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  // Local copy so deleted rows vanish instantly without a refetch
  const [localData, setLocalData] = useState<InterviewHistoryType[]>([])

  useEffect(() => {
    if (query.data) setLocalData(query.data)
  }, [query.data])

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user?.id != null) setCurrentUserId(String(user.id))
    })
  }, [])

  useEffect(() => {
    setGlobalFilter(globalFilterValue.trim() || "")
  }, [globalFilterValue])

  /** Only allow deletion if the student created the interview themselves */
  const canDelete = (interview: InterviewHistoryType): boolean => {
    if (currentUserId == null) return false
    if (interview.createdBy != null) {
      const creatorId =
        typeof interview.createdBy === "object"
          ? interview.createdBy?.id
          : interview.createdBy
      if (creatorId != null) {
        return String(creatorId) === currentUserId
      }
    }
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
  const handleDelete = (interview: InterviewHistoryType) => {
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

  const columns: ColumnDef<InterviewHistoryType>[] = [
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
            Completed Date
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      enableSorting: true,
      cell: ({ row }) => (
        <div className="lowercase">
          {new Date(row.getValue<Date>("createdAt")).toLocaleDateString()}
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
      accessorKey: "totalScore",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Score
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      enableSorting: true,
      cell: ({ row }) => {
        const score = row.getValue<number | null>("totalScore")
        return <span>{typeof score === "number" && Number.isFinite(score) ? `${Math.round(score)}/100` : "---"}</span>
      },
      size: 80,
    },
    
    {
      // Delete column — only visible for student-created (mock) interviews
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
      {query.isFetching ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader />
        </div>
      ) : query.isError ? (
        <div className="flex justify-center items-center min-h-[400px] text-red-600 dark:text-red-400">
          Failed to load interview history. Please refresh.
        </div>
      ) : localData.length === 0 ? (
        <div className="flex justify-center items-center min-h-[400px] text-gray-600 dark:text-gray-300">
          No submitted interviews yet.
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
                      className="p-2 bg-transparent text-left border-b-2 border-gray-400 border-dotted"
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
                  className="p-4 border-none rounded-[45px] hover:bg-[#e7e9fb]"
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell, i) => {
                    const isFirst = i === 0
                    const isLast = i === row.getVisibleCells().length - 1
                    return (
                      <TableCell
                        key={cell.id}
                        style={{ width: cell.column.getSize() }}
                        className={`p-4 ${isFirst ? "rounded-l-[45px]" : ""} ${
                          isLast ? "rounded-r-[45px]" : ""
                        }`}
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
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount().toLocaleString()}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300"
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
