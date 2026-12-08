"use client";

import { useEffect, useState } from "react";
import { API, authenticatedFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableRowsSkeleton } from "@/components/common/PageSkeletons";
import { Building2, Clock, CheckCircle2, XCircle, FileText, Upload, PauseCircle, Calendar, KeyRound, Loader2, ShieldCheck } from "lucide-react";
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
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40",
  pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40",
  rejected: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800/40",
  paused: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-800/40",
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">Organizations</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage organization access and onboarding requests for your company.
          </p>
        </div>
        {organizations.length > 0 && (
          <Badge variant="outline" className="text-xs font-semibold px-3 py-1.5 rounded-full w-fit">
            {organizations.length} organization{organizations.length !== 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      {/* Connect New Organization */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-primary" />
            Connect an Organization
          </CardTitle>
          <CardDescription className="text-xs">
            Enter an organization key to verify details and submit an access request.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="orgKeyInput" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Organization Key
              </Label>
              <Input
                id="orgKeyInput"
                type="text"
                placeholder="Enter organization key..."
                value={orgKey}
                onChange={(e) => setOrgKey(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && orgKey.trim() && !resolving && resolveOrgKey()}
                className="h-10 rounded-xl"
              />
            </div>
            <Button
              onClick={resolveOrgKey}
              disabled={resolving || !orgKey.trim()}
              className="h-10 rounded-xl gap-2 font-semibold px-5 shrink-0"
            >
              {resolving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Verify Key
                </>
              )}
            </Button>
          </div>

          {resolvedOrg && (
            <div className="mt-2 border border-primary/20 bg-primary/5 rounded-xl p-5 space-y-4 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Organization Name</p>
                  <p className="font-bold text-foreground text-base">{resolvedOrg.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Organization Status</p>
                  <p className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    <CheckCircle2 className="w-4 h-4" /> {resolvedOrg.status || "Active"}
                  </p>
                </div>
                {resolvedOrg.address && (
                  <div className="space-y-1 md:col-span-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Organization Address</p>
                    <p className="font-medium text-foreground/80 text-sm whitespace-pre-line leading-relaxed">{resolvedOrg.address}</p>
                  </div>
                )}
                {resolvedOrg.admin_email && (
                  <div className="space-y-1 md:col-span-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Organization Admin Email</p>
                    <p className="font-semibold text-foreground text-sm">{resolvedOrg.admin_email}</p>
                  </div>
                )}
              </div>

              {resolvedOrg.already_requested ? (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-400">
                  You have already requested access to this organization. See status below.
                </div>
              ) : (
                <div className="space-y-4 pt-4 border-t border-border">
                  {/* MOU File Upload */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-foreground">
                      Upload MOU / Agreement <span className="text-destructive">*</span>
                    </Label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        type="file"
                        id="orgMou"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setMouFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <label
                        htmlFor="orgMou"
                        className="h-10 px-4 border border-dashed border-border hover:border-primary rounded-xl flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer hover:bg-muted/50 font-semibold transition-colors"
                      >
                        <Upload className="w-4 h-4 text-primary" />
                        {mouFile ? "Change File" : "Select MOU/Agreement File (PDF/Word)"}
                      </label>
                      {mouFile && (
                        <span className="text-xs text-muted-foreground font-medium truncate flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-lg">
                          <FileText className="w-3.5 h-3.5" />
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
                      className="mt-0.5 w-4 h-4 accent-primary rounded cursor-pointer"
                    />
                    <label htmlFor="confirmOrg" className="text-xs font-medium text-muted-foreground cursor-pointer select-none leading-relaxed">
                      I confirm that we want to request recruitment portal placement access to <span className="font-semibold text-foreground">{resolvedOrg.name}</span> and have attached the official agreement.
                    </label>
                  </div>

                  {/* Submit Request Button */}
                  <Button
                    onClick={requestAccess}
                    disabled={requesting || !mouFile || !confirmed}
                    className="w-full h-10 rounded-xl gap-2 font-semibold shadow-sm"
                  >
                    {requesting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting Access Request...
                      </>
                    ) : (
                      "Submit Access Request to Admin"
                    )}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Organizations List */}
      <Card>
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            Organization Access History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-5">
              <TableRowsSkeleton rows={3} />
            </div>
          ) : organizations.length === 0 ? (
            <div className="p-6">
              <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border border-dashed border-border bg-muted/20 text-center text-muted-foreground">
                <Building2 className="w-10 h-10 mb-3 opacity-40" />
                <p className="text-sm font-semibold text-foreground">No organization requests yet</p>
                <p className="text-xs mt-1">Verify an organization key above to request access.</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {organizations.map((org) => {
                const isPaused = org.status === 'approved' && org.access_enabled === false;
                const displayStatus = isPaused ? 'paused' : org.status;
                const Icon = (displayStatus && statusIcon[displayStatus as keyof typeof statusIcon]) || Building2;
                const borderClass = (displayStatus && statusClass[displayStatus as keyof typeof statusClass]) || "bg-muted text-muted-foreground border-border";

                return (
                  <div key={org.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground text-sm truncate">{org.organization_name}</p>
                        {isPaused && (
                          <div className="mt-1 space-y-1">
                            {org.paused_at && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Paused on: {new Date(org.paused_at).toLocaleDateString()}
                              </p>
                            )}
                            {org.pause_reason && (
                              <p className="text-xs text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/30 px-2 py-0.5 rounded inline-block">
                                Reason: {org.pause_reason}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold capitalize whitespace-nowrap self-start sm:self-auto ${borderClass}`}>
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
