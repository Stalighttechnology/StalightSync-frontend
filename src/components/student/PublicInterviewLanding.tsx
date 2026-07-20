"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "@/lib/api";
import { persistAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  User, Mail, MapPin, GraduationCap, Calendar,
  Shield, Clock, BarChart2, Loader2, ArrowRight,
  Phone, CheckCircle2, AlertCircle, BookOpen, Layers
} from "lucide-react";

// ── Validation helpers ─────────────────────────────────────────────────────────
const validateEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const validatePhone = (v: string) => v.replace(/\D/g, "").length === 10;

// ── Types ───────────────────────────────────────────────────────────────────────
type InterviewPreview = {
  id: number;
  public_token: string;
  name: string;
  description?: string;
  interview_type?: string;
  difficulty_level?: string;
  duration_minutes?: number;
  questions_count?: number;
  proctoring_enabled?: boolean;
  has_attended?: boolean;
};

export default function PublicInterviewLanding() {
  const { interviewId } = useParams<{ interviewId: string }>(); // This is the UUID token

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [interview, setInterview] = useState<InterviewPreview | null>(null);
  // We store the real numeric DB id after preview loads
  const [numericInterviewId, setNumericInterviewId] = useState<number | null>(null);

  // "already registered" state
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [hasAttended, setHasAttended] = useState(false);
  const [targetInterviewId, setTargetInterviewId] = useState<number | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [qualification, setQualification] = useState("");
  const [gender, setGender] = useState("Male");
  const [dateOfBirth, setDateOfBirth] = useState("");

  // Field-level errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Reset all state when interview changes ────────────────────────────────────
  useEffect(() => {
    setInterview(null);
    setNumericInterviewId(null);
    setAlreadyRegistered(false);
    setHasAttended(false);
    setTargetInterviewId(null);
    setName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setQualification("");
    setGender("Male");
    setDateOfBirth("");
    setErrors({});
  }, [interviewId]);

  // ── Fetch preview ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!interviewId) return;
    const fetchDetails = async () => {
      try {
        setLoading(true);
        // interviewId is the UUID public_token from the URL
        const res = await apiFetch(`/interview/preview/${interviewId}/`);
        if (res.ok) {
          const data: InterviewPreview = await res.json();
          setInterview(data);
          setNumericInterviewId(data.id); // store numeric id immediately
        } else {
          toast.error("Failed to load interview details.");
        }
      } catch (e) {
        console.error(e);
        toast.error("Error loading interview.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [interviewId]);

  // ── Field validation ─────────────────────────────────────────────────────────
  const validateField = (field: string, value: string) => {
    const e = { ...errors };
    switch (field) {
      case "name":
        value.trim() ? delete e.name : (e.name = "Full name is required");
        break;
      case "email":
        if (!value.trim()) e.email = "Email is required";
        else if (!validateEmail(value)) e.email = "Enter a valid email address";
        else delete e.email;
        break;
      case "phone":
        if (value && !validatePhone(value))
          e.phone = "Phone must be 10 digits";
        else delete e.phone;
        break;
    }
    setErrors(e);
  };

  const validateAll = (): boolean => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "Full name is required";
    if (!email.trim()) e.email = "Email is required";
    else if (!validateEmail(email)) e.email = "Enter a valid email address";
    if (phone && !validatePhone(phone)) e.phone = "Phone must be 10 digits";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ── Submit handler ───────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const res = await apiFetch(`/interview/${interviewId}/guest-register/`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.replace(/\D/g, "") || null,
          address: address.trim(),
          qualification: qualification.trim(),
          gender,
          date_of_birth: dateOfBirth || null
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        // Persist auth tokens regardless (backend always returns them)
        if (data.access) {
          persistAuth({
            access: data.access,
            refresh: data.refresh,
            user: data.user,
            requires_password_change: false
          });
        }

        // Get the numeric interview id from response or from preview state
        const redirectId: number = data.interview_id || numericInterviewId;

        if (data.already_registered) {
          setHasAttended(Boolean(data.has_attended));
          setTargetInterviewId(redirectId);
          setAlreadyRegistered(true);
          return;
        }

        // New registration: navigate to interview
        if (!redirectId) {
          toast.error("Could not determine interview URL. Please contact support.");
          return;
        }
        toast.success("Registration successful! Starting assessment...");
        setTimeout(() => {
          window.location.href = `/interview/${redirectId}`;
        }, 600);
      } else {
        toast.error(data.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const goToAssessment = () => {
    const id = targetInterviewId || numericInterviewId;
    if (!id) {
      toast.error("Assessment ID not found. Please try again.");
      return;
    }
    window.location.href = `/interview/${id}`;
  };

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-slate-50 dark:bg-slate-950">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-purple-100 dark:border-purple-900/30"></div>
          <div className="w-16 h-16 rounded-full border-4 border-t-purple-600 animate-spin absolute inset-0"></div>
        </div>
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading assessment portal...</p>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-slate-50 dark:bg-slate-950 p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Assessment Not Found</h2>
        <p className="text-sm text-slate-500 max-w-sm">
          The assessment link you're trying to access is invalid or has expired. Please contact the recruiter for a valid link.
        </p>
      </div>
    );
  }

  // ── Already Attended (COMPLETED) ─────────────────────────────────────────────
  if (alreadyRegistered && hasAttended) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-2xl overflow-hidden text-center border border-slate-200/60 dark:border-slate-800">
            <div className="h-1.5 w-full bg-gradient-to-r from-red-400 via-pink-500 to-purple-500" />
            <div className="p-8 sm:p-10 flex flex-col items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/20 border-2 border-purple-200 dark:border-purple-800 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-purple-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Assessment Completed
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  You have already completed this assessment. Each candidate can only attend an interview once.
                </p>
              </div>
              <div className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl px-4 py-3 text-left border border-slate-100 dark:border-slate-700">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Assessment</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{interview.name}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Already Registered (NOT YET ATTENDED) ────────────────────────────────────
  if (alreadyRegistered && !hasAttended) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="rounded-3xl bg-white dark:bg-slate-900 shadow-2xl overflow-hidden text-center border border-slate-200/60 dark:border-slate-800">
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-red-400" />
            <div className="p-8 sm:p-10 flex flex-col items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-200 dark:border-amber-800 flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-amber-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Already Registered
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  This interview has already been assigned to you. Click below to go directly to your assessment.
                </p>
              </div>
              <div className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl px-4 py-3 text-left border border-slate-100 dark:border-slate-700">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Assessment</p>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{interview.name}</p>
              </div>
              <button
                onClick={goToAssessment}
                className="w-full h-11 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:scale-[1.02]"
                style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
              >
                Go to My Assessment
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Main Registration Form ───────────────────────────────────────────────────
  const typeLabel = interview.interview_type?.replace(/_/g, ' ') || 'Assessment';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950/10">
      {/* Header Banner / Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center p-1 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
              <img
                src="/stalightlogo1.jpeg"
                alt="Stalight Logo"
                className="h-8 w-auto rounded-lg object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black text-slate-800 dark:text-white tracking-tight leading-none">
                Stalight Sync
              </span>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
                Assessment Portal
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              Guest Candidate Link
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900/30 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Secure Connection
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* ── LEFT: Assessment Info Panel ──────────────────────────────────── */}
          <div className="lg:col-span-5 order-1">
            {/* Main card */}
            <div
              className="rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 60%, #6366f1 100%)" }}
            >
              {/* Decorative blobs */}
              <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/5 -translate-y-12 translate-x-12 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-black/10 translate-y-10 -translate-x-8 pointer-events-none" />

              <div className="relative space-y-5">
                <span className="inline-block text-[10px] font-black uppercase tracking-widest bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  {typeLabel}
                </span>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight capitalize">
                    {interview.name}
                  </h1>
                  {interview.description && (
                    <p className="mt-2 text-sm text-white/75 leading-relaxed line-clamp-3">
                      {interview.description}
                    </p>
                  )}
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3">
                    <Clock className="w-4 h-4 opacity-70 mb-1" />
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Duration</p>
                    <p className="text-sm font-black">{interview.duration_minutes || 30} min</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3">
                    <BarChart2 className="w-4 h-4 opacity-70 mb-1" />
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Difficulty</p>
                    <p className="text-sm font-black capitalize">{interview.difficulty_level || 'Medium'}</p>
                  </div>
                  {interview.questions_count ? (
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3">
                      <BookOpen className="w-4 h-4 opacity-70 mb-1" />
                      <p className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Questions</p>
                      <p className="text-sm font-black">{interview.questions_count}</p>
                    </div>
                  ) : null}
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3">
                    <Layers className="w-4 h-4 opacity-70 mb-1" />
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Attempts</p>
                    <p className="text-sm font-black">1 only</p>
                  </div>
                </div>

                {/* Proctoring notice */}
                {interview.proctoring_enabled && (
                  <div className="flex items-start gap-2.5 bg-amber-500/20 border border-amber-400/30 rounded-2xl p-3">
                    <Shield className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-100 font-semibold leading-relaxed">
                      Proctoring enabled. Camera access is required.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Instructions card */}
            <div className="mt-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Before You Begin</p>
              {[
                "Ensure a stable internet connection.",
                "Use a desktop or laptop for best experience.",
                "You can only attend this assessment once.",
                "Do not refresh or close the browser during the test.",
              ].map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[9px] font-black text-purple-600 dark:text-purple-300">{i + 1}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Registration Form ──────────────────────────────────────── */}
          <div className="lg:col-span-7 order-2">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
              {/* Form header */}
              <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-5 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-lg sm:text-xl font-black text-slate-800 dark:text-white tracking-tight">
                  Candidate Registration
                </h2>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
                  Fill in your details to register and instantly start the assessment.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="px-6 sm:px-8 py-6 space-y-4" noValidate>

                {/* Row 1: Name + Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Full Name" required icon={<User className="w-3.5 h-3.5" />}
                    error={errors.name}
                  >
                    <input
                      value={name}
                      onChange={e => { setName(e.target.value); validateField("name", e.target.value); }}
                      onBlur={e => validateField("name", e.target.value)}
                      disabled={submitting}
                      placeholder="John Doe"
                      className={inputCls(!!errors.name)}
                    />
                  </Field>

                  <Field
                    label="Email Address" required icon={<Mail className="w-3.5 h-3.5" />}
                    error={errors.email}
                  >
                    <input
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); validateField("email", e.target.value); }}
                      onBlur={e => validateField("email", e.target.value)}
                      disabled={submitting}
                      placeholder="john@example.com"
                      className={inputCls(!!errors.email)}
                    />
                  </Field>
                </div>

                {/* Row 2: Phone + Qualification */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Mobile Number" required icon={<Phone className="w-3.5 h-3.5" />}
                    error={errors.phone}
                    hint={phone.length === 10 && !errors.phone ? "✓ Valid" : undefined}
                    hintGreen
                  >
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => {
                        const v = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setPhone(v);
                        validateField("phone", v);
                      }}
                      onBlur={e => validateField("phone", e.target.value)}
                      placeholder="10-digit number"
                      disabled={submitting}
                      maxLength={10}
                      className={inputCls(!!errors.phone)}
                    />
                  </Field>

                  <Field
                    label="Highest Qualification" icon={<GraduationCap className="w-3.5 h-3.5" />}
                  >
                    <input
                      value={qualification}
                      onChange={e => setQualification(e.target.value)}
                      placeholder="e.g. B.Tech CS, MCA"
                      disabled={submitting}
                      className={inputCls(false)}
                    />
                  </Field>
                </div>

                {/* Row 3: Gender + DOB */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Gender">
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value)}
                      disabled={submitting}
                      className={inputCls(false)}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </Field>

                  <Field
                    label="Date of Birth" icon={<Calendar className="w-3.5 h-3.5" />}
                  >
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={e => setDateOfBirth(e.target.value)}
                      disabled={submitting}
                      className={inputCls(false)}
                    />
                  </Field>
                </div>

                {/* Row 4: Address */}
                <Field label="Full Address" icon={<MapPin className="w-3.5 h-3.5" />}>
                  <input
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Street, City, State, Pincode"
                    disabled={submitting}
                    className={inputCls(false)}
                  />
                </Field>

                {/* Submit */}
                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submitting || Object.keys(errors).length > 0}
                    className="w-full h-12 rounded-xl text-white font-bold text-sm transition-all shadow-md shadow-purple-500/20 flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                    style={{ background: "linear-gradient(135deg, #9333ea, #7e22ce)" }}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      <>
                        Start Assessment Now
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <p className="text-center text-[11px] text-slate-400 mt-3 font-medium">
                    By registering, you agree to attempt this assessment only once.
                  </p>
                </div>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// ── Helper Components ──────────────────────────────────────────────────────────
const inputCls = (hasError: boolean) =>
  `w-full h-10 px-3.5 rounded-xl text-sm font-medium border bg-white dark:bg-slate-800 outline-none transition-all
   ${hasError
    ? "border-red-400 dark:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900/30"
    : "border-slate-200 dark:border-slate-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 dark:focus:ring-purple-900/30"
  }
   disabled:opacity-50 text-slate-800 dark:text-slate-100`;

function Field({
  label,
  required,
  icon,
  error,
  hint,
  hintGreen,
  children,
}: {
  label: string;
  required?: boolean;
  icon?: React.ReactNode;
  error?: string;
  hint?: string;
  hintGreen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
        {icon && <span className="text-purple-600 dark:text-purple-400">{icon}</span>}
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-[11px] text-red-500 font-semibold">{error}</p>}
      {!error && hint && (
        <p className={`text-[11px] font-semibold ${hintGreen ? "text-emerald-600" : "text-slate-400"}`}>
          {hint}
        </p>
      )}
    </div>
  );
}
