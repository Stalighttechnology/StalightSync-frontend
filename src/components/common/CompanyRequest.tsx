// src/pages/public/CompanyRequest.tsx
"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Building2, Mail, Globe, User, Phone,
  CheckCircle2, Clock, XCircle, Loader2, ChevronRight,
  ArrowLeft, Copy, Eye, EyeOff, FileText, Upload,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

interface FormState {
  company_name: string; website: string; description: string;
  email: string; phone: string;
  address: string; city: string; state: string; pincode: string;
  contact_person_name: string; contact_person_email: string; contact_person_phone: string;
  contact_person_designation: string;
  logo: File | null; mou: File | null;
}

const EMPTY: FormState = {
  company_name: "", website: "", description: "",
  email: "", phone: "",
  address: "", city: "", state: "", pincode: "",
  contact_person_name: "", contact_person_email: "", contact_person_phone: "",
  contact_person_designation: "", logo: null, mou: null,
};

interface StatusData {
  id: number; company_name: string; email: string; contact_email?: string;
  status: "pending" | "approved" | "rejected";
  generated_password: string | null; created_at: string;
}

const StatusBadge = ({ status }: { status: string }) => {
  if (status === "pending")
    return <Badge className="bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1.5 px-3 py-1"><Clock className="w-3.5 h-3.5" /> Pending Review</Badge>;
  if (status === "approved")
    return <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5 px-3 py-1"><CheckCircle2 className="w-3.5 h-3.5" /> Approved</Badge>;
  return <Badge className="bg-red-100 text-red-800 border border-red-300 flex items-center gap-1.5 px-3 py-1"><XCircle className="w-3.5 h-3.5" /> Rejected</Badge>;
};

