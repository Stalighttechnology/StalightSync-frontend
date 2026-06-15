// src/pages/public/CompanyRequest.tsx
"use client";

import { useState, useEffect } from "react";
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
  Check, ChevronLeft, ShieldCheck, FileCheck, Trash2, KeyRound
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

interface FormState {
  company_name: string;
  website: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contact_person_name: string;
  contact_person_email: string;
  contact_person_phone: string;
  contact_person_designation: string;
  logo: File | null;
  mou: File | null;
  org_key: string;
}

const EMPTY: FormState = {
  company_name: "",
  website: "",
  description: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  contact_person_name: "",
  contact_person_email: "",
  contact_person_phone: "",
  contact_person_designation: "",
  logo: null,
  mou: null,
  org_key: "",
};

interface StatusData {
  id: number;
  company_name: string;
  email: string;
  contact_email?: string;
  status: "pending" | "approved" | "rejected";
  generated_password: string | null;
  created_at: string;
}

const StatusBadge = ({ status }: { status: string }) => {
  if (status === "pending")
    return (
      <Badge className="bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1.5 px-3 py-1">
        <Clock className="w-3.5 h-3.5" /> Pending Review
      </Badge>
    );
  if (status === "approved")
    return (
      <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5 px-3 py-1">
        <CheckCircle2 className="w-3.5 h-3.5" /> Approved
      </Badge>
    );
  return (
    <Badge className="bg-red-100 text-red-800 border border-red-300 flex items-center gap-1.5 px-3 py-1">
      <XCircle className="w-3.5 h-3.5" /> Rejected
    </Badge>
  );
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
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Wizard States
  const [step, setStep] = useState(1);
  const [declaration, setDeclaration] = useState(false);

  // OTP Verification States
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailSending, setEmailSending] = useState(false);

  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [phoneVerifying, setPhoneVerifying] = useState(false);
  const [phoneSending, setPhoneSending] = useState(false);

  // Domain Verification simulation
  const [domainChecking, setDomainChecking] = useState(false);
  const [domainChecked, setDomainChecked] = useState(false);

  useEffect(() => {
    if (step === 2 && !domainChecked) {
      setDomainChecking(true);
      const t = setTimeout(() => {
        setDomainChecking(false);
        setDomainChecked(true);
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [step, domainChecked]);

  const set = (k: keyof FormState, v: any) => setForm(p => ({ ...p, [k]: v }));

  const isValidPhone = (phone: string) => {
    return /^(\+91)?[6-9]\d{9}$/.test(phone.trim());
  };

  const handleSendEmailOtp = async () => {
    if (!form.email || !form.email.includes("@")) {
      toast.error("Please enter a valid company email first");
      return;
    }
    setEmailSending(true);
    try {
      const res = await fetch(`${API_BASE}/company/onboarding/send-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "email", target: form.email.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send verification email");
      }
      setEmailOtpSent(true);
      toast.success("Verification code sent to " + form.email + "!");
    } catch (err: any) {
      toast.error(err.message || "Failed to send OTP code");
    } finally {
      setEmailSending(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!emailOtp.trim()) {
      toast.error("Please enter the verification code");
      return;
    }
    setEmailVerifying(true);
    try {
      const res = await fetch(`${API_BASE}/company/onboarding/verify-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: form.email.trim(), otp: emailOtp.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid verification code");
      }
      setEmailVerified(true);
      toast.success("Email verified successfully!");
    } catch (err: any) {
      toast.error(err.message || "Invalid OTP code");
    } finally {
      setEmailVerifying(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    if (!isValidPhone(form.phone)) {
      toast.error("Please enter a valid company phone number first");
      return;
    }
    setPhoneSending(true);
    try {
      const res = await fetch(`${API_BASE}/company/onboarding/send-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "phone", target: form.phone.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send verification SMS");
      }
      setPhoneOtpSent(true);
      toast.success("Verification code sent! Check console / server log.");
    } catch (err: any) {
      toast.error(err.message || "Failed to send OTP code");
    } finally {
      setPhoneSending(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (!phoneOtp.trim()) {
      toast.error("Please enter the verification code");
      return;
    }
    setPhoneVerifying(true);
    try {
      const res = await fetch(`${API_BASE}/company/onboarding/verify-otp/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: form.phone.trim(), otp: phoneOtp.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid verification code");
      }
      setPhoneVerified(true);
      toast.success("Phone number verified successfully!");
    } catch (err: any) {
      toast.error(err.message || "Invalid OTP code");
    } finally {
      setPhoneVerifying(false);
    }
  };

  // Step validation rules
  const isStepValid = () => {
    if (step === 1) {
      return (
        form.company_name.trim() !== "" &&
        form.website.trim() !== "" &&
        form.description.trim() !== "" &&
        form.email.trim() !== "" &&
        form.phone.trim() !== "" &&
        form.address.trim() !== "" &&
        form.city.trim() !== "" &&
        form.state.trim() !== "" &&
        form.pincode.trim() !== "" &&
        form.logo !== null &&
        form.org_key.trim() !== ""
      );
    }
    if (step === 2) {
      return (
        form.contact_person_name.trim() !== "" &&
        form.contact_person_email.trim() !== "" &&
        form.contact_person_phone.trim() !== "" &&
        form.contact_person_designation.trim() !== ""
      );
    }
    if (step === 3) {
      return form.mou !== null;
    }
    if (step === 4) {
      return declaration;
    }
    return true;
  };

  const nextStep = () => {
    if (step === 1) {
      if (!isValidPhone(form.phone)) {
        toast.error("Enter a valid company phone number");
        return;
      }
    }
    if (step === 2) {
      if (!isValidPhone(form.contact_person_phone)) {
        toast.error("Enter a valid contact person phone number");
        return;
      }
    }
    if (isStepValid()) {
      setStep(prev => Math.min(prev + 1, 4));
    } else {
      toast.error("Please fill and verify all required fields for this step");
    }
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!declaration) {
      toast.error("Please accept the declaration before submitting");
      return;
    }
    setSubmitting(true);

    try {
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
      fd.append("org_key", form.org_key);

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
        throw new Error(msg || 'Submission failed');
      }

      setStatusData(data?.request || null);
      setView("status");
      toast.success("Request submitted successfully!");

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
      const res = await fetch(url);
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
    return open ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm duration-200">{children}</div> : null;
  };
  const DialogContent = ({ children }: any) => (
    <div className="relative bg-white dark:bg-gray-900 rounded-lg p-6 max-w-lg w-full shadow-xl duration-200">{children}</div>
  );
  const DialogHeader = ({ children }: any) => <div className="mb-4">{children}</div>;
  const DialogTitle = ({ children }: any) => <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{children}</h3>;
  const DialogDescription = ({ children }: any) => <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{children}</p>;
  const DialogFooter = ({ children }: any) => <div className="flex justify-end gap-2">{children}</div>;

  // Wizard Stepper Indicator
  const steps = [
    { num: 1, label: "Company Info" },
    { num: 2, label: "Contact Info" },
    { num: 3, label: "Documents" },
    { num: 4, label: "Review & Submit" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 p-6 transition-colors duration-300">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
            <Building2 className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Company Onboarding</h1>
            <p className="text-slate-500 dark:text-gray-400 mt-2 font-semibold">Register your company to access the recruitment platform</p>
          </div>
        </div>

        {/* View Selection Tab */}
        <Card className="border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">
          <CardContent className="p-2">
            <div className="grid grid-cols-2 gap-2">
              {(["form", "status"] as const).map(v => (
                <Button key={v} variant={view === v ? "default" : "ghost"}
                  onClick={() => { setView(v); if (v === "form") setStatusData(null); }}
                  className={`h-12 transition-all duration-300 font-extrabold uppercase tracking-wider ${view === v ? "bg-[#9333ea] hover:bg-purple-700 text-white shadow-md rounded-xl" : "text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-xl"}`}>
                  {v === "form" ? "Submit New Request" : "Check Status"}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── WIZARD FORM ── */}
        {view === "form" && (
          <div className="space-y-6">
            {/* Stepper Progress Bar */}
            <div className="w-full bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-purple-100 dark:bg-purple-900/40 text-[#9333ea] font-extrabold flex items-center justify-center text-sm">
                    {step}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Current Step</p>
                    <h3 className="text-sm font-black text-slate-700 dark:text-slate-200">{steps[step - 1].label}</h3>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Onboarding Progress</p>
                  <p className="text-sm font-black text-purple-600 dark:text-purple-400">{Math.round((step / 4) * 100)}% Completed</p>
                </div>
              </div>

              {/* Graphical Steps */}
              <div className="relative mt-6 flex items-center justify-between">
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 dark:bg-gray-800 -translate-y-1/2 z-0" />
                <div className="absolute top-1/2 left-0 h-1 bg-[#9333ea] -translate-y-1/2 z-0 transition-all duration-500" style={{ width: `${((step - 1) / 3) * 100}%` }} />

                {steps.map(s => (
                  <button
                    key={s.num}
                    onClick={() => { if (s.num < step) setStep(s.num); }}
                    disabled={s.num > step}
                    className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 font-extrabold text-xs border-2 ${s.num < step
                        ? "bg-[#9333ea] border-[#9333ea] text-white shadow-md hover:scale-105"
                        : s.num === step
                          ? "bg-white dark:bg-gray-900 border-[#9333ea] text-[#9333ea] shadow-lg scale-110"
                          : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-400 cursor-not-allowed"
                      }`}
                  >
                    {s.num < step ? <Check className="w-4 h-4" /> : s.num}
                  </button>
                ))}
              </div>

              {/* Text labels for desktop */}
              <div className="hidden md:flex justify-between mt-3 px-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                {steps.map(s => (
                  <span key={s.num} className={s.num === step ? "text-[#9333ea] font-extrabold" : ""}>{s.label}</span>
                ))}
              </div>
            </div>

            {/* Main Card View */}
            <Card className="border border-slate-200 dark:border-gray-800 shadow-xl overflow-hidden bg-white dark:bg-gray-900 transition-all duration-300">
              <CardHeader className="border-b border-slate-100 dark:border-gray-800/60 bg-slate-50/50 dark:bg-gray-900/50">
                <CardTitle className="flex items-center gap-2 text-xl font-bold">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-[#9333ea] dark:text-purple-400">
                    {step === 1 && <Building2 className="w-5 h-5" />}
                    {step === 2 && <User className="w-5 h-5" />}
                    {step === 3 && <FileText className="w-5 h-5" />}
                    {step === 4 && <FileCheck className="w-5 h-5" />}
                  </div>
                  {steps[step - 1].label}
                </CardTitle>
                <CardDescription>
                  {step === 1 && "Enter your primary organization details and branding logo."}
                  {step === 2 && "Specify details for the primary coordinator representing the organization."}
                  {step === 3 && "Upload signed MOU or placement partnership agreements."}
                  {step === 4 && "Review details carefully and submit for administrator audit."}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">

                {/* ── STEP 1: COMPANY INFORMATION ── */}
                {step === 1 && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Name <span className="text-rose-500">*</span></Label>
                        <Input required value={form.company_name} onChange={e => set("company_name", e.target.value)} placeholder="Enter your company name (e.g., Stalight Technologies)" className="transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Website URL <span className="text-rose-500">*</span></Label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" value={form.website} onChange={e => set("website", e.target.value)} placeholder="Enter company website (e.g., https://www.stalight.com)" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Organization Key <span className="text-rose-500">*</span></Label>
                        <div className="relative">
                          <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input required className="pl-9 transition-all duration-200 focus-visible:border-purple-500" value={form.org_key} onChange={e => set("org_key", e.target.value)} placeholder="Enter your organization key" />
                        </div>
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Description <span className="text-rose-500">*</span></Label>
                        <Textarea required rows={4} value={form.description}
                          onChange={e => set("description", e.target.value)}
                          placeholder="Briefly describe your company's services, culture, and hiring needs..." className="resize-none transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Email <span className="text-rose-500">*</span></Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="Enter company email (e.g., contact@stalight.com)" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Phone Number <span className="text-rose-500">*</span></Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="tel" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="Enter company phone (e.g., +91 73495 51102)" />
                        </div>
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Address <span className="text-rose-500">*</span></Label>
                        <Textarea required rows={2} value={form.address}
                          onChange={e => set("address", e.target.value)}
                          placeholder="Enter company headquarters address details..." className="resize-none transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">City <span className="text-rose-500">*</span></Label>
                        <Input required value={form.city} onChange={e => set("city", e.target.value)} placeholder="Enter city (e.g., Bengaluru)" className="transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">State <span className="text-rose-500">*</span></Label>
                        <Input required value={form.state} onChange={e => set("state", e.target.value)} placeholder="Enter state (e.g., Karnataka)" className="transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Postal Code <span className="text-rose-500">*</span></Label>
                        <Input required value={form.pincode} onChange={e => set("pincode", e.target.value)} placeholder="Enter postal code (e.g., 560001)" className="transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Company Logo Upload <span className="text-rose-500">*</span></Label>
                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-gray-800 rounded-xl px-4 py-8 hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:border-purple-400 dark:hover:border-purple-500 cursor-pointer transition-all duration-300">
                          <Upload className="w-8 h-8 text-slate-400 mb-2" />
                          <span className="text-sm font-semibold text-slate-600 dark:text-gray-300">
                            {form.logo ? form.logo.name : "Select Logo Image (PNG/JPG)"}
                          </span>
                          <span className="text-xs text-slate-400 mt-1">Recommended size: Square (512x512px)</span>
                          <input type="file" accept="image/*" className="hidden" onChange={e => set("logo", e.target.files?.[0] || null)} />
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 2: CONTACT INFORMATION ── */}
                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Primary Contact Name <span className="text-rose-500">*</span></Label>
                        <Input required value={form.contact_person_name} onChange={e => set("contact_person_name", e.target.value)} placeholder="Enter contact person's name (e.g., Ruthu Parinika)" className="transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Work Email <span className="text-rose-500">*</span></Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="email" value={form.contact_person_email}
                            onChange={e => set("contact_person_email", e.target.value)} placeholder="Enter work email (e.g., ruthu@stalight.com)" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Phone Number <span className="text-rose-500">*</span></Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input className="pl-9 transition-all duration-200 focus-visible:border-purple-500" required type="tel" value={form.contact_person_phone}
                            onChange={e => set("contact_person_phone", e.target.value)} placeholder="Enter contact phone (e.g., +91 98765 43210)" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-900 dark:text-white font-bold">Designation / Job Title <span className="text-rose-500">*</span></Label>
                        <Input required value={form.contact_person_designation}
                          onChange={e => set("contact_person_designation", e.target.value)}
                          placeholder="Enter job designation (e.g., HR Head / Talent Acquisition)" className="transition-all duration-200 focus-visible:border-purple-500" />
                      </div>
                    </div>
                  </div>
                )}

                {/* ── STEP 3: VERIFICATION DOCUMENTS ── */}
                {step === 3 && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="space-y-4">
                      <Label className="text-gray-900 dark:text-white font-bold">Upload MOU / Agreement <span className="text-rose-500">*</span></Label>

                      {!form.mou ? (
                        <label className="flex flex-col items-center justify-center border-2 border-dashed border-purple-300 dark:border-purple-900 rounded-xl px-4 py-10 hover:bg-[#f3e8ff]/40 dark:hover:bg-purple-900/10 hover:border-purple-500 cursor-pointer transition-all duration-300">
                          <Upload className="w-10 h-10 text-purple-500 mb-2" />
                          <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">
                            Click to upload MOU/Agreement Document
                          </span>
                          <span className="text-xs text-slate-400 mt-1">Supported file types: PDF, DOC, DOCX (Max 10MB)</span>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 10 * 1024 * 1024) {
                                  toast.error("File size exceeds 10MB limit");
                                  return;
                                }
                                set("mou", file);
                                toast.success("File selected: " + file.name);
                              }
                            }}
                          />
                        </label>
                      ) : (
                        <div className="flex items-center justify-between p-4 rounded-xl border border-purple-200 dark:border-purple-900/60 bg-[#9333ea]/5 dark:bg-purple-900/10 animate-in zoom-in-95 duration-200">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 dark:bg-purple-900/40 rounded-lg text-purple-600">
                              <FileText className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800 dark:text-gray-200 break-all">{form.mou.name}</p>
                              <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3.5 h-3.5" /> Selected ({(form.mou.size / (1024 * 1024)).toFixed(2)} MB)</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => set("mou", null)} className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20">
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── STEP 4: REVIEW & SUBMIT ── */}
                {step === 4 && (
                  <div className="space-y-6 animate-in fade-in duration-300">

                    {/* Company Information Summary */}
                    <div className="rounded-xl border border-slate-100 dark:border-gray-800 p-5 space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <Building2 className="w-4 h-4" /> Company Information
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Company Name</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.company_name}</p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Website</p>
                          <p className="font-bold text-[#9333ea] dark:text-purple-400 mt-0.5 truncate">{form.website}</p>
                        </div>
                        {form.org_key && (
                          <div>
                            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Organization Key</p>
                            <p className="font-bold text-purple-600 dark:text-purple-400 mt-0.5">{form.org_key}</p>
                          </div>
                        )}
                        <div className="sm:col-span-2">
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Description</p>
                          <p className="font-semibold text-slate-600 dark:text-gray-300 mt-0.5 whitespace-pre-wrap">{form.description}</p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Email</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.email}</p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Phone</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.phone}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Address</p>
                          <p className="font-semibold text-slate-600 dark:text-gray-300 mt-0.5">{form.address}, {form.city}, {form.state} - {form.pincode}</p>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information Summary */}
                    <div className="rounded-xl border border-slate-100 dark:border-gray-800 p-5 space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <User className="w-4 h-4" /> Contact Information
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Contact Name</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.contact_person_name}</p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Work Email</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.contact_person_email}</p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Contact Phone</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.contact_person_phone}</p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Designation</p>
                          <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5">{form.contact_person_designation}</p>
                        </div>
                      </div>
                    </div>

                    {/* Documents Summary */}
                    <div className="rounded-xl border border-slate-100 dark:border-gray-800 p-5 space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> Documents
                      </h4>
                      <div className="text-sm">
                        <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Uploaded File Name</p>
                        <p className="font-bold text-slate-800 dark:text-gray-200 mt-0.5 break-all">{form.mou?.name || 'No file selected'}</p>
                      </div>
                    </div>

                    {/* Declaration */}
                    <div className="flex items-start gap-3 p-4 bg-purple-50/40 dark:bg-purple-950/10 rounded-xl border border-purple-100 dark:border-purple-900/40">
                      <input
                        type="checkbox"
                        id="decl"
                        checked={declaration}
                        onChange={e => setDeclaration(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-[#9333ea] rounded transition-all cursor-pointer"
                      />
                      <label htmlFor="decl" className="text-xs font-bold text-slate-600 dark:text-gray-300 leading-relaxed cursor-pointer select-none">
                        I confirm that all information provided is accurate and belongs to the company I represent.
                      </label>
                    </div>
                  </div>
                )}

                {/* Footer Buttons Navigation */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-gray-800/80 pt-6 mt-6">
                  {step > 1 ? (
                    <Button type="button" onClick={prevStep} variant="outline" className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-xs px-6 py-5 rounded-xl transition-all duration-200">
                      <ChevronLeft className="w-4 h-4" /> Back
                    </Button>
                  ) : (
                    <div />
                  )}

                  {step < 4 ? (
                    <Button type="button" onClick={nextStep} disabled={!isStepValid()} className="bg-[#9333ea] hover:bg-purple-700 text-white flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-xs px-6 py-5 rounded-xl transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:pointer-events-none shadow-md">
                      Next <ChevronRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button type="submit" onClick={handleSubmit} disabled={!declaration || submitting} className="bg-gradient-to-r from-purple-600 to-purple-700 hover:shadow-lg text-white flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-xs px-8 py-5 rounded-xl transition-all duration-200 hover:scale-105 disabled:opacity-50 shadow-md">
                      {submitting ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                      ) : (
                        <>Submit Onboarding Request</>
                      )}
                    </Button>
                  )}
                </div>

              </CardContent>
            </Card>
          </div>
        )}

        {/* ── STATUS CHECK VIEW ── */}
        {view === "status" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {!statusData && (
              <Card className="border border-slate-200 dark:border-gray-800 shadow-xl bg-white dark:bg-gray-900 overflow-hidden">
                <CardHeader className="border-b border-slate-50 dark:border-gray-800/60 bg-slate-50/50 dark:bg-gray-900/50">
                  <CardTitle className="flex items-center gap-2">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-[#9333ea] dark:text-purple-400">
                      <Mail className="w-5 h-5" />
                    </div>
                    Check Application Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleCheck} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-gray-900 dark:text-white font-bold">Email Address</Label>
                      <Input type="email" value={statusEmail}
                        onChange={e => setStatusEmail(e.target.value)}
                        placeholder="Enter registered email (e.g., rohan.sharma@stalight.com)" required className="transition-all duration-200 focus-visible:border-purple-500" />
                    </div>
                    <Button type="submit" disabled={checking}
                      className="w-full h-12 bg-gradient-to-r from-purple-600 to-purple-700 hover:shadow-lg text-white font-semibold transition-all duration-300 rounded-xl hover:scale-105 shadow-md">
                      {checking ? <><Loader2 className="w-5 h-5 animate-spin mr-2" />Checking...</> : "Check Status"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {statusData && (
              <Card className="border border-slate-200 dark:border-gray-800 shadow-xl overflow-hidden bg-white dark:bg-gray-900">
                <div className={`h-2 w-full transition-colors duration-300 ${statusData.status === "approved" ? "bg-emerald-500" : statusData.status === "rejected" ? "bg-red-500" : "bg-amber-500"}`} />
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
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
                    <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-200 dark:border-amber-800 p-4 transition-all duration-200">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-lg"><Clock className="w-5 h-5 text-amber-600" /></div>
                        <div>
                          <p className="font-semibold text-amber-900 dark:text-amber-100">Under Review</p>
                          <p className="text-sm text-amber-800 dark:text-amber-200 mt-1">Our team is reviewing your documentation. Access keys will be generated upon confirmation.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {statusData.status === "rejected" && (
                    <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 p-4 transition-all duration-200">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-red-100 dark:bg-red-800 rounded-lg"><XCircle className="w-5 h-5 text-red-600" /></div>
                        <div>
                          <p className="font-semibold text-red-900 dark:text-red-100">Not Approved</p>
                          <p className="text-sm text-red-800 dark:text-red-200 mt-1">Your registration request was rejected. Please contact support to clarify verification data.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {statusData.generated_password && (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800 p-6 space-y-4 transition-all duration-200">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-600 rounded-lg text-white"><Check className="w-5 h-5" /></div>
                        <div>
                          <p className="font-semibold text-emerald-900 dark:text-emerald-100">Account Created</p>
                          <p className="text-sm text-emerald-800 dark:text-emerald-200">Use these credentials to log in. Organization access is controlled by admin approval.</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {[
                          { label: "Email", value: statusData.email },
                          { label: "Password", value: statusData.generated_password, isPass: true },
                        ].map(({ label, value, isPass }) => (
                          <div key={label} className="flex items-center justify-between rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-all duration-200">
                            <div className="flex-1">
                              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                              <p className="font-mono text-sm font-semibold text-gray-900 dark:text-white mt-1">
                                {isPass ? (showPass ? value : "••••••••••••") : value}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 ml-2">
                              {isPass && (
                                <Button variant="ghost" size="sm" onClick={() => setShowPass(!showPass)} className="hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors">
                                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" onClick={() => copy(value!, label)} className="hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors">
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
                        className="w-full h-12 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:shadow-lg text-white font-semibold flex items-center justify-center gap-2 transition-all duration-300 hover:scale-105 rounded-xl shadow-md">
                        <ChevronRight className="w-5 h-5" /> Proceed to Login
                      </Button>
                      <div className="mt-3">
                        <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)} className="w-full h-12 rounded-xl hover:shadow-md transition-all">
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
                          className="transition-all hover:bg-slate-100 dark:hover:bg-gray-800 rounded-xl"
                        >
                          Cancel
                        </Button>

                        <Button
                          variant="destructive"
                          disabled={deleting}
                          onClick={async () => {
                            try {
                              setDeleting(true);
                              const delUrl = `${API_BASE}/company/onboarding/${statusData?.id}/`;
                              const res = await fetch(delUrl, { method: "DELETE" });

                              if (!res.ok) {
                                let errText = `${res.status} ${res.statusText}`;
                                try {
                                  const payload = await res.json();
                                  errText = payload.error || JSON.stringify(payload);
                                } catch { }
                                throw new Error(errText || 'Delete failed');
                              }

                              toast.success("Request deleted successfully");
                              setStatusData(null);
                              setIsDeleteDialogOpen(false);
                              setView('form');

                            } catch (err) {
                              toast.error("Failed to delete request");
                            } finally {
                              setDeleting(false);
                            }
                          }}
                          className="transition-all hover:shadow-md rounded-xl"
                        >
                          {deleting ? "Deleting..." : "Delete"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Button variant="ghost" onClick={() => { setStatusData(null); setStatusEmail(""); }}
                    className="flex items-center gap-2 transition-all hover:bg-slate-100 dark:hover:bg-gray-800 rounded-xl">
                    <ArrowLeft className="w-4 h-4" /> Check Another Email
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Auth redirection link */}
        <Card className="border border-slate-200 dark:border-gray-800 shadow-sm bg-slate-50 dark:bg-gray-900/50 hover:shadow-md transition-all duration-300 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-sm font-semibold text-slate-500 dark:text-gray-400">
              Already have an account?{" "}
              <button onClick={() => navigate("/login")} className="text-[#9333ea] dark:text-purple-400 font-extrabold underline underline-offset-2 hover:text-[#9333ea] dark:hover:text-purple-300 transition-colors">
                Log in here
              </button>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
