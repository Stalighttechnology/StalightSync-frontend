"use client";

import React, { useEffect, useState } from "react";
import { 
  ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, Briefcase, 
  Calendar, CheckCircle2, ChevronRight, Clock, FileText, 
  MessageSquare, Search, Trash2, Trophy, User 
} from "lucide-react";
import { 
  ColumnDef, PaginationState, SortingState, flexRender, 
  getCoreRowModel, getFilteredRowModel, getPaginationRowModel, 
  getSortedRowModel, useReactTable 
} from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { apiFetch, getCurrentUser } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchInterviewHistory } from "@/hooks/react-query/functions";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import Loader from "@/components/ui/loader";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type InterviewHistoryType = {
  id: string;
  name: string;
  createdAt: Date;
  role: string;
  interviewType: string;
  difficultyLevel: string;
  feedBack: string | null;
  totalScore?: number | null;
  createdBy?: string | number | { id?: string | number | null } | null;
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function FeedBackDialog({ feedBack, interviewtitle }: { feedBack: string | null, interviewtitle: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300">View</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{interviewtitle}</DialogTitle>
                    <DialogDescription className="mt-4 text-gray-600 whitespace-pre-line">
                        {feedBack || "No feedback available for this interview."}
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}

function InterviewHistoryTable({ globalFilterValue, query }: { globalFilterValue: string, query: any }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [localData, setLocalData] = useState<InterviewHistoryType[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    interviewId: string | null;
    interviewTitle: string;
  }>({
    isOpen: false,
    interviewId: null,
    interviewTitle: "",
  });

  useEffect(() => {
    if (query.data) setLocalData(query.data);
  }, [query.data]);

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user?.id != null) setCurrentUserId(String(user.id));
    });
  }, []);

  useEffect(() => {
    setGlobalFilter(globalFilterValue.trim() || "");
  }, [globalFilterValue]);

  const canDelete = (interview: InterviewHistoryType): boolean => {
    if (currentUserId == null) return false;
    if (interview.createdBy != null) {
      const creatorId = typeof interview.createdBy === "object" ? interview.createdBy?.id : interview.createdBy;
      if (creatorId != null) return String(creatorId) === currentUserId;
    }
    return interview.role === "Candidate";
  };

  const handleDelete = (interview: InterviewHistoryType) => {
    setConfirmDialog({
      isOpen: true,
      interviewId: interview.id,
      interviewTitle: interview.name,
    });
  };

  const confirmDelete = async () => {
    if (!confirmDialog.interviewId) return;

    try {
      setDeletingId(confirmDialog.interviewId);
      const res = await apiFetch("/admin/interviews/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interviewId: confirmDialog.interviewId }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to delete interview");
      }

      setLocalData((prev) => prev.filter((i) => i.id !== confirmDialog.interviewId));
      toast.success("Interview deleted");
      setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: "" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete interview");
    } finally {
      setDeletingId(null);
    }
  };

  const columns: ColumnDef<InterviewHistoryType>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="hover:bg-transparent">
          Name <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium text-gray-900">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => <div>{new Date(row.getValue<Date>("createdAt")).toLocaleDateString()}</div>,
    },
    {
      accessorKey: "interviewType",
      header: "Type",
      cell: ({ row }) => <Badge variant="secondary" className="capitalize">{row.getValue("interviewType")}</Badge>,
    },
    {
      accessorKey: "difficultyLevel",
      header: "Difficulty",
      cell: ({ row }) => {
        const diff = String(row.getValue("difficultyLevel"));
        return (
          <Badge className={
            diff === "Easy" ? "bg-green-100 text-green-700" :
            diff === "Medium" ? "bg-amber-100 text-amber-700" :
            "bg-red-100 text-red-700"
          }>
            {diff}
          </Badge>
        );
      },
    },
    {
      accessorKey: "totalScore",
      header: "Score",
      cell: ({ row }) => {
        const score = row.getValue<number>("totalScore");
        return <div className="font-bold text-[#6C3EF4]">{score != null ? `${score}%` : "N/A"}</div>;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <FeedBackDialog feedBack={row.original.feedBack} interviewtitle={row.original.name} />
          {canDelete(row.original) && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => handleDelete(row.original)}
              disabled={deletingId === row.original.id}
              className="text-gray-400 hover:text-red-500"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data: localData,
    columns,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onPaginationChange: setPagination,
    state: { sorting, globalFilter, pagination },
  });

  return (
    <div className="w-full">
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-gray-50/50 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">No interviews found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      <div className="flex items-center justify-between mt-4 px-2">
        <div className="text-sm text-gray-500">
          Showing {table.getRowModel().rows.length} of {localData.length} interviews
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</Button>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Delete Interview History"
        description={`Are you sure you want to delete the record for "${confirmDialog.interviewTitle}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
}

const InterviewHistory = () => {
  const [filter, setFilter] = useState("");
  const historyQuery = useQuery({
    queryKey: [QueryKeys.fetch_interview_history],
    queryFn: FetchInterviewHistory,
  });

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 p-4 md:p-8 bg-white min-h-screen rounded-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white border border-gray-200 p-6 md:p-8 rounded-2xl shadow-sm">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold text-gray-900">Interview History</h1>
          <p className="text-gray-500 text-sm md:text-base">Track your performance and review feedback from previous sessions.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Search interviews..." 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)} 
            className="pl-10 h-11 border-gray-200 rounded-xl focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] bg-[#F5F6FA]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-2xl border-gray-200 shadow-sm p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
            <Trophy className="w-7 h-7 text-indigo-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Score</p>
            <h3 className="text-2xl font-bold text-gray-900">{historyQuery.data?.length ? Math.round(historyQuery.data.reduce((acc: number, cur: any) => acc + (cur.totalScore || 0), 0) / historyQuery.data.length) : 0}%</h3>
          </div>
        </Card>
        <Card className="rounded-2xl border-gray-200 shadow-sm p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Completed</p>
            <h3 className="text-2xl font-bold text-gray-900">{historyQuery.data?.length || 0} Sessions</h3>
          </div>
        </Card>
        <Card className="rounded-2xl border-gray-200 shadow-sm p-6 flex items-center gap-5">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100">
            <Clock className="w-7 h-7 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Time</p>
            <h3 className="text-2xl font-bold text-gray-900">{historyQuery.data?.length ? historyQuery.data.length * 45 : 0} Mins</h3>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold px-2">Detailed Records</h2>
        {historyQuery.isLoading ? <Loader /> : <InterviewHistoryTable globalFilterValue={filter} query={historyQuery} />}
      </div>
    </div>
  );
};

export default InterviewHistory;
