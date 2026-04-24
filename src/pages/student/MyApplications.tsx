// src/pages/student/MyApplications.tsx
"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase, Building2, MapPin, DollarSign, Calendar, Clock, CheckCircle2,
  Star, XCircle, Send, Mail, Phone, MessageSquare, TrendingUp, Target,
  Award, AlertCircle
} from "lucide-react";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface Application {
  id: number;
  job: number;
  job_title: string;
  company_name: string;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_CFG = {
  applied: {
    label: "Applied",
    icon: Send,
    cls: "!bg-amber-100 !text-amber-700 !border-amber-200 dark:!bg-amber-900 dark:!text-amber-300 dark:!border-amber-700",
    iconColor: "!text-amber-700 dark:!text-amber-300",
    cardBg: "bg-amber-50 dark:bg-amber-900/20",
    cardBorder: "border-amber-200 dark:border-amber-800",
    message: "Application under review. You'll be notified of any updates.",
    progressBg: "bg-amber-600",
  },
  shortlisted: {
    label: "Shortlisted",
    icon: Star,
    cls: "!bg-blue-100 !text-blue-700 !border-blue-200 dark:!bg-blue-900 dark:!text-blue-300 dark:!border-blue-700",
    iconColor: "!text-blue-700 dark:!text-blue-300",
    cardBg: "bg-blue-50 dark:bg-blue-900/20",
    cardBorder: "border-blue-200 dark:border-blue-800",
    message: "You've been shortlisted! Prepare for the next round.",
    progressBg: "bg-blue-600",
  },
  selected: {
    label: "Selected",
    icon: CheckCircle2,
    cls: "!bg-green-100 !text-green-700 !border-green-200 dark:!bg-green-900 dark:!text-green-300 dark:!border-green-700",
    iconColor: "!text-green-700 dark:!text-green-300",
    cardBg: "bg-green-50 dark:bg-green-900/20",
    cardBorder: "border-green-200 dark:border-green-800",
    message: "Congratulations! You have been selected for this role.",
    progressBg: "bg-green-600",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    cls: "!bg-red-100 !text-red-700 !border-red-200 dark:!bg-red-900 dark:!text-red-300 dark:!border-red-700",
    iconColor: "!text-red-700 dark:!text-red-300",
    cardBg: "bg-red-50 dark:bg-red-900/20",
    cardBorder: "border-red-200 dark:border-red-800",
    message: "Application not selected. Keep applying to other opportunities!",
    progressBg: "bg-red-600",
  },
} as const;

const STATUS_ORDER = ["applied", "shortlisted", "selected"] as const;

const formatInterviewDate = (value: string | null) => {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

function StatusTimeline({ status }: { status: Application["status"] }) {
  const normalizedStatus = (status as string).toLowerCase() as Exclude<Application["status"], "rejected">;
  const currentIndex = STATUS_ORDER.indexOf(normalizedStatus);

  return (
    <div className="flex items-center justify-between w-full max-w-md mx-auto">
      {STATUS_ORDER.map((s, idx) => {
        const Icon = STATUS_CFG[s].icon;
        const isActive = idx <= currentIndex;
        const isCurrent = s === normalizedStatus;

        return (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
    isActive
  ? `${STATUS_CFG[s].progressBg} border-transparent ${s === "selected" ? "!bg-green-600" : ""}`
      : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700"
  } ${isCurrent ? "ring-4 ring-blue-200 dark:ring-blue-800" : ""}`}
>
  <Icon
  className={`w-5 h-5 ${
    isActive
      ? `!${STATUS_CFG[s].iconColor}`
      : "text-gray-400 dark:text-gray-500"
  }`}
/>
</div>
              <p
                className={`text-xs mt-1.5 font-medium ${
                  isActive
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {STATUS_CFG[s].label}
              </p>
            </div>
            {idx < STATUS_ORDER.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 ${
                  idx < currentIndex ? STATUS_CFG[s].progressBg : "bg-gray-300 dark:bg-gray-700"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function StudentMyApplications() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/student/job-applications/")
      .then((r) => setApps(r.data.applications || []))
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  }, []);

  const counts = { applied: 0, shortlisted: 0, selected: 0, rejected: 0 };
  apps.forEach((a) => {
    counts[a.status] = (counts[a.status] || 0) + 1;
  });

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 px-4">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Applications</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Track the status of your job applications
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(
          Object.entries(STATUS_CFG) as [
            keyof typeof STATUS_CFG,
            (typeof STATUS_CFG)[keyof typeof STATUS_CFG]
          ][]
        ).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <Card key={key}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-lg ${cfg.cardBg} border ${cfg.cardBorder}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{cfg.label}</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{counts[key]}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-2 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {apps.length > 0
                  ? Math.round(((counts.selected + counts.shortlisted) / apps.length) * 100)
                  : 0}
                %
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 border-purple-200 dark:border-purple-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">In Progress</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {counts.applied + counts.shortlisted}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-2 border-green-200 dark:border-green-800">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
              <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Offers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {counts.selected}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Applications */}
      <Card>
        <CardHeader>
          <CardTitle>Application History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : apps.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">No applications yet</p>
              <p className="text-sm mt-1">Browse jobs and apply to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {apps.map((app) => {
                const cfg = STATUS_CFG[app.status];
                const Icon = cfg.icon;
                const hasInterview =
                  app.status === "shortlisted" || app.status === "selected";

                return (
                  <div
                    key={app.id}
                    className={`border-2 ${cfg.cardBorder} rounded-xl p-5 ${cfg.cardBg} space-y-4 transition-all hover:shadow-md`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex-shrink-0 shadow-md">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                            {app.job_title}
                          </h3>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {app.company_name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Applied{" "}
                            {new Date(app.applied_at).toLocaleDateString("en-US", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <Badge className={`border text-xs flex items-center gap-1 flex-shrink-0 ${cfg.cls}`}>
                        <Icon className={`w-3 h-3 ${cfg.iconColor}`} />
                        {cfg.label}
                      </Badge>
                    </div>

                    {/* Timeline for non-rejected */}
                    {app.status !== "rejected" && (
                      <div className="py-4">
                        <StatusTimeline status={app.status} />
                      </div>
                    )}

                    {/* Interview Details */}
                    {app.interview_date && (
                      <div className="rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-green-600 rounded-lg">
                            <Calendar className="w-4 h-4 text-white" />
                          </div>
                          <p className="text-sm font-bold text-green-800 dark:text-green-200">
                            Interview Scheduled
                          </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg p-2.5 border border-green-200 dark:border-green-800">
                            <Calendar className="w-4 h-4 text-green-600 dark:text-green-400" />
                            <div>
                              <p className="text-xs text-gray-500">Date</p>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                {formatInterviewDate(app.interview_date)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg p-2.5 border border-green-200 dark:border-green-800">
                            <Clock className="w-4 h-4 text-green-600 dark:text-green-400" />
                            <div>
                              <p className="text-xs text-gray-500">Time</p>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                {app.interview_time}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg p-2.5 border border-green-200 dark:border-green-800">
                            <MapPin className="w-4 h-4 text-green-600 dark:text-green-400" />
                            <div>
                              <p className="text-xs text-gray-500">Location</p>
                              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {app.interview_location}
                              </p>
                            </div>
                          </div>
                        </div>
                        {app.interview_message && (
                          <div className="flex items-start gap-2 bg-white dark:bg-gray-800 rounded-lg p-3 border border-green-200 dark:border-green-800">
                            <MessageSquare className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Additional Instructions</p>
                              <p className="text-sm text-gray-800 dark:text-gray-200">
                                {app.interview_message}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Status Messages */}
                    {!app.interview_date && (
                      <div className={`rounded-lg border-2 ${cfg.cardBorder} p-3 flex items-start gap-2`}>
                        <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                          app.status === "selected"
                            ? "text-green-600 dark:text-green-400"
                            : app.status === "rejected"
                            ? "text-red-600 dark:text-red-400"
                            : "text-gray-600 dark:text-gray-400"
                        }`} />
                        <p className={`text-sm ${
                          app.status === "selected"
                            ? "text-green-700 dark:text-green-300 font-medium"
                            : app.status === "rejected"
                            ? "text-red-700 dark:text-red-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}>
                          {cfg.message}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
