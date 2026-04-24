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

const EMPTY_FORM: InterviewForm = {
  date: "", time: "", location: "", message: "",
};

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
        // Only show shortlisted or selected
        setApplications(
          all.filter((a) => a.status === "shortlisted" || a.status === "selected")
        );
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
      await API.post(
        `/job-applications/${selectedApp.id}/interview/`,
        form
      );
      toast.success("Interview details sent!");

      // Update local state
      setApplications((prev) =>
        prev.map((a) =>
          a.id === selectedApp.id
            ? {
                ...a,
                interview_date:     form.date,
                interview_time:     form.time,
                interview_location: form.location,
                interview_message:  form.message,
              }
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

    // update UI instantly
    setApplications((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status } : a
      )
    );
  } catch (err: any) {
    toast.error(err?.response?.data?.error || "Failed to update status");
  }
};

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Schedule Interviews
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Send interview details to shortlisted and selected candidates
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Eligible Candidates
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {applications.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <Calendar className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Scheduled</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {scheduled.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 dark:bg-amber-900 rounded-lg">
                <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {unscheduled.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Candidate List */}
      {loading ? (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : applications.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-gray-500 dark:text-gray-400">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-semibold">No eligible candidates yet</p>
            <p className="text-sm mt-1">
              Shortlist or select candidates from the Applicants page first
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Candidate Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {applications.map((app) => {
                const hasInterview = !!app.interview_date;
                const isShortlisted = app.status === "shortlisted";

                return (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    {/* Left */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                          {app.student_name[0]?.toUpperCase() || "?"}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {app.student_name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          <span className="truncate">{app.student_email}</span>
                        </p>
                        {hasInterview && (
                          <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            {formatInterviewDate(app.interview_date)} · {app.interview_time} · {app.interview_location}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      <Badge
                        className={
                          isShortlisted
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-700 text-xs gap-1"
                            : "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border border-green-200 dark:border-green-700 text-xs gap-1"
                        }
                      >
                        {isShortlisted ? (
                          <><Star className="w-3 h-3" /> Shortlisted</>
                        ) : (
                          <><CheckCircle2 className="w-3 h-3" /> Selected</>
                        )}
                      </Badge>

                      {hasInterview && (
                        <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border border-green-200 dark:border-green-700 text-xs gap-1 hidden sm:inline-flex">
                          <CheckCircle2 className="w-3 h-3" /> Scheduled
                        </Badge>
                      )}

                      <Button
                        size="sm"
                        className={`h-8 text-xs gap-1 ${
                          hasInterview
                            ? "bg-amber-600 hover:bg-amber-700"
                            : "bg-blue-600 hover:bg-blue-700"
                        } text-white`}
                        onClick={() => openScheduleModal(app)}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {hasInterview ? "Reschedule" : "Schedule"}
                      </Button>
                      {/* ✅ AFTER INTERVIEW → SELECT / REJECT */}
{hasInterview && app.status !== "selected" && (
  <>
    <Button
  size="sm"
  className="h-8 text-xs"
  style={{ backgroundColor: "#16a34a", color: "white" }}
  onClick={() => updateStatus(app.id, "selected")}
>
  Select
</Button>

    <Button
      size="sm"
      variant="destructive"
      className="h-8 text-xs"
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
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                {selectedApp.interview_date ? "Reschedule Interview" : "Schedule Interview"}
              </DialogTitle>
              <DialogDescription>
                For {selectedApp.student_name} · {selectedApp.student_email}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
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
                  className="resize-none"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setSelectedApp(null); setForm(EMPTY_FORM); }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white gap-2"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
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
