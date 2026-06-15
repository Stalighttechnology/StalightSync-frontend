"use client";

import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Clock, CheckCircle2, XCircle, Plus, PauseCircle, Calendar } from "lucide-react";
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

interface OrganizationOption {
  id: number;
  name: string;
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
  const [available, setAvailable] = useState<OrganizationOption[]>([]);
  const [selectedOrg, setSelectedOrg] = useState("");
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await API.get("/company/organizations/");
      setOrganizations(res.data.organizations || []);
      setAvailable(res.data.available || []);
    } catch {
      toast.error("Failed to load organizations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const requestAccess = async () => {
    if (!selectedOrg) {
      toast.error("Select an organization");
      return;
    }

    setRequesting(true);
    try {
      await API.post("/company/organizations/", { organization_id: Number(selectedOrg) });
      toast.success("Organization access requested");
      setSelectedOrg("");
      fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to request access");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
        <div className="bg-white p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">Organizations</h2>
          <p className="text-[#6B7280] text-sm mt-1">Manage organization access for your company.</p>
        </div>

        <Card className="border border-[#E5E7EB] shadow-sm rounded-xl">
          <CardContent className="p-6 flex flex-col sm:flex-row gap-3">
            <select
              value={selectedOrg}
              onChange={(e) => setSelectedOrg(e.target.value)}
              className="h-11 flex-1 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4]/20 focus:border-[#6C3EF4] shadow-sm font-medium"
            >
              <option value="">Request new organization access</option>
              {available.map((org) => (
                <option key={org.id} value={org.id}>{org.name}</option>
              ))}
            </select>
            <Button
              onClick={requestAccess}
              disabled={requesting || !selectedOrg}
              className="h-11 bg-[#6C3EF4] hover:bg-[#5A32D6] text-white rounded-lg gap-2 font-semibold"
            >
              <Plus className="w-4 h-4 text-white" /> Request Access
            </Button>
          </CardContent>
        </Card>

        <Card className="border border-[#E5E7EB] shadow-sm rounded-xl">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-[#6B7280]">Loading organizations...</div>
            ) : organizations.length === 0 ? (
              <div className="p-10 text-center">
                <Building2 className="w-10 h-10 text-[#9CA3AF] mx-auto mb-3" />
                <p className="font-semibold text-[#1F2937]">No organization requests yet</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB]">
                {organizations.map((org) => {
                  const isPaused = org.status === 'approved' && org.access_enabled === false;
                  const displayStatus = isPaused ? 'paused' : org.status;
                  const Icon = (displayStatus && statusIcon[displayStatus as keyof typeof statusIcon]) || Building2;
                  const borderClass = (displayStatus && statusClass[displayStatus as keyof typeof statusClass]) || "bg-gray-50 text-gray-700 border-gray-200";
                  
                  return (
                    <div key={org.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
