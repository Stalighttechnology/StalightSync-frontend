// src/pages/company/Interviews.tsx
"use client";

import { useEffect, useState } from "react";
import {API} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar, Clock, MapPin, MessageSquare,
  Users, Send, CheckCircle2, Star, Mail
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";

interface Application {
  id: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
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

export default function CompanyInterviews() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [form, setForm] = useState<InterviewForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    API.get("/company/applications/")
      .then((res) => {
        const all: Application[] = res.data.applications || [];
        setApplications(all.filter((a) => a.status === "shortlisted" || a.status === "selected"));
      })
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  }, []);

  const openScheduleModal = (app: Application) => {
    setSelectedApp(app);
    setForm({
      date:     normalizeDateForInput(app.interview_date),
      time:     normalizeTimeForInput(app.interview_time),
      location: app.interview_location || "",
      message:  app.interview_message  || "",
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
            ? { ...a, interview_date: form.date, interview_time: form.time, interview_location: form.location, interview_message: form.message }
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

  const scheduled   = applications.filter((a) => a.interview_date);
  const unscheduled = applications.filter((a) => !a.interview_date);

  const updateStatus = async (id: number, status: "selected" | "rejected") => {
    try {
      await API.post(`/job-applications/${id}/status/`, { status });
      toast.success(`Candidate ${status}`);
      setApplications((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to update status");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="w-full space-y-6">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Schedule Interviews</h2>
            <p className="text-gray-500 text-sm mt-0.5">Send interview details to shortlisted and selected candidates</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Eligible Candidates", value: applications.length, icon: Users,    iconBg: "bg-violet-100",  color: "text-violet-600"  },
            { label: "Scheduled",           value: scheduled.length,    icon: Calendar, iconBg: "bg-emerald-100", color: "text-emerald-600" },
            { label: "Pending",             value: unscheduled.length,  icon: Clock,    iconBg: "bg-amber-100",   color: "text-amber-600"   },
          ].map(({ label, value, icon: Icon, iconBg, color }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className={`p-3 ${iconBg} rounded-xl`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">{label}</p>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Candidate List */}
        {loading ? (
          <div className="flex justify-center items-center h-36">
            <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm text-center py-16 text-gray-400">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-semibold text-gray-500">No eligible candidates yet</p>
            <p className="text-sm mt-1 text-gray-400">Shortlist or select candidates from the Applicants page first</p>
          </div>
        ) : (
          <Card className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b border-gray-100 px-5">
              <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-violet-500" />
                Candidate Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {applications.map((app) => {
                  const hasInterview = !!app.interview_date;
                  const isShortlisted = app.status === "shortlisted";
                  const student = (app as any).student;
                  const studentName = app.student_name || student?.student_name || "Unknown Student";
                  const studentEmail = app.student_email || student?.email || student?.student_email || "";
                  const initials = studentName ? studentName[0]?.toUpperCase() : "?";

                  return (
                    <div
                      key={app.id}
                      className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors duration-150"
                    >
                      {/* Left */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                          <span className="text-sm font-semibold text-white">
                            {initials}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm">{studentName}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            <span className="truncate">{studentEmail}</span>
                          </p>
                          {hasInterview && (
                            <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" />
                              {formatInterviewDate(app.interview_date)} · {app.interview_time} · {app.interview_location}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right */}
                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        <span className={`text-xs px-2.5 py-1 rounded-md font-medium border ${
                          isShortlisted
                            ? "bg-violet-50 text-violet-700 border-violet-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}>
                          {isShortlisted
                            ? <span className="flex items-center gap-1"><Star className="w-3 h-3" /> Shortlisted</span>
                            : <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Selected</span>
                          }
                        </span>

                        {hasInterview && (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-1 rounded-md font-medium hidden sm:inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Scheduled
                          </span>
                        )}

                        <Button
                          size="sm"
                          className={`h-8 text-xs gap-1.5 rounded-lg text-white transition-all duration-200 hover:scale-[1.03] hover:shadow-sm ${
                            hasInterview
                              ? "bg-gradient-to-r from-amber-500 to-orange-500"
                              : "bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6]"
                          }`}
                          onClick={() => openScheduleModal(app)}
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          {hasInterview ? "Reschedule" : "Schedule"}
                        </Button>

                        {hasInterview && app.status !== "selected" && (
                          <>
                            <Button
                              size="sm"
                              className="h-8 text-xs gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-all duration-200 hover:scale-[1.03]"
                              onClick={() => updateStatus(app.id, "selected")}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Select
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs gap-1 rounded-lg text-red-500 border-red-200 hover:bg-red-50 hover:scale-[1.03] transition-all duration-200"
                              onClick={() => updateStatus(app.id, "rejected")}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Schedule Dialog */}
        <Dialog
          open={!!selectedApp}
          onOpenChange={() => { setSelectedApp(null); setForm(EMPTY_FORM); }}
        >
          {selectedApp && (
            <DialogContent className="max-w-md rounded-2xl border-0 shadow-2xl p-0">
              <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-5 rounded-t-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-white">
                    <Calendar className="w-5 h-5" />
                    {selectedApp.interview_date ? "Reschedule Interview" : "Schedule Interview"}
                  </DialogTitle>
                  <DialogDescription className="text-violet-200 text-sm mt-0.5">
                    For {selectedApp.student_name || (selectedApp as any).student?.student_name || "Unknown Student"} · {selectedApp.student_email || (selectedApp as any).student?.email || (selectedApp as any).student?.student_email || ""}
                  </DialogDescription>
                </DialogHeader>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Date *
                    </label>
                    <Input
                      type="date"
                      value={form.date}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                      required
                      className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Time *
                    </label>
                    <Input
                      type="time"
                      value={form.time}
                      min={
                        form.date === new Date().toISOString().split("T")[0]
                          ? new Date(Date.now() + 60000).toTimeString().slice(0, 5)
                          : undefined
                      }
                      onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
                      required
                      className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Location / Mode *
                  </label>
                  <Input
                    value={form.location}
                    onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="e.g. Google Meet / Office Floor 3"
                    required
                    className="h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> Message (optional)
                  </label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Additional instructions for the candidate…"
                    rows={3}
                    className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400"
                  />
                </div>

                <div className="flex gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-10 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
                    onClick={() => { setSelectedApp(null); setForm(EMPTY_FORM); }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.02] hover:shadow-md text-white rounded-xl gap-2 transition-all duration-200"
                  >
                    {submitting
                      ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      : <Send className="w-4 h-4" />
                    }
                    Send Details
                  </Button>
                </div>
              </form>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </div>
  );
}
