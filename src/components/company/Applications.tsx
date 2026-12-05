// src/pages/company/Applications.tsx
"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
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
  applied:     { label: "Applied",     classes: "bg-amber-50 text-amber-700 border border-amber-200"   },
  shortlisted: { label: "Shortlisted", classes: "bg-violet-50 text-violet-700 border border-violet-200" },
  rejected:    { label: "Rejected",    classes: "bg-red-50 text-red-600 border border-red-200"          },
  selected:    { label: "Selected",    classes: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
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
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-violet-400" /> {label}
        </p>
        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
          {value}
        </p>
      </div>
    );
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-border shadow-xl p-0 bg-card">
        <div className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] p-6 rounded-t-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-white">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center text-white font-bold text-lg border border-white/30">
                {app.student_name[0]?.toUpperCase() || "?"}
              </div>
              <div>
                <p className="text-white font-semibold text-lg">{app.student_name}</p>
                <p className="text-violet-200 text-sm flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3" /> {app.student_email}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-5">
          {skills.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <Code2 className="w-3.5 h-3.5 text-violet-400" /> Skills & Technologies
              </p>
              <div className="flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="bg-violet-50 text-violet-700 border border-violet-200 text-xs px-2.5 py-1 rounded-md font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="h-px bg-gray-100" />
          <Section label="Summary"         value={app.student_summary}          icon={BookOpen}      />
          <div className="h-px bg-gray-100" />
          <Section label="Education"       value={app.student_education}        icon={GraduationCap} />
          <div className="h-px bg-gray-100" />
          <Section label="Work Experience" value={app.student_work_experience}  icon={Briefcase}     />
          <div className="h-px bg-gray-100" />
          <Section label="Projects"        value={app.student_projects}         icon={Code2}         />
          <div className="h-px bg-gray-100" />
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
  const debouncedSearch = useDebounce(search, 300);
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
      a.student_name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      a.student_email.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      (a.student_skills || "").toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-foreground tracking-tight">Applicants</h2>
            <p className="text-gray-500 text-sm mt-0.5">Students who applied to your company</p>
          </div>
          {applications.length > 0 && (
            <span className="bg-violet-50 text-violet-700 border border-violet-200 text-sm font-semibold px-4 py-2 rounded-lg">
              {applications.length} applicant{applications.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(
            [
              { key: "applied",     label: "Applied",     bg: "bg-amber-50",   iconBg: "bg-amber-100",   color: "text-amber-600",   icon: Send         },
              { key: "shortlisted", label: "Shortlisted", bg: "bg-violet-50",  iconBg: "bg-violet-100",  color: "text-violet-600",  icon: Star         },
              { key: "selected",    label: "Selected",    bg: "bg-emerald-50", iconBg: "bg-emerald-100", color: "text-emerald-600", icon: CheckCircle2 },
              { key: "rejected",    label: "Rejected",    bg: "bg-red-50",     iconBg: "bg-red-100",     color: "text-red-500",     icon: XCircle      },
            ] as const
          ).map(({ key, label, bg, iconBg, color, icon: Icon }) => (
            <div
              key={key}
              className={`relative bg-white rounded-xl border-2 transition-all duration-300 ease-in-out cursor-pointer p-5 hover:shadow-xl hover:-translate-y-1 ${
                statusFilter === key
                  ? "border-violet-500 shadow-md shadow-violet-100"
                  : "border-gray-200"
              }`}
              onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
            >
              <div className="flex items-center gap-4">
                <div className={`p-3 ${iconBg} rounded-xl`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">{label}</p>
                  <p className="text-2xl font-bold text-foreground tracking-tight">{counts[key]}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or skills…"
            className="pl-10 h-10 bg-white border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all"
          />
        </div>

        {/* Applicants List */}
        <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <CardHeader className="pb-3 border-b border-gray-100">
            <CardTitle className="text-base font-semibold text-gray-900">Candidate List</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center items-center h-36">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-4 sm:p-6">
                <div className="flex flex-col items-center justify-center py-16 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
                  <Users className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-sm font-semibold text-foreground">
                    {applications.length === 0 ? "No applications yet" : "No candidates match your search"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {filtered.map((app) => {
                  const cfg = STATUS_CONFIG[app.status];
                  const isUpdating = updating === app.id;
                  const skills =
                    app.student_skills?.split(",").map((s) => s.trim()).filter(Boolean) || [];

                  return (
                    <div
                      key={app.id}
                      className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors duration-150"
                    >
                      {/* Left */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 bg-gradient-to-br from-violet-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                          <span className="text-sm font-semibold text-white">
                            {app.student_name[0]?.toUpperCase() || "?"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm">{app.student_name}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            <span className="truncate">{app.student_email}</span>
                          </p>
                          {skills.length > 0 && (
                            <div className="hidden sm:flex flex-wrap gap-1 mt-1.5">
                              {skills.slice(0, 3).map((s) => (
                                <span key={s} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">
                                  {s}
                                </span>
                              ))}
                              {skills.length > 3 && (
                                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-md">
                                  +{skills.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: status + actions */}
                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${cfg.classes}`}>
                          {cfg.label}
                        </span>

                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs gap-1.5 border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-violet-700 hover:border-violet-300 transition-all duration-200 hidden sm:flex rounded-lg"
                          onClick={() => setProfileApp(app)}
                        >
                          <Eye className="w-3.5 h-3.5" /> Profile
                        </Button>

                        {/* Shortlist */}
                        {app.status === "applied" && (
                          <Button
                            size="sm"
                            className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.03] hover:shadow-md text-white h-8 text-xs gap-1.5 rounded-lg transition-all duration-200"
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
                            className="h-8 text-xs gap-1.5 border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:scale-[1.03] transition-all duration-200 rounded-lg"
                            disabled={isUpdating}
                            onClick={() => updateStatus(app.id, "selected")}
                          >
                            {isUpdating ? (
                              <div className="w-3 h-3 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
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
                            className="text-red-500 border-red-200 hover:bg-red-50 hover:scale-[1.03] transition-all duration-200 h-8 text-xs gap-1.5 rounded-lg"
                            disabled={isUpdating}
                            onClick={() => updateStatus(app.id, "rejected")}
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </Button>
                        )}

                        {app.status === "selected" && (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-2.5 py-1 rounded-md font-medium">
                            <CheckCircle2 className="w-3 h-3" /> Selected
                          </span>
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
  );
}
