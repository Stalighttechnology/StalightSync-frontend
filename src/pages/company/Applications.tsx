// src/pages/company/Applications.tsx
"use client";

import { useEffect, useState } from "react";
import {API} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Users, Search, Star, XCircle, CheckCircle2,
  ChevronDown, ChevronUp, Mail, Code2,
  BookOpen, Award, Briefcase, GraduationCap, Send, Eye
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";

interface Application {
  id: number;
  student: number;
  student_name: string;
  student_email: string;
  student_skills: string | null;
  student_summary: string | null;
  student_education: string | null;
  student_work_experience: string | null;
  student_projects: string | null;
  student_certifications: string | null;
  company_name: string;
  job_role: string;
  status: "applied" | "shortlisted" | "rejected" | "selected";
  interview_date: string | null;
  interview_time: string | null;
  interview_location: string | null;
  interview_message: string | null;
  applied_at: string;
}

const STATUS_CONFIG = {
  applied:     { label: "Applied",     classes: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-700"  },
  shortlisted: { label: "Shortlisted", classes: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border-blue-200 dark:border-blue-700"        },
  rejected:    { label: "Rejected",    classes: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 border-red-200 dark:border-red-700"              },
  selected:    { label: "Selected",    classes: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-700"  },
} as const;

function ProfileModal({
  app,
  onClose,
}: {
  app: Application;
  onClose: () => void;
}) {
  const skills =
    app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

  const Section = ({
    label, value, icon: Icon,
  }: {
    label: string; value: string | null; icon: React.ElementType;
  }) => {
    if (!value) return null;
    return (
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5" /> {label}
        </p>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
          {value}
        </p>
      </div>
    );
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold">
              {app.student_name[0]?.toUpperCase() || "?"}
            </div>
            {app.student_name}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5" /> {app.student_email}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          {skills.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Code2 className="w-3.5 h-3.5" /> Skills & Technologies
              </p>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <Badge
                    key={s}
                    className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-700"
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          <Section label="Summary"         value={app.student_summary}          icon={BookOpen}      />
          <div className="h-px bg-gray-200 dark:bg-gray-700" />
          <Section label="Education"       value={app.student_education}        icon={GraduationCap} />
          <div className="h-px bg-gray-200 dark:bg-gray-700" />
          <Section label="Work Experience" value={app.student_work_experience}  icon={Briefcase}     />
          <div className="h-px bg-gray-200 dark:bg-gray-700" />
          <Section label="Projects"        value={app.student_projects}         icon={Code2}         />
          <div className="h-px bg-gray-200 dark:bg-gray-700" />
          <Section label="Certifications"  value={app.student_certifications}   icon={Award}         />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function CompanyApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [profileApp, setProfileApp] = useState<Application | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchApplications = () => {
    setLoading(true);
    const params = statusFilter !== "all" ? `?status=${statusFilter}` : "";
    API.get(`/company/applications/${params}`)
      .then((res) => setApplications(res.data.applications || []))
      .catch(() => toast.error("Failed to load applications"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchApplications(); }, [statusFilter]);

  const updateStatus = async (
    appId: number,
    newStatus: "shortlisted" | "rejected" | "selected"
  ) => {
    setUpdating(appId);
    try {
      await API.post(`/company/application/${appId}/status/`, {
        status: newStatus,
      });
      toast.success(`Candidate ${newStatus}`);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Update failed");
    } finally {
      setUpdating(null);
    }
  };

  const counts = {
    all:         applications.length,
    applied:     applications.filter((a) => a.status === "applied").length,
    shortlisted: applications.filter((a) => a.status === "shortlisted").length,
    selected:    applications.filter((a) => a.status === "selected").length,
    rejected:    applications.filter((a) => a.status === "rejected").length,
  };

  const filtered = applications.filter(
    (a) =>
      a.student_name.toLowerCase().includes(search.toLowerCase()) ||
      a.student_email.toLowerCase().includes(search.toLowerCase()) ||
      (a.student_skills || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="w-full space-y-6">
        {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Applicants</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Students who applied to your company
          </p>
        </div>
        {applications.length > 0 && (
          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-700 px-4 py-2 text-base">
            {applications.length} applicant{applications.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {(
          [
            { key: "applied",     label: "Applied",     bg: "bg-amber-100 dark:bg-amber-900",  color: "text-amber-600 dark:text-amber-400",  icon: Send        },
            { key: "shortlisted", label: "Shortlisted", bg: "bg-blue-100 dark:bg-blue-900",    color: "text-blue-600 dark:text-blue-400",    icon: Star        },
            { key: "selected",    label: "Selected",    bg: "bg-green-100 dark:bg-green-900",  color: "text-green-600 dark:text-green-400",  icon: CheckCircle2 },
            { key: "rejected",    label: "Rejected",    bg: "bg-red-100 dark:bg-red-900",      color: "text-red-600 dark:text-red-400",      icon: XCircle     },
          ] as const
        ).map(({ key, label, bg, color, icon: Icon }) => (
          <Card
            key={key}
            className={`cursor-pointer transition-all border-2 ${
              statusFilter === key ? "border-blue-500 dark:border-blue-400" : "border-transparent"
            }`}
            onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 ${bg} rounded-lg`}>
                  <Icon className={`w-6 h-6 ${color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {counts[key]}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or skills…"
          className="pl-9"
        />
      </div>

      {/* Applicants List */}
      <Card>
        <CardHeader>
          <CardTitle>Candidate List</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p className="font-semibold">
                {applications.length === 0
                  ? "No applications yet"
                  : "No candidates match your search"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((app) => {
                const cfg = STATUS_CONFIG[app.status];
                const isUpdating = updating === app.id;
                const skills =
                  app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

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
                        {skills.length > 0 && (
                          <div className="hidden sm:flex flex-wrap gap-1 mt-1">
                            {skills.slice(0, 3).map((s) => (
                              <Badge key={s} variant="secondary" className="text-xs">
                                {s}
                              </Badge>
                            ))}
                            {skills.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{skills.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: status + actions */}
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      <Badge className={`border text-xs ${cfg.classes}`}>
                        {cfg.label}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs gap-1 hidden sm:flex"
                        onClick={() => setProfileApp(app)}
                      >
                        <Eye className="w-3.5 h-3.5" /> Profile
                      </Button>

                      {/* Shortlist */}
                      {app.status === "applied" && (
                        <Button
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white h-8 text-xs gap-1"
                          disabled={isUpdating}
                          onClick={() => updateStatus(app.id, "shortlisted")}
                        >
                          {isUpdating ? (
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Star className="w-3.5 h-3.5" />
                          )}
                          Shortlist
                        </Button>
                      )}

                      {/* Select */}
                      {app.status === "shortlisted" && (
                        <Button
  size="sm"
  variant="outline"
  className="h-8 text-xs gap-1 border-green-600 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
  disabled={isUpdating}
  onClick={() => updateStatus(app.id, "selected")}
>
  {isUpdating ? (
    <div className="w-3 h-3 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
  ) : (
    <CheckCircle2 className="w-3.5 h-3.5" />
  )}
  Select
</Button>
                      )}

                      {/* Reject */}
                      {(app.status === "applied" || app.status === "shortlisted") && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 h-8 text-xs gap-1"
                          disabled={isUpdating}
                          onClick={() => updateStatus(app.id, "rejected")}
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </Button>
                      )}

                      {app.status === "selected" && (
                        <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border border-green-200 dark:border-green-700 text-xs gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Selected
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

        {/* Profile Modal */}
        {profileApp && (
          <ProfileModal app={profileApp} onClose={() => setProfileApp(null)} />
        )}
      </div>
    </div>
  );
}