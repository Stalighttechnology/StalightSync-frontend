// src/pages/student/StudentCompanies.tsx
"use client";

import { useEffect, useState } from "react";
import {API} from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Building2, Briefcase, Package, Search,
  CheckCircle2, Target, Send
} from "lucide-react";
import { toast } from "sonner";

interface AssignedCompany {
  id: number;
  companyName: string;
  jobRole: string;
  jobDescription: string;
  requiredSkills: string;
  package: string;
  hasApplied: boolean;
  assignedAt: string;
}

export default function StudentCompanies() {
  const [companies, setCompanies] = useState<AssignedCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const fetchCompanies = () => {
  setLoading(true);

  API.get("/student/companies/")
    .then((res) => setCompanies(res.data?.companies || []))
    .catch(() => toast.error("Failed to load companies"))
    .finally(() => setLoading(false));
};

  useEffect(() => { fetchCompanies(); }, []);

  const handleApply = async (companyId: number, companyName: string) => {
    setApplying(companyId);
    try {
  const res = await API.post(`/student/apply/${companyId}/`, {});

  toast.success(res.data?.message || `Applied to ${companyName}!`);

  // Update local state so button disables immediately
  setCompanies((prev) =>
    prev.map((c) =>
      c.id === companyId ? { ...c, hasApplied: true } : c
    )
  );
} catch (err: any) {
  toast.error(err?.response?.data?.error || "Application failed");
} finally {
  setApplying(null);
}
  };

  const filtered = companies.filter(
    (c) =>
      c.companyName.toLowerCase().includes(search.toLowerCase()) ||
      c.jobRole.toLowerCase().includes(search.toLowerCase()) ||
      c.requiredSkills.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Companies</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Companies assigned to you for recruitment
          </p>
        </div>
        {companies.length > 0 && (
          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-700 px-4 py-2 text-base">
            {companies.length} compan{companies.length !== 1 ? "ies" : "y"}
          </Badge>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Assigned</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {companies.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Applied</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {companies.filter((c) => c.hasApplied).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 dark:bg-amber-900 rounded-lg">
                <Send className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {companies.filter((c) => !c.hasApplied).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company, role, or skills…"
          className="pl-9"
        />
      </div>

      {/* Company Cards */}
      {loading ? (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-gray-500 dark:text-gray-400">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-semibold">
              {companies.length === 0
                ? "No companies assigned yet"
                : "No companies match your search"}
            </p>
            {companies.length === 0 && (
              <p className="text-sm mt-1">
                The admin will assign companies to you soon
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          {filtered.map((company) => {
            const skills = company.requiredSkills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
            const isApplying = applying === company.id;

            return (
              <Card
                key={company.id}
                className={`border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                  company.hasApplied
                    ? "border-green-200 dark:border-green-800"
                    : ""
                }`}
              >
                <CardContent className="p-6 space-y-4">
                  {/* Company header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {company.companyName}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <Briefcase className="w-3 h-3" /> {company.jobRole}
                        </p>
                      </div>
                    </div>
                    {company.hasApplied ? (
                      <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 border border-green-200 dark:border-green-700 gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Applied
                      </Badge>
                    ) : (
                      <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 border border-blue-200 dark:border-blue-700">
                        Open
                      </Badge>
                    )}
                  </div>

                  {/* Package */}
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Package className="w-3.5 h-3.5" />
                    <span className="font-medium text-gray-900 dark:text-white">
                      {company.package}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                    {company.jobDescription}
                  </p>

                  {/* Skills */}
                  {skills.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1 mb-2">
                        <Target className="w-3 h-3" /> Required Skills
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((s) => (
                          <Badge key={s} variant="secondary" className="text-xs">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Apply Button */}
                  <Button
                    className={`w-full gap-2 ${
                      company.hasApplied
                        ? "bg-green-600 hover:bg-green-600 cursor-not-allowed opacity-80"
                        : "bg-blue-600 hover:bg-blue-700"
                    } text-white`}
                    disabled={company.hasApplied || isApplying}
                    onClick={() =>
                      !company.hasApplied &&
                      handleApply(company.id, company.companyName)
                    }
                  >
                    {isApplying ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : company.hasApplied ? (
                      <><CheckCircle2 className="w-4 h-4" /> Already Applied</>
                    ) : (
                      <><Send className="w-4 h-4" /> Apply Now</>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
