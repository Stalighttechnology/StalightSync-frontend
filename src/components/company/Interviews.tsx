// src/pages/company/Interviews.tsx
"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { API } from "@/lib/api";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { TableRowsSkeleton } from "@/components/common/PageSkeletons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Calendar, Clock, MapPin, MessageSquare,
  Users, Send, CheckCircle2, Star, Mail, Search, Building2, ChevronDown,
  Award, X, Info, CheckCircle, XCircle, AlertCircle, CalendarDays, DollarSign, FilterX, Loader2
} from "lucide-react";
import { AdminPagination } from "@/components/common/AdminPagination";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import Swal from "sweetalert2";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { DateTimePicker, DatePicker } from "@/components/ui/date-time-picker";

interface Application {
  id: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  status: string;
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
  job_title?: string;
  auto_closed_reason?: string;
  offer_released_at?: string;
  offer_accepted_at?: string;
  offer_declined_at?: string;
  offer_expired_at?: string;
  offer_letter_url?: string;
  offer_ctc?: string;
  offer_location?: string;
  offer_joining_date?: string;
  offer_expiry_date?: string;
  offer_status?: string;
  offer_viewed_at?: string;
  offer_logs?: any[];
}

interface InterviewForm {
  date: string;
  time: string;
  location: string;
  message: string;
}

const EMPTY_FORM: InterviewForm = { date: "", time: "", location: "", message: "" };

const normalizeDateForInput = (value: string | null) => {
  if (!value) return "";
  return value.includes("T") ? value.split("T")[0] : value;
};

const normalizeTimeForInput = (value: string | null) => {
  if (!value) return "";
  return value.length >= 5 ? value.slice(0, 5) : value;
};

const formatInterviewDate = (value: string | null) => {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString();
};

