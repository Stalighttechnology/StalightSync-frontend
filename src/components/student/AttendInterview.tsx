"use client";

import React, { useEffect, useState } from "react";
import { 
  ArrowDown, ArrowUp, ArrowUpDown, Briefcase, 
  CheckCircle2, Clock, Info, Play, Plus, Search, 
  Shield, Sparkles, Trash2, Zap 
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
import { apiFetch, authenticatedFetch, getCurrentUser } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchMockInterviews } from "@/hooks/react-query/functions";
import { Link, useNavigate } from "react-router-dom";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import Loader from "@/components/ui/loader";
import InterviewCall from '@/components/student/interview/interview-call';

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

type MockInterviewType = {
  id: string;
  name: string;
  createdAt: string;
  role: string;
  interviewType: string;
  difficultyLevel: string;
  isCompleted: boolean;
  createdBy?: any;
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS: SETUP
// ─────────────────────────────────────────────────────────────────────────────

const topics = ['Java', 'Python', 'SQL', 'System Design', 'Softskills', 'PowerBI'];
const difficulties = ['Easy', 'Medium', 'Hard', 'Mixed'];
const durations = [15, 30, 45, 60];

function MockInterviewSetup({ onStart }: { onStart: () => void }) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Java']);
  const [difficulty, setDifficulty] = useState('Medium');
  const [duration, setDuration] = useState(30);
  const [isStarting, setIsStarting] = useState(false);
  const [apiKeyMasked, setApiKeyMasked] = useState<string | null>(null);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [interviewData, setInterviewData] = useState<any>(null);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) => (prev.includes(topic) ? prev.filter((x) => x !== topic) : [...prev, topic]));
  };

  const fetchKeyStatus = async () => {
    const res = await apiFetch('/profile/gemini-key/');
    if (res.ok) {
      const data = await res.json();
      setApiKeyMasked(data.masked || null);
      return data.has_key;
    }
    return false;
  };

  const saveKey = async () => {
    try {
      const res = await apiFetch('/profile/gemini-key/set/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gemini_key: keyInput }),
      });
      if (res.ok) {
        await fetchKeyStatus();
        setApiKeyModalOpen(false);
        toast.success("API Key saved");
      }
    } catch (error) {
      console.error('saveKey error', error);
    }
  };

  const handleStart = async () => {
    setIsStarting(true);
    try {
      const has = await fetchKeyStatus();
      if (!has) {
        setApiKeyModalOpen(true);
        setIsStarting(false);
        return;
      }

      const ques = selectedTopics.map((topic, i) => `${i + 1}. Ask about ${topic} (${difficulty})`).join('\n');

      const interData = {
        id: 'mock-session',
        questions: ques,
        startInterview: true,
        apiKey: '',
        topics: selectedTopics,
        difficulty,
        duration,
        noOfQuestions: Math.max(selectedTopics.length * 2, 5),
        role: 'Candidate',
        name: `Mock Interview - ${selectedTopics.join(', ') || 'General'}`,
      };

      const fullRes = await apiFetch('/profile/gemini-key/?full=1');
      let fullKey = '';
      if (fullRes.ok) {
        const fullData = await fullRes.json();
        fullKey = fullData.full_key || '';
      }

      interData.apiKey = fullKey;
      setInterviewData(interData);
      setIsRunning(true);
      setIsStarting(false);
    } catch (error) {
      console.error('handleStart error', error);
      setIsStarting(false);
    }
  };

  if (isRunning && interviewData) {
    return (
      <div className="fixed inset-0 z-[100] bg-white overflow-y-auto">
        <InterviewCall InterViewData={interviewData} startInterview={true} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="rounded-2xl border-gray-200 shadow-sm">
        <CardHeader><CardTitle className="text-lg">Select Topics</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <Button 
                key={topic} 
                variant={selectedTopics.includes(topic) ? "default" : "outline"}
                onClick={() => toggleTopic(topic)}
                className={selectedTopics.includes(topic) ? "bg-[#6C3EF4] hover:bg-[#5A32D6]" : "border-gray-200"}
              >
                {topic}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-gray-200 shadow-sm">
        <CardHeader><CardTitle className="text-lg">Interview Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Difficulty Level</label>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] outline-none"
            >
              {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Duration (Minutes)</label>
            <select 
              value={duration} 
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="w-full h-10 px-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] outline-none"
            >
              {durations.map(d => <option key={d} value={d}>{d} minutes</option>)}
            </select>
          </div>
          <div className="pt-4 flex gap-3">
            <Button onClick={handleStart} disabled={isStarting} className="flex-1 bg-[#6C3EF4] hover:bg-[#5A32D6]">
              {isStarting ? "Initializing..." : "Start Interview"}
            </Button>
            <Button variant="outline" onClick={() => setApiKeyModalOpen(true)} className="border-gray-200">
              API Key
            </Button>
          </div>
        </CardContent>
      </Card>

      {apiKeyModalOpen && (
        <Dialog open={apiKeyModalOpen} onOpenChange={setApiKeyModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Gemini API Key Setup</DialogTitle>
              <DialogDescription>
                Provide your Gemini API key to enable the AI interview session. 
                {apiKeyMasked && <div className="mt-2 text-[#6C3EF4] font-medium">Current Key: {apiKeyMasked}</div>}
              </DialogDescription>
            </DialogHeader>
            <Input 
              placeholder="Paste your API key here..." 
              value={keyInput} 
              onChange={(e) => setKeyInput(e.target.value)}
              className="mt-4"
            />
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={() => setApiKeyModalOpen(false)}>Cancel</Button>
              <Button onClick={saveKey} className="bg-[#6C3EF4] hover:bg-[#5A32D6]">Save Key</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS: TABLE
// ─────────────────────────────────────────────────────────────────────────────

function MockInterviewTable({ query }: { query: any }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [localData, setLocalData] = useState<MockInterviewType[]>([]);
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

  const canDelete = (interview: MockInterviewType): boolean => {
    if (currentUserId == null) return false;
    if (interview.createdBy != null) {
      const creatorId = typeof interview.createdBy === "object" ? interview.createdBy?.id : interview.createdBy;
      if (creatorId != null) return String(creatorId) === currentUserId;
    }
    return interview.role === "Candidate";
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
      if (!res.ok) throw new Error("Failed to delete interview");
      setLocalData(prev => prev.filter(i => i.id !== confirmDialog.interviewId));
      toast.success("Interview record removed");
      setConfirmDialog({ isOpen: false, interviewId: null, interviewTitle: "" });
    } catch (error) {
      toast.error("Error deleting interview");
    } finally {
      setDeletingId(null);
    }
  };

  const columns: ColumnDef<MockInterviewType>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Name <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium text-[#1F2937]">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => <div>{new Date(row.getValue<string>("createdAt")).toLocaleDateString()}</div>,
    },
    {
      accessorKey: "difficultyLevel",
      header: "Difficulty",
      cell: ({ row }) => {
        const diff = String(row.getValue("difficultyLevel"));
        return (
          <Badge className={
            diff === "Easy" ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
            diff === "Medium" ? "bg-amber-100 text-amber-700 border-amber-200" :
            "bg-red-100 text-red-700 border-red-200"
          }>
            {diff}
          </Badge>
        );
      },
    },
    {
      accessorKey: "isCompleted",
      header: "Status",
      cell: ({ row }) => {
        const isCompleted = row.getValue("isCompleted");
        if (!isCompleted) {
          return (
            <Link to={`/interview/${row.original.id}`}>
              <Button size="sm" className="bg-[#1d243c] hover:bg-black text-xs h-8 rounded-full flex items-center gap-2">
                Take Interview <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
              </Button>
            </Link>
          );
        }
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>;
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        if (!canDelete(row.original)) return null;
        return (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setConfirmDialog({ isOpen: true, interviewId: row.original.id, interviewTitle: row.original.name })}
            disabled={deletingId === row.original.id}
            className="text-gray-400 hover:text-red-500"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        );
      },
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
    state: { sorting, pagination },
  });

  return (
    <div className="w-full">
      <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-[#F5F6FA]">
            {table.getHeaderGroups().map(group => (
              <TableRow key={group.id}>
                {group.headers.map(header => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow key={row.id} className="hover:bg-gray-50/50 transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">No interview records found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between mt-4 px-2">
        <div className="text-sm text-gray-500">Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Prev</Button>
          <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</Button>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDelete}
        title="Delete Interview Record"
        description={`This will permanently delete the session for "${confirmDialog.interviewTitle}".`}
        variant="danger"
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────

const AttendInterview = () => {
  const [showSetup, setShowSetup] = useState(false);
  const [filter, setFilter] = useState("");
  const queryClient = useQueryClient();

  const queryResult = useQuery({
    queryKey: [QueryKeys.fetch_interview],
    queryFn: FetchMockInterviews,
    refetchOnMount: true,
  });

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 p-4 md:p-8 bg-white min-h-screen rounded-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white border border-gray-200 p-6 md:p-8 rounded-2xl shadow-sm">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold text-gray-900">Attend Interview</h1>
          <p className="text-gray-500">Practice with our AI-powered mock interviews to sharpen your skills.</p>
        </div>
        <Button 
          onClick={() => setShowSetup(!showSetup)} 
          className="bg-[#6C3EF4] hover:bg-[#5A32D6] px-6 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-purple-100"
        >
          {showSetup ? <Info className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showSetup ? "View Active Interviews" : "Start New Mock Interview"}
        </Button>
      </div>

      {showSetup ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-2 px-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-2xl font-bold">Configure Your Session</h2>
          </div>
          <MockInterviewSetup onStart={() => setShowSetup(false)} />
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-bold">Active & Recent Sessions</h2>
          </div>
          {queryResult.isLoading ? (
            <div className="flex justify-center py-20"><Loader /></div>
          ) : (
            <MockInterviewTable query={queryResult} />
          )}
        </div>
      )}

      {/* Placement Status Highlight */}
      <Card className="bg-gradient-to-br from-[#1d243c] to-[#2d3654] text-white rounded-2xl border-none shadow-xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Briefcase className="w-32 h-32" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-bold mb-2">Ready for the real deal?</h3>
            <p className="text-indigo-200 max-w-md">Once you've practiced enough, you can browse available jobs and apply directly from the Jobs tab.</p>
          </div>
          <Link to="/dashboard?tab=jobs">
            <Button className="bg-white text-[#1d243c] hover:bg-indigo-50 px-8 py-3 rounded-xl font-bold">
              Explore Job Board
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default AttendInterview;