export default function CompanyRequest() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusEmail, setStatusEmail] = useState("");
  const [statusData, setStatusData] = useState<StatusData | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [view, setView] = useState<"form" | "status">("form");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const set = (k: keyof FormState, v: any) => setForm(p => ({ ...p, [k]: v }));
  const isValidPhone = (phone: string) => {
  return /^(\+91)?[6-9]\d{9}$/.test(phone.trim());
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitting(true);

  try {
    if (!isValidPhone(form.phone)) {
      toast.error("Enter a valid company phone number");
      setSubmitting(false);
      return;
    }

    if (!isValidPhone(form.contact_person_phone)) {
      toast.error("Enter a valid contact person phone number");
      setSubmitting(false);
      return;
    }

    if (!form.description || !form.description.trim()) {
      toast.error("Description is required");
      setSubmitting(false);
      return;
    }

    if (!form.logo) {
      toast.error("Company logo is required");
      setSubmitting(false);
      return;
    }

    if (!form.mou) {
      toast.error("MOU document is required");
      setSubmitting(false);
      return;
    }

    const fd = new FormData();
    fd.append("company_name", form.company_name);
    fd.append("description", form.description);
    fd.append("email", form.email);
    fd.append("phone", form.phone);
    fd.append("website", form.website);
    fd.append("address", form.address);
    fd.append("city", form.city);
    fd.append("state", form.state);
    fd.append("pincode", form.pincode);
    fd.append("contact_person_name", form.contact_person_name);
    fd.append("contact_person_email", form.contact_person_email);
    fd.append("contact_person_phone", form.contact_person_phone);
    fd.append("contact_person_designation", form.contact_person_designation);

    if (form.logo) fd.append("logo", form.logo);
    if (form.mou) fd.append("mou", form.mou);

    const res = await fetch(`${API_BASE}/company/onboarding/`, {
      method: "POST",
      body: fd
    });

    let data: any = null;
    try {
      data = await res.json();
    } catch (parseErr) {
      console.warn('Non-JSON response from onboarding POST', parseErr);
    }

    if (!res.ok) {
      const msg = data && (Object.values(data).flat().join(', ') || data.error) ? Object.values(data).flat().join(', ') || data.error : `${res.status} ${res.statusText}`;
      console.error('Onboarding submit failed:', res.status, res.statusText, data);
      if (res.status === 404) {
        throw new Error('Endpoint not found (404). Please check the server URL or contact admin.');
      }
      throw new Error(msg || 'Submission failed');
    }

    setStatusData(data?.request || null);
    setView("status");
    toast.success("Request submitted!");

  } catch (err: any) {
    toast.error(err.message || "Submission failed");
  } finally {
    setSubmitting(false);
  }
};

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusEmail.trim()) return;
    setChecking(true);
    try {
      const url = `${API_BASE}/company/onboarding/status/${encodeURIComponent(statusEmail.trim())}/`;
      const res  = await fetch(url);
      let data: any = null;
      try {
        data = await res.json();
      } catch (parseErr) {
        console.warn('Non-JSON response from onboarding status', parseErr);
      }

      if (!res.ok) {
        console.error('Status check failed', res.status, res.statusText, data);
        if (res.status === 404) throw new Error('No onboarding request found for this email (404)');
        throw new Error((data && (data.error || JSON.stringify(data))) || `${res.status} ${res.statusText}`);
      }

      setStatusData(data);
      setView("status");
    } catch (err: any) {
      toast.error(err.message || "No request found for this email");
    } finally {
      setChecking(false);
    }
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  const Dialog = ({ open, onOpenChange, children }: any) => {
    return open ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm duration-200">{children}</div> : null
  }
  const DialogContent = ({ children }: any) => (
    <div className="relative bg-white dark:bg-gray-900 rounded-lg p-6 max-w-lg w-full shadow-xl duration-200">{children}</div>
  )
  const DialogHeader = ({ children }: any) => <div className="mb-4">{children}</div>
  const DialogTitle = ({ children }: any) => <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{children}</h3>
  const DialogDescription = ({ children }: any) => <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{children}</p>
  const DialogFooter = ({ children }: any) => <div className="flex justify-end gap-2">{children}</div>

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Company Onboarding</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Register your company to access the recruitment platform</p>
          </div>
        </div>

        {/* Tabs */}
        <Card className="border border-gray-200 dark:border-gray-800 shadow-sm">
          <CardContent className="p-2">
            <div className="grid grid-cols-2 gap-2">
              {(["form", "status"] as const).map(v => (
                <Button key={v} variant={view === v ? "default" : "ghost"}
                  onClick={() => { setView(v); if (v === "form") setStatusData(null); }}
                  className={`h-12 transition-all duration-200 ${view === v ? "bg-[#9333ea] hover:bg-purple-700 text-white shadow-md" : "text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"}`}>
                  {v === "form" ? "Submit New Request" : "Check Status"}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── FORM ── */}
        {view === "form" && (
          <Card className="border border-gray-200 dark:border-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg transition-colors duration-200">
                  <FileText className="w-5 h-5 text-[#9333ea] dark:text-purple-400" />
                </div>
                Company Onboarding Request
              </CardTitle>
              <CardDescription>Fill all sections. Admin will review within 24 hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">

                {/* Company Info */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Building2 className="w-4 h-4" /> Company Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Company Name *</Label>
                      <Input required value={form.company_name} onChange={e => set("company_name", e.target.value)} placeholder="Enter your company name (e.g. Stalight Technologies)" className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Website</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" value={form.website} onChange={e => set("website", e.target.value)} placeholder="Enter your company website (e.g. https://www.stalight.com)" />
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <Label className="text-gray-900 dark:text-white">Description *</Label>
                      <Textarea required rows={4} value={form.description}
                        onChange={e => set("description", e.target.value)}
                        placeholder="Provide a brief description of your company's core operations, industry, and hiring needs..." className="resize-none transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Company Email *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="Enter your company email (e.g. contact@stalight.com)" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Company Phone *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="Enter your company phone (e.g. +91 98765 43210)" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-900 dark:text-white">Address *</Label>
                    <Textarea required rows={3} value={form.address}
                      onChange={e => set("address", e.target.value)}
                      placeholder="Enter your company address (e.g. 123 Tech Park, 4th Block, Koramangala)" className="resize-none transition-all duration-200 focus-visible:border-purple-500" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">City *</Label>
                      <Input required value={form.city} onChange={e => set("city", e.target.value)} placeholder="Enter city (e.g. Bengaluru)" className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">State *</Label>
                      <Input required value={form.state} onChange={e => set("state", e.target.value)} placeholder="Enter state (e.g. Karnataka)" className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Pincode *</Label>
                      <Input required value={form.pincode} onChange={e => set("pincode", e.target.value)} placeholder="Enter pincode (e.g. 560001)" className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-900 dark:text-white">Company Logo</Label>
                    <label className="flex items-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900 hover:border-purple-400 transition-all duration-200">
                      <Upload className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{form.logo ? form.logo.name : "Upload logo (PNG/JPG)"}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={e => set("logo", e.target.files?.[0] || null)} />
                    </label>
                  </div>
                </section>

                <div className="h-px bg-gray-200 dark:bg-gray-800" />

                {/* Contact */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <User className="w-4 h-4" /> Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Contact Person *</Label>
                      <Input required value={form.contact_person_name} onChange={e => set("contact_person_name", e.target.value)} placeholder="Enter contact person's name (e.g. Rohan Sharma)" className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Official Email *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="email" value={form.contact_person_email}
                          onChange={e => set("contact_person_email", e.target.value)} placeholder="Enter official email (e.g. rohan.sharma@stalight.com)" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Phone *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="tel" value={form.contact_person_phone}
                          onChange={e => set("contact_person_phone", e.target.value)} placeholder="Enter phone number (e.g. +91 98765 43210)" />
                      </div>
                    </div>
                    <div className="space-y-2 md:col-span-3">
                      <Label className="text-gray-900 dark:text-white">Designation *</Label>
                      <Input required value={form.contact_person_designation}
                        onChange={e => set("contact_person_designation", e.target.value)}
                        placeholder="Enter designation (e.g. Head of Talent Acquisition)" className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                  </div>
                </section>

                <div className="h-px bg-gray-200 dark:bg-gray-800" />

                {/* MOU */}
                <section className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Verification Documents
                  </h3>
                  <div className="space-y-2">
                    <Label className="text-gray-900 dark:text-white">MOU / Agreement Document</Label>
                    <label className="flex items-center gap-3 cursor-pointer border-2 border-dashed border-purple-300 dark:border-purple-900 rounded-lg px-4 py-6 hover:bg-[#f3e8ff] dark:hover:bg-purple-900/20 hover:border-purple-500 transition-all duration-200">
                      <Upload className="w-5 h-5 text-purple-500 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-[#9333ea] dark:text-purple-400">
                          {form.mou ? form.mou.name : "Click to upload MOU/Agreement"}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">PDF, DOC, DOCX up to 10MB</p>
                      </div>
                      <input type="file" accept=".pdf,.doc,.docx" className="hidden"
                        onChange={e => set("mou", e.target.files?.[0] || null)} />
                    </label>
                  </div>
                </section>

                <Button type="submit" disabled={submitting}
                  className="w-full h-12 bg-gradient-to-r from-purple-600 to-purple-700 hover:shadow-lg text-white font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:scale-105">
                  {submitting
                    ? <><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</>
                    : <><ChevronRight className="w-5 h-5" /> Submit Onboarding Request</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ── STATUS ── */}
        {view === "status" && (
          <div className="space-y-6">
            {!statusData && (
              <Card className="border border-gray-200 dark:border-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg transition-colors duration-200">
                      <Mail className="w-5 h-5 text-[#9333ea] dark:text-purple-400" />
                    </div>
                    Check Application Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCheck} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white">Email Address</Label>
                      <Input type="email" value={statusEmail}
                        onChange={e => setStatusEmail(e.target.value)}
                        placeholder="Enter registration email (e.g. rohan.sharma@stalight.com)" required className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <Button type="submit" disabled={checking}
                      className="w-full h-12 bg-gradient-to-r from-purple-600 to-purple-700 hover:shadow-lg text-white font-semibold transition-all duration-200">
                      {checking ? <><Loader2 className="w-5 h-5 animate-spin mr-2" />Checking...</> : "Check Status"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {statusData && (
              <Card className="border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                <div className={`h-2 w-full transition-colors duration-300 ${statusData.status === "approved" ? "bg-emerald-500" : statusData.status === "rejected" ? "bg-red-500" : "bg-amber-500"}`} />
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl transition-colors duration-200">
                        <Building2 className="w-6 h-6 text-[#9333ea] dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{statusData.company_name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{statusData.contact_email || statusData.email}</p>
                      </div>
                    </div>
                    <StatusBadge status={statusData.status} />
                  </div>

                  <div className="h-px bg-gray-200 dark:bg-gray-800" />

                  {statusData.status === "pending" && (
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 p-4 transition-all duration-200 hover:shadow-md">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-lg"><Clock className="w-5 h-5 text-amber-600" /></div>
                        <div>
                          <p className="font-semibold text-amber-900 dark:text-amber-100">Under Review</p>
                          <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">Our team will review within 24 hours.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {statusData.status === "rejected" && (
                    <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 p-4 transition-all duration-200 hover:shadow-md">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-red-100 dark:bg-red-800 rounded-lg"><XCircle className="w-5 h-5 text-red-600" /></div>
                        <div>
                          <p className="font-semibold text-red-900 dark:text-red-100">Not Approved</p>
                          <p className="text-sm text-red-800 dark:text-red-200 mt-1">Contact our support team for details.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {statusData.generated_password && (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800 p-6 space-y-4 transition-all duration-200 hover:shadow-md">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-600 rounded-lg"><CheckCircle2 className="w-5 h-5 text-white" /></div>
                        <div>
                          <p className="font-semibold text-emerald-900 dark:text-emerald-100">Account Created</p>
                          <p className="text-sm text-emerald-800 dark:text-emerald-200">Use these credentials to log in. Organization access is controlled by admin approval.</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {[
                          { label: "Email",    value: statusData.email },
                          { label: "Password", value: statusData.generated_password, isPass: true },
                        ].map(({ label, value, isPass }) => (
                          <div key={label} className="flex items-center justify-between rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-all duration-200">
                            <div className="flex-1">
                              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                              <p className="font-mono text-sm font-semibold text-gray-900 dark:text-white mt-1">
                                {isPass ? (showPass ? value : "••••••••••••") : value}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 ml-2">
                              {isPass && (
                                <Button variant="ghost" size="sm" onClick={() => setShowPass(!showPass)} className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" onClick={() => copy(value!, label)} className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                                <Copy className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Button onClick={() => navigate("/login", {
                        state: {
                          prefillEmail: statusData.email,
                          prefillPassword: statusData.generated_password,
                          fromOnboarding: true
                        },
                        replace: false
                      })}
                        className="w-full h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:shadow-lg text-white font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:scale-105">
                        <ChevronRight className="w-5 h-5" /> Proceed to Login
                      </Button>
                      <div className="mt-3">
                        <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)} className="w-full h-12 hover:shadow-md transition-all duration-200">
                          Delete Request
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Delete Confirmation Dialog */}
                  <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <div className="absolute inset-0 bg-black opacity-40" onClick={() => setIsDeleteDialogOpen(false)} />
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Request</DialogTitle>
                        <DialogDescription>Are you sure you want to delete this company request?</DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setIsDeleteDialogOpen(false)}
                          className="transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          Cancel
                        </Button>

                        <Button
                          variant="destructive"
                          disabled={deleting}
                          onClick={async () => {
                            try {
                              setDeleting(true)

                              const delUrl = `${API_BASE}/company/onboarding/${statusData?.id}/`;
                              const res = await fetch(delUrl, { method: "DELETE" })

                              if (!res.ok) {
                                let errText = `${res.status} ${res.statusText}`;
                                try {
                                  const payload = await res.json();
                                  errText = payload.error || JSON.stringify(payload);
                                } catch {
                                  // ignore parse error
                                }
                                console.error('Delete request failed', res.status, res.statusText);
                                throw new Error(errText || 'Delete failed');
                              }

                              toast.success("Request deleted successfully")
                              setStatusData(null)
                              setIsDeleteDialogOpen(false)
                              setView('form')

                            } catch (err) {
                              toast.error("Failed to delete request")
                            } finally {
                              setDeleting(false)
                            }
                          }}
                          className="transition-all duration-200 hover:shadow-md"
                        >
                          {deleting ? "Deleting..." : "Delete"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Button variant="ghost" onClick={() => { setStatusData(null); setStatusEmail(""); }}
                    className="flex items-center gap-2 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                    <ArrowLeft className="w-4 h-4" /> Check Another Email
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <Card className="border border-gray-200 dark:border-gray-800 shadow-sm bg-gray-50 dark:bg-gray-900/50 hover:shadow-md transition-all duration-200">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Already have an account?{" "}
              <button onClick={() => navigate("/login")} className="text-[#9333ea] dark:text-purple-400 font-semibold underline underline-offset-2 hover:text-[#9333ea] dark:hover:text-purple-300 transition-colors duration-200">
                Log in here
              </button>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