function SearchableFilterDropdown({ items, value, onChange, placeholder, searchPlaceholder, align = "left" }: { items: string[], value: string, onChange: (val: string) => void, placeholder: string, searchPlaceholder: string, align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const dropdownId = useRef(Math.random().toString());

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    const handleCloseOthers = (e: any) => {
      if (e.detail?.id !== dropdownId.current) {
        setOpen(prev => {
          if (prev) setSearch("");
          return false;
        });
      }
    };
    document.addEventListener("mousedown", handleClickOutside, true);
    window.addEventListener("closeOtherDropdowns", handleCloseOthers);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
      window.removeEventListener("closeOtherDropdowns", handleCloseOthers);
    };
  }, []);

  const filteredItems = items.filter(item => item.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          const newOpen = !open;
          setOpen(newOpen);
          if (newOpen) {
            window.dispatchEvent(new CustomEvent("closeOtherDropdowns", { detail: { id: dropdownId.current } }));
          }
        }}
        className="h-10 w-full flex items-center justify-between rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all text-left dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <span className="truncate mr-2 font-medium">
          {value === "all" ? placeholder : value}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className={`absolute z-50 mt-2 w-[280px] rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden dark:bg-slate-800 dark:border-slate-700 ${align === "right" ? "right-0 lg:right-auto lg:left-0" : "left-0"}`}>
          <div className="p-2 border-b border-gray-100 dark:border-slate-700 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 text-gray-800 dark:text-slate-200 outline-none text-sm pl-8 pr-3 py-2 rounded-lg focus:ring-2 focus:ring-violet-300 transition-all placeholder:text-gray-400"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1.5 custom-scrollbar">
            <button
              onClick={() => { onChange("all"); setOpen(false); setSearch(""); }}
              className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 dark:hover:bg-violet-900/50 hover:text-violet-700 dark:hover:text-violet-300 transition-colors ${value === "all" ? "bg-primary/10 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 font-semibold" : "text-gray-700 dark:text-slate-300 font-medium"}`}
            >
              {placeholder}
            </button>
            {filteredItems.length === 0 ? (
              <div className="p-4 text-center text-sm text-gray-500">No items found</div>
            ) : (
              filteredItems.map((item, i) => (
                <button
                  key={i}
                  title={item}
                  onClick={() => { onChange(item); setOpen(false); setSearch(""); }}
                  className={`w-full text-left px-3 py-2.5 text-sm rounded-lg hover:bg-primary/10 dark:hover:bg-violet-900/50 hover:text-violet-700 dark:hover:text-violet-300 transition-colors truncate block ${value === item ? "bg-primary/10 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 font-semibold" : "text-gray-700 dark:text-slate-300 font-medium"}`}
                >
                  {item}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CompanyInterviews() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [selectedOfferApp, setSelectedOfferApp] = useState<Application | null>(null);
  const [offerApp, setOfferApp] = useState<Application | null>(null);
  const [offerForm, setOfferForm] = useState({ offer_ctc: "", offer_location: "", offer_joining_date: "", offer_expiry_date: "" });
  const [offerFile, setOfferFile] = useState<File | null>(null);
  const [sendingOffer, setSendingOffer] = useState(false);
  const [confirmOfferOpen, setConfirmOfferOpen] = useState(false);
  const [extendingExpiry, setExtendingExpiry] = useState(false);
  const [newExpiryDate, setNewExpiryDate] = useState("");
  const [form, setForm] = useState<InterviewForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [jobFilter, setJobFilter] = useState("all");
  const [orgFilter, setOrgFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const fetchApplications = () => {
    return API.get("/company/applications/")
      .then((res) => {
        const all: Application[] = res.data.applications || [];
        setApplications(all.filter((a) => a.status !== "applied"));
      });
  };

  useEffect(() => {
    fetchApplications()
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  }, []);

  const openScheduleModal = (app: Application) => {
    setSelectedApp(app);
    setForm({
      date: normalizeDateForInput(app.interview_date),
      time: normalizeTimeForInput(app.interview_time),
      location: app.interview_location || "",
      message: app.interview_message || "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    if (!form.date || !form.time || !form.location) {
      toast.error("Date, time, and location are required");
      return;
    }

    const selectedDateTime = new Date(`${form.date}T${form.time}`);
    if (selectedDateTime < new Date()) {
      toast.error("Interview cannot be scheduled in the past");
      return;
    }

    setSubmitting(true);
    try {
      await API.post(`/job-applications/${selectedApp.id}/interview/`, form);
      toast.success("Interview details sent!");
      setApplications((prev) =>
        prev.map((a) =>
          a.id === selectedApp.id
            ? { ...a, status: "interview_scheduled", interview_date: form.date, interview_time: form.time, interview_location: form.location, interview_message: form.message }
            : a
        )
      );
      setSelectedApp(null);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to send interview details");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await API.post(`/job-applications/${id}/status/`, { status });
      toast.success(`Candidate status updated to ${status}`);
      setApplications((prev) => prev.map((a) => a.id === id ? { ...a, status: status as any } : a));
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to update status");
    }
  };

  const sendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerApp) return;

    if (!offerForm.offer_ctc || !offerForm.offer_location || !offerForm.offer_joining_date || !offerForm.offer_expiry_date) {
      toast.error("Please fill all required offer fields.");
      return;
    }

    setConfirmOfferOpen(true);
  };

  const executeSendOffer = async () => {
    if (!offerApp) return;
    setSendingOffer(true);
    try {
      const formData = new FormData();
      formData.append("offer_ctc", offerForm.offer_ctc);
      formData.append("offer_location", offerForm.offer_location);
      formData.append("offer_joining_date", offerForm.offer_joining_date);
      formData.append("offer_expiry_date", offerForm.offer_expiry_date);
      if (offerFile) {
        formData.append("offer_letter", offerFile);
      }

      await API.post(`/company/job-applications/${offerApp.id}/offer/`, formData);
      toast.success("Offer released successfully!");
      await fetchApplications();
      setConfirmOfferOpen(false);
      setOfferApp(null);
      setOfferForm({ offer_ctc: "", offer_location: "", offer_joining_date: "", offer_expiry_date: "" });
      setOfferFile(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to release offer");
    } finally {
      setSendingOffer(false);
    }
  };

  const handleRevokeOffer = async (appId: number) => {
    try {
      const result = await Swal.fire({
        title: 'Revoke Offer?',
        text: "Are you sure you want to REVOKE this offer? The candidate will no longer be able to accept it.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Revoke it!'
      });
      if (!result.isConfirmed) return;

      await API.post(`/job-applications/${appId}/status/`, { status: 'offer_revoked' });
      toast.success("Offer revoked successfully");
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: 'offer_revoked', offer_status: 'revoked' } : a));
      setSelectedOfferApp(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to revoke offer");
    }
  };

  const handleExtendExpiry = async (appId: number) => {
    if (!newExpiryDate) {
      toast.error("Please select a new expiry date");
      return;
    }
    setExtendingExpiry(true);
    try {
      const res = await API.post(`/company/job-applications/${appId}/extend-offer/`, { offer_expiry_date: newExpiryDate });
      toast.success("Offer expiry date extended successfully!");
      setApplications(prev => prev.map(a => a.id === appId ? { 
        ...a, 
        offer_expiry_date: res.data.offer_expiry_date, 
        status: res.data.status,
        offer_status: res.data.status === 'offer_released' ? 'released' : a.offer_status
      } : a));
      setNewExpiryDate("");
      setSelectedOfferApp(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to extend expiry");
    } finally {
      setExtendingExpiry(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery, jobFilter, orgFilter, statusFilter]);

  const uniqueOrgs = Array.from(new Set(applications.map((app: any) => app.student?.organization_name).filter(Boolean)));
  const uniqueJobs = Array.from(new Set(applications.map((app: any) => app.job_title).filter(Boolean)));

  const filteredApps = applications.filter((app: any) => {
    const studentName = app.student_name || app.student?.student_name || "";
    const studentEmail = app.student_email || app.student?.email || app.student?.student_email || "";
    const orgName = app.student?.organization_name || "";
    const jobTitle = app.job_title || "";

    const matchesSearch = !debouncedSearchQuery ||
      studentName.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      studentEmail.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

    const matchesJob = jobFilter === "all" || jobTitle === jobFilter;
    const matchesOrg = orgFilter === "all" || orgName === orgFilter;
    const matchesStatus = statusFilter === "all" || (statusFilter === "offer" ? app.status.startsWith("offer_") : app.status === statusFilter);

    return matchesSearch && matchesJob && matchesOrg && matchesStatus;
  });

  const totalPages = Math.ceil(filteredApps.length / pageSize) || 1;
  const paginatedApps = filteredApps.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="w-full space-y-6">

      {/* Global Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Schedule Interviews</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Send interview details to shortlisted and selected candidates
          </p>
        </div>
        {applications.length > 0 && (
          <Badge variant="outline" className="text-xs font-semibold px-3 py-1.5 rounded-full w-fit">
            {applications.length} eligible candidate{applications.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Filters */}
      <Card className="overflow-visible">
        <CardContent className="p-4">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                className="pl-10 h-10 w-full rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 xl:flex xl:flex-row xl:items-center gap-3 shrink-0">
              {uniqueJobs.length > 0 && (
                <div className="w-full xl:w-[175px]">
                  <SearchableFilterDropdown
                    items={uniqueJobs}
                    value={jobFilter}
                    onChange={setJobFilter}
                    placeholder="All Jobs"
                    searchPlaceholder="Search jobs..."
                    align="right"
                  />
                </div>
              )}
              {uniqueOrgs.length > 0 && (
                <div className="w-full xl:w-[180px]">
                  <SearchableFilterDropdown
                    items={uniqueOrgs}
                    value={orgFilter}
                    onChange={setOrgFilter}
                    placeholder="All Organizations"
                    searchPlaceholder="Search organizations..."
                  />
                </div>
              )}
              <div className="w-full xl:w-[165px]">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="!h-10 w-full px-3 rounded-xl text-sm font-medium">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="shortlisted">Shortlisted</SelectItem>
                    <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                    <SelectItem value="selected">Selected</SelectItem>
                    <SelectItem value="offer">Offer Status</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="auto_closed">Auto Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(searchQuery || jobFilter !== "all" || orgFilter !== "all" || statusFilter !== "all") && (
              <Button
                size="sm"
                className="h-10 gap-1.5 rounded-xl px-4 font-semibold text-xs shrink-0 shadow-sm w-full xl:w-auto"
                onClick={() => {
                  setSearchQuery("");
                  setJobFilter("all");
                  setOrgFilter("all");
                  setStatusFilter("all");
                  setPage(1);
                }}
              >
                <FilterX className="w-3.5 h-3.5" /> Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Candidate List */}
      {loading ? (
        <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <TableRowsSkeleton rows={5} />
          </CardContent>
        </Card>
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
          <Users className="w-10 h-10 mb-3 opacity-40" />
          <p className="text-sm font-semibold text-foreground">No eligible candidates yet</p>
          <p className="text-xs mt-1">Shortlist or select candidates from the Applicants page first</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
          <Search className="w-10 h-10 mb-3 opacity-40" />
          <p className="text-sm font-semibold text-foreground">No candidates matched your search</p>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-border flex flex-row items-center justify-between py-4 space-y-0">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Candidate Schedule
            </CardTitle>
            <Badge variant="outline" className="text-xs font-semibold rounded-full">
              {filteredApps.length} results
            </Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {paginatedApps.map((app) => {
                const student = (app as any).student;
                const studentName = app.student_name || student?.student_name || "Unknown Student";
                const orgName = student?.organization_name;

                return (
                  <div
                    key={app.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 hover:bg-muted/30 transition-colors gap-4"
                  >
                    {/* Left */}
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {studentName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="font-bold text-foreground text-sm truncate">{studentName}</p>
                        <div className="text-xs text-muted-foreground flex items-center gap-x-2 gap-y-0.5 flex-wrap">
                          {app.job_title && (
                            <span className="font-medium text-foreground/80">{app.job_title}</span>
                          )}
                          {app.job_title && orgName && (
                            <span className="text-border">•</span>
                          )}
                          {orgName && (
                            <span className="flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                              <span className="truncate max-w-[180px]">{orgName}</span>
                            </span>
                          )}
                        </div>
                        {app.status === "auto_closed" && app.auto_closed_reason && (
                          <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                            Reason: {app.auto_closed_reason}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right */}
                    <div className="flex flex-wrap items-center sm:justify-end gap-2 flex-shrink-0">
                      {app.status === "shortlisted" && (
                        <>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-purple-50 text-primary border-purple-200 dark:bg-purple-950/30 dark:border-purple-800/40">
                            Shortlisted
                          </span>
                          <Button
                            size="sm"
                            className="h-8 px-3 rounded-lg font-semibold shadow-sm text-xs flex items-center gap-1.5"
                            onClick={() => openScheduleModal(app)}
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            Schedule Interview
                          </Button>
                        </>
                      )}

                      {app.status === "interview_scheduled" && (
                        <>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800/40">
                            Interview Scheduled
                          </span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-xs px-3 rounded-lg flex items-center gap-1.5 font-semibold"
                              >
                                Manage <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
                              <DropdownMenuItem onClick={() => openScheduleModal(app)} className="cursor-pointer">
                                Reschedule Interview
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateStatus(app.id, "selected")} className="cursor-pointer text-emerald-600 focus:text-emerald-700 focus:bg-emerald-50">
                                Select Candidate
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateStatus(app.id, "rejected")} className="cursor-pointer text-red-600 focus:text-red-700 focus:bg-red-50">
                                Reject Candidate
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </>
                      )}

                      {app.status === "selected" && (
                        <>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Selected
                          </span>
                          <Button
                            size="sm"
                            className="h-8 px-3 rounded-lg font-semibold shadow-sm text-xs flex items-center gap-1.5"
                            onClick={() => {
                              setOfferApp(app);
                              setOfferForm({ offer_ctc: "", offer_location: "", offer_joining_date: "", offer_expiry_date: "" });
                              setOfferFile(null);
                            }}
                          >
                            <Send className="w-3.5 h-3.5" />
                            Release Offer
                          </Button>
                        </>
                      )}

                      {app.status === "offer_released" && (
                        <>
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800/40">
                            Offer Released
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 text-xs px-3 rounded-lg font-semibold"
                            onClick={() => setSelectedOfferApp(app)}
                          >
                            View Offer
                          </Button>
                        </>
                      )}

                      {app.status === "offer_accepted" && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40">
                          Offer Accepted
                        </span>
                      )}

                      {app.status === "offer_declined" && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-red-50 text-red-600 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800/40">
                          Offer Declined
                        </span>
                      )}

                      {app.status === "rejected" && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-red-50 text-red-600 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800/40">
                          Rejected
                        </span>
                      )}

                      {app.status === "auto_closed" && (
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold border bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40">
                          Auto Closed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
          {filteredApps.length > 0 && (
            <CardFooter className="p-0">
              <AdminPagination
                pagination={{
                  page,
                  pageSize,
                  totalPages,
                  totalItems: filteredApps.length,
                }}
                onPageChange={(p) => setPage(p)}
              />
            </CardFooter>
          )}
        </Card>
      )}

      {/* Schedule Dialog */}
      <Dialog
        open={!!selectedApp}
        onOpenChange={() => { setSelectedApp(null); setForm(EMPTY_FORM); }}
      >
        {selectedApp && (
          <DialogContent className="sm:max-w-lg w-[95vw] p-0 flex flex-col overflow-visible rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
            <DialogHeader className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 text-left space-y-0 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-primary flex-shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {selectedApp.interview_date ? "Reschedule Interview" : "Schedule Interview"}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    For {selectedApp.student_name || (selectedApp as any).student?.student_name || "Unknown Student"} · {selectedApp.student_email || (selectedApp as any).student?.email || (selectedApp as any).student?.student_email || ""}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="flex flex-col">
              <div className="px-6 py-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Date &amp; Time *
                  </label>
                  <DateTimePicker
                    min={new Date().toISOString().slice(0, 16)}
                    value={form.date && form.time ? `${form.date}T${form.time}` : form.date ? `${form.date}T09:00` : ""}
                    onChange={(val) => {
                      const [datePart, timePart] = val.split("T");
                      setForm((p) => ({ ...p, date: datePart || "", time: timePart || "" }));
                    }}
                    placeholder="Select interview date & time"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Location / Mode *
                  </label>
                  <Input
                    value={form.location}
                    onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="e.g. Google Meet / Office Floor 3"
                    required
                    className="h-10 rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> Message (optional)
                  </label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Additional instructions for the candidate…"
                    rows={3}
                    className="resize-none rounded-xl"
                  />
                </div>
              </div>

              <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex justify-end gap-2.5 rounded-b-2xl">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl text-xs font-bold px-4 h-9"
                  onClick={() => { setSelectedApp(null); setForm(EMPTY_FORM); }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl text-xs font-bold px-5 h-9 gap-1.5 shadow-sm"
                >
                  {submitting
                    ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Send className="w-3.5 h-3.5" />
                  }
                  Send Details
                </Button>
              </div>
            </form>
          </DialogContent>
        )}
      </Dialog>

      {/* View Offer Details Dialog */}
      <Dialog
        open={!!selectedOfferApp}
        onOpenChange={() => { setSelectedOfferApp(null); setNewExpiryDate(""); }}
      >
        {selectedOfferApp && (
          <DialogContent className="sm:max-w-2xl w-[95vw] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-0 overflow-visible bg-white dark:bg-slate-900">
            <DialogHeader className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 text-left space-y-0 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-primary flex-shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    Offer Letter Details
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    Manage and view offer details for {selectedOfferApp.student_name || (selectedOfferApp as any).student?.student_name || "Candidate"}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
              {/* Candidate Info Card */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Candidate Name</h4>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedOfferApp.student_name || (selectedOfferApp as any).student?.student_name || "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</h4>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedOfferApp.student_email || (selectedOfferApp as any).student?.email || "N/A"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Job Title</h4>
                  <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 bg-primary/10 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300 rounded-md">
                    {selectedOfferApp.job_title || "N/A"}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-semibold">Offer Status</h4>
                  <div className="mt-1 flex items-center gap-1.5">
                    {(() => {
                      const status = selectedOfferApp.status;
                      if (status === 'offer_accepted') {
                        return <span className="text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">Accepted</span>;
                      } else if (status === 'offer_declined') {
                        return <span className="text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider border bg-rose-50 text-rose-700 border-rose-200">Declined</span>;
                      } else if (status === 'offer_expired') {
                        return <span className="text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider border bg-amber-50 text-amber-700 border-amber-200">Expired</span>;
                      } else if (status === 'offer_revoked') {
                        return <span className="text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider border bg-slate-100 text-slate-700 border-slate-200">Revoked</span>;
                      } else {
                        return <span className="text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider border bg-blue-50 text-blue-700 border-blue-200">Released</span>;
                      }
                    })()}
                  </div>
                </div>
              </div>

              {/* Offer Details Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl shadow-sm">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-violet-500" /> CTC / Package
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">
                    {selectedOfferApp.offer_ctc || "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl shadow-sm">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-violet-500" /> Work Location
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1 truncate" title={selectedOfferApp.offer_location}>
                    {selectedOfferApp.offer_location || "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl shadow-sm">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5 text-violet-500" /> Joining Date
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">
                    {selectedOfferApp.offer_joining_date ? new Date(selectedOfferApp.offer_joining_date).toLocaleDateString() : "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl shadow-sm">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-violet-500" /> Released Date
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">
                    {selectedOfferApp.offer_released_at ? new Date(selectedOfferApp.offer_released_at).toLocaleDateString() : "N/A"}
                  </p>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl shadow-sm col-span-2">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-violet-500" /> Expiry Date
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">
                    {selectedOfferApp.offer_expiry_date ? new Date(selectedOfferApp.offer_expiry_date).toLocaleDateString() : "N/A"}
                  </p>
                </div>
              </div>

              {/* Offer Letter Document */}
              {selectedOfferApp.offer_letter_url && (
                <div className="bg-primary/10/50 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/50 p-4 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/50 rounded-lg flex items-center justify-center text-primary">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Offer Letter PDF</h4>
                      <p className="text-xs text-slate-500">Official employment document</p>
                    </div>
                  </div>
                  <a
                    href={selectedOfferApp.offer_letter_url}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-4 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs flex items-center gap-1.5 transition-all"
                  >
                    View & Download PDF
                  </a>
                </div>
              )}

              {/* Offer Timeline Lifecycle Section */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-violet-500" /> Offer Lifecycle Activity Log
                </h4>
                
                <div className="border border-slate-100 dark:border-slate-800 rounded-xl p-4 bg-slate-50/30 dark:bg-slate-900/20 max-h-[180px] overflow-y-auto custom-scrollbar space-y-4">
                  {selectedOfferApp.offer_logs && selectedOfferApp.offer_logs.length > 0 ? (
                    <div className="relative pl-6 border-l border-slate-200 dark:border-slate-700 space-y-4">
                      {selectedOfferApp.offer_logs.map((log: any, index: number) => (
                        <div key={log.id || index} className="relative">
                          <span className={`absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white dark:bg-slate-900 flex items-center justify-center ${
                            log.action.includes('Accepted') ? 'border-emerald-500 text-emerald-500' :
                            log.action.includes('Declined') || log.action.includes('Revoked') ? 'border-rose-500 text-rose-500' :
                            'border-violet-500 text-violet-500'
                          }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          </span>
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{log.action}</p>
                              {log.details && <p className="text-[11px] text-slate-500 mt-0.5">{log.details}</p>}
                            </div>
                            <span className="text-[10px] text-slate-400 sm:text-right shrink-0">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="relative pl-6 border-l border-slate-200 dark:border-slate-700 space-y-4">
                      {/* Synthesize status timeline logs if DB logs don't exist yet */}
                      <div className="relative">
                        <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white border-violet-500 text-violet-500 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        </span>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Offer Released</p>
                        {selectedOfferApp.offer_released_at && (
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(selectedOfferApp.offer_released_at).toLocaleString()}
                          </span>
                        )}
                      </div>
                      {selectedOfferApp.offer_viewed_at && (
                        <div className="relative">
                          <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white border-violet-500 text-violet-500 flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          </span>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Viewed by Candidate</p>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(selectedOfferApp.offer_viewed_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                      {selectedOfferApp.status === 'offer_accepted' && selectedOfferApp.offer_accepted_at && (
                        <div className="relative">
                          <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white border-emerald-500 text-emerald-500 flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          </span>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Accepted Offer</p>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(selectedOfferApp.offer_accepted_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                      {selectedOfferApp.status === 'offer_declined' && selectedOfferApp.offer_declined_at && (
                        <div className="relative">
                          <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white border-rose-500 text-rose-500 flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          </span>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Declined Offer</p>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(selectedOfferApp.offer_declined_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                      {selectedOfferApp.status === 'offer_expired' && selectedOfferApp.offer_expired_at && (
                        <div className="relative">
                          <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full border-2 bg-white border-amber-500 text-amber-500 flex items-center justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          </span>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Offer Expired</p>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(selectedOfferApp.offer_expired_at).toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Forms / Recruiter Actions */}
              {selectedOfferApp.status === 'offer_released' && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recruiter Actions</h4>
                  
                  {/* Extend Expiry UI */}
                  <div className="flex flex-col sm:flex-row gap-3 items-end bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex-1 space-y-1.5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase">Extend Expiry Date</label>
                      <DatePicker
                        value={newExpiryDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(val) => setNewExpiryDate(val)}
                        placeholder="Select new expiry date"
                      />
                    </div>
                    <Button
                      onClick={() => handleExtendExpiry(selectedOfferApp.id)}
                      disabled={extendingExpiry}
                      className="h-10 px-5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs transition-all"
                    >
                      {extendingExpiry ? "Saving..." : "Extend Expiry"}
                    </Button>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleRevokeOffer(selectedOfferApp.id)}
                      className="h-10 px-5 rounded-xl border-rose-250 text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-semibold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <XCircle className="w-4 h-4" /> Revoke Released Offer
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex justify-end rounded-b-2xl">
              <Button
                variant="outline"
                className="h-9 px-4 rounded-lg font-semibold text-xs"
                onClick={() => { setSelectedOfferApp(null); setNewExpiryDate(""); }}
              >
                Close Details
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Release Offer Dialog */}
      {offerApp && (
        <Dialog open onOpenChange={() => { setOfferApp(null); setOfferFile(null); }}>
          <DialogContent className="sm:max-w-lg w-[95vw] p-0 flex flex-col overflow-visible rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
            <DialogHeader className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 text-left space-y-0 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-primary flex-shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    Release Offer
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                    For {offerApp.student_name || (offerApp as any).student?.student_name || "Candidate"}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <form onSubmit={sendOffer} className="flex flex-col">
              <div className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">CTC *</Label>
                    <Input
                      required
                      placeholder="e.g. 12 LPA"
                      value={offerForm.offer_ctc}
                      onChange={(e) => setOfferForm((p) => ({ ...p, offer_ctc: e.target.value }))}
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location *</Label>
                    <Input
                      required
                      placeholder="e.g. Bangalore"
                      value={offerForm.offer_location}
                      onChange={(e) => setOfferForm((p) => ({ ...p, offer_location: e.target.value }))}
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Joining Date *</Label>
                    <DatePicker
                      min={offerForm.offer_expiry_date || new Date().toISOString().split("T")[0]}
                      value={offerForm.offer_joining_date}
                      onChange={(val) => setOfferForm((p) => ({ ...p, offer_joining_date: val }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Offer Expires *</Label>
                    <DatePicker
                      min={new Date().toISOString().split("T")[0]}
                      value={offerForm.offer_expiry_date}
                      onChange={(val) => {
                        setOfferForm((p) => {
                          const updates: Partial<typeof offerForm> = { offer_expiry_date: val };
                          if (p.offer_joining_date && new Date(p.offer_joining_date) < new Date(val)) {
                            updates.offer_joining_date = "";
                          }
                          return { ...p, ...updates };
                        });
                      }}
                      alignRight={true}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Offer Letter (PDF/Image)</Label>
                  <Input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setOfferFile(e.target.files?.[0] || null)}
                    className="h-10 rounded-xl file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-primary hover:file:bg-purple-100"
                  />
                </div>
              </div>
              <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex justify-end gap-2.5 rounded-b-2xl">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl text-xs font-bold px-4 h-9"
                  onClick={() => { setOfferApp(null); setOfferFile(null); }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={sendingOffer}
                  className="rounded-xl text-xs font-bold px-5 h-9 gap-1.5 shadow-sm"
                >
                  {sendingOffer ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Award className="w-3.5 h-3.5" />}
                  Release Offer
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Release Offer Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirmOfferOpen}
        onClose={() => setConfirmOfferOpen(false)}
        onConfirm={executeSendOffer}
        title="Confirm Release Offer"
        description={`Are you sure you want to release this offer (${offerForm.offer_ctc} at ${offerForm.offer_location}) to "${offerApp?.student_name || (offerApp as any)?.student?.student_name || "this candidate"}"?`}
        confirmText="Release Offer"
        variant="info"
        isLoading={sendingOffer}
      />
    </div>
  );
}
