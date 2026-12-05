"use client";

import { useEffect, useState } from "react";
import { API, authenticatedFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Clock, CheckCircle2, XCircle, FileText, Upload, PauseCircle, Calendar } from "lucide-react";
import { toast } from "sonner";

interface CompanyOrganization {
  id: number;
  organization_id: number;
  organization_name: string;
  status: "pending" | "approved" | "rejected";
  access_enabled: boolean;
  pause_reason?: string;
  paused_at?: string;
}

const statusIcon = {
  approved: CheckCircle2,
  pending: Clock,
  rejected: XCircle,
  paused: PauseCircle,
};

const statusClass = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  paused: "bg-orange-50 text-orange-700 border-orange-200",
};

export default function CompanyOrganizations() {
  const [organizations, setOrganizations] = useState<CompanyOrganization[]>([]);
  const [orgKey, setOrgKey] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolvedOrg, setResolvedOrg] = useState<any | null>(null);
  const [mouFile, setMouFile] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await API.get("/company/organizations/");
      setOrganizations(res.data.organizations || []);
    } catch {
      toast.error("Failed to load organizations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resolveOrgKey = async () => {
    if (!orgKey.trim()) {
      toast.error("Enter an organization key");
      return;
    }
    setResolving(true);
    setResolvedOrg(null);
    setMouFile(null);
    setConfirmed(false);
    try {
      const res = await API.get(`/company/organizations/?org_key=${encodeURIComponent(orgKey.trim())}`);
      if (res.data.success && res.data.organization) {
        if (res.data.already_requested) {
          toast.info("You have already requested access to this organization");
        }
        setResolvedOrg({
          ...res.data.organization,
          already_requested: res.data.already_requested
        });
        toast.success("Organization resolved successfully!");
      } else {
        toast.error("Failed to find organization");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Organization not found for this key");
    } finally {
      setResolving(false);
    }
  };

  const requestAccess = async () => {
    if (!resolvedOrg) {
      toast.error("Select/Resolve an organization first");
      return;
    }
    if (!mouFile) {
      toast.error("Please select an MOU/Agreement document to upload");
      return;
    }
    if (!confirmed) {
      toast.error("Please confirm the details are correct");
      return;
    }

    setRequesting(true);
    try {
      const fd = new FormData();
      fd.append("organization_id", resolvedOrg.id.toString());
      fd.append("mou", mouFile);

      const res = await authenticatedFetch("/company/organizations/", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload?.error || payload?.detail || "Failed to request access");
      }

      toast.success("Organization access request submitted to admin!");
      setResolvedOrg(null);
      setOrgKey("");
      setMouFile(null);
      setConfirmed(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to request access");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      <div className="bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Organizations</h2>
        <p className="text-[#6B7280] text-sm mt-1">Manage organization access for your company.</p>
      </div>

      <Card className="border border-[#E5E7EB] shadow-sm rounded-xl overflow-hidden bg-white">
        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Enter Organization Key</label>
              <input
                type="text"
                placeholder="Enter Organization Key"
                value={orgKey}
                onChange={(e) => setOrgKey(e.target.value)}
                className="w-full h-11 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm font-medium"
              />
            </div>
            <Button
              onClick={resolveOrgKey}
              disabled={resolving || !orgKey.trim()}
              className="h-11 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white rounded-lg gap-2 font-semibold px-6"
            >
              {resolving ? "Resolving..." : "Verify Key"}
            </Button>
          </div>

          {resolvedOrg && (
            <div className="mt-4 border border-purple-100 dark:border-purple-900/60 bg-purple-50/20 dark:bg-purple-950/10 rounded-xl p-6 space-y-4 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-400">Organization Name</p>
                  <p className="font-extrabold text-[#1F2937] dark:text-white text-base">{resolvedOrg.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-400">Organization Status</p>
                  <p className="inline-flex items-center gap-1.5 font-extrabold text-emerald-700 dark:text-emerald-400 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {resolvedOrg.status || "Active"}
                  </p>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-400">Organization Address</p>
                  <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm whitespace-pre-line leading-relaxed">{resolvedOrg.address}</p>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-400">Organization Admin Email</p>
                  <p className="font-bold text-slate-800 dark:text-gray-200 text-sm">{resolvedOrg.admin_email}</p>
                </div>
              </div>

              {resolvedOrg.already_requested ? (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-lg text-sm font-semibold text-amber-700 dark:text-amber-400">
                  You have already requested access to this organization. See status below.
                </div>
              ) : (
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-gray-800">
                  {/* MOU File Upload */}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Upload MOU / Agreement <span className="text-rose-500">*</span></label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        id="orgMou"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setMouFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <label
                        htmlFor="orgMou"
                        className="h-11 px-4 border border-dashed border-[#E5E7EB] hover:border-purple-500 rounded-lg flex items-center gap-2 text-sm text-slate-600 dark:text-gray-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800 font-semibold"
                      >
                        <Upload className="w-4 h-4 text-purple-600" />
                        {mouFile ? "Change File" : "Select MOU/Agreement File (PDF/Word)"}
                      </label>
                      {mouFile && (
                        <span className="text-xs text-slate-500 font-medium truncate flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
                          <FileText className="w-3.5 h-3.5 text-slate-500" />
                          {mouFile.name} ({(mouFile.size / (1024 * 1024)).toFixed(2)} MB)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Confirmation Checkbox */}
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="confirmOrg"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#6C3EF4] rounded cursor-pointer"
                    />
                    <label htmlFor="confirmOrg" className="text-xs font-bold text-gray-600 dark:text-gray-300 cursor-pointer select-none leading-relaxed">
                      I confirm that we want to request recruitment portal placement access to {resolvedOrg.name} and have attached the official agreement.
                    </label>
                  </div>

                  {/* Submit Request Button */}
                  <Button
                    onClick={requestAccess}
                    disabled={requesting || !mouFile || !confirmed}
                    className="w-full h-11 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white rounded-lg gap-2 font-semibold shadow-md"
                  >
                    {requesting ? "Submitting Access Request..." : "Submit Access Request to Admin"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-[#E5E7EB] shadow-sm rounded-xl">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-[#6B7280]">Loading organizations...</div>
          ) : organizations.length === 0 ? (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center text-muted-foreground">
                <Building2 className="w-10 h-10 mb-3 opacity-40" />
                <p className="text-sm font-semibold text-foreground">No organization requests yet</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#E5E7EB]">
              {organizations.map((org) => {
                const isPaused = org.status === 'approved' && org.access_enabled === false;
                const displayStatus = isPaused ? 'paused' : org.status;
                const Icon = (displayStatus && statusIcon[displayStatus as keyof typeof statusIcon]) || Building2;
                const borderClass = (displayStatus && statusClass[displayStatus as keyof typeof statusClass]) || "bg-gray-50 text-gray-700 border-gray-200";
                
                return (
                  <div key={org.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#F5F6FA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-[#6C3EF4]" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#1F2937]">{org.organization_name}</p>
                        {isPaused && (
                          <div className="mt-1 space-y-1">
                            {org.paused_at && (
                              <p className="text-xs text-[#6B7280] flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Paused on: {new Date(org.paused_at).toLocaleDateString()}
                              </p>
                            )}
                            {org.pause_reason && (
                              <p className="text-xs text-orange-700 bg-orange-50 px-2 py-1 rounded inline-block">
                                Reason: {org.pause_reason}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-bold capitalize whitespace-nowrap self-start sm:self-auto ${borderClass}`}>
                      <Icon className="w-3.5 h-3.5" /> {displayStatus || 'unknown'}
                    </span>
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
