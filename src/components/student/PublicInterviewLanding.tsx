"use client";

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { persistAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  User, Mail, MapPin, GraduationCap, Calendar, Shield,
  Clock, BarChart2, Loader2, ArrowRight, Phone, CheckCircle2, AlertCircle
} from "lucide-react";

// ── Validation helpers ────────────────────────────────────────────────────────
const validateEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

const validatePhone = (v: string) => {
  const digits = v.replace(/\D/g, "");
  return digits.length === 10;
};

export default function PublicInterviewLanding() {
  const { interviewId } = useParams<{ interviewId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [interview, setInterview] = useState<any>(null);

  // "already registered" state
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [registeredInterviewId, setRegisteredInterviewId] = useState<string | null>(null);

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

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/interview/preview/${interviewId}/`);
        if (res.ok) {
          const data = await res.json();
          setInterview(data);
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

    if (interviewId) fetchDetails();
  }, [interviewId]);

  // ── Inline field validation ──────────────────────────────────────────────────
  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors };
    switch (field) {
      case "name":
        if (!value.trim()) newErrors.name = "Full name is required";
        else delete newErrors.name;
        break;
      case "email":
        if (!value.trim()) newErrors.email = "Email is required";
        else if (!validateEmail(value)) newErrors.email = "Enter a valid email address";
        else delete newErrors.email;
        break;
      case "phone":
        if (value && !validatePhone(value))
          newErrors.phone = "Phone must be exactly 10 digits";
        else delete newErrors.phone;
        break;
    }
    setErrors(newErrors);
  };

  const validateAll = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Full name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!validateEmail(email)) newErrors.email = "Enter a valid email address";
    if (phone && !validatePhone(phone)) newErrors.phone = "Phone must be exactly 10 digits";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const res = await apiFetch(`/interview/${interviewId}/guest-register/`, {
        method: "POST",
        body: JSON.stringify({
          name,
          email: email.trim().toLowerCase(),
          phone: phone.replace(/\D/g, "") || null,
          address,
          qualification,
          gender,
          date_of_birth: dateOfBirth || null
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        // ── Already registered: show banner ──────────────────────────────────
        if (data.already_registered) {
          setAlreadyRegistered(true);
          setRegisteredInterviewId(String(data.interview_id || interviewId));
          if (data.has_attended) {
            setInterview((prev: any) => ({ ...prev, has_attended: true }));
          }
          // Also persist auth so they can go directly
          persistAuth({
            access: data.access,
            refresh: data.refresh,
            user: data.user,
            requires_password_change: false
          });
          return;
        }

        // ── New registration ─────────────────────────────────────────────────
        persistAuth({
          access: data.access,
          refresh: data.refresh,
          user: data.user,
          requires_password_change: false
        });
        toast.success("Registration successful! Access granted.");
        const interviewNumericId = data.interview_id || interviewId;
        setTimeout(() => {
          window.location.href = `/interview/${interviewNumericId}`;
        }, 800);
      } else {
        toast.error(data.error || "Registration failed. Please try again.");
      }
    } catch (e) {
      console.error(e);
      toast.error("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading assessment portal...</p>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 bg-slate-50 dark:bg-slate-950 p-6 text-center">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Assessment Not Found</h2>
        <p className="text-sm text-slate-500 max-w-sm">The assessment link you are trying to access is invalid or has expired.</p>
      </div>
    );
  }

  // ── Already Registered / Already Attended State ─────────────────────────────
  if (alreadyRegistered) {
    const isAttended = interview.has_attended || false; // default if not provided, but we can also store it from API response
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden text-center">
            {isAttended ? (
              <>
                <div className="h-1.5 w-full bg-gradient-to-r from-red-400 via-pink-500 to-purple-500" />
                <div className="p-10 flex flex-col items-center gap-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 dark:bg-purple-950/20 border-2 border-purple-200 dark:border-purple-800">
                    <CheckCircle2 className="h-9 w-9 text-purple-500" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                      Assessment Completed
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                      You have already completed/submitted this assessment. A candidate can only attend the interview once.
                    </p>
                  </div>
                  <div className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl px-4 py-3 text-left border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Assessment</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{interview.name || interview.title}</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-red-400" />
                <div className="p-10 flex flex-col items-center gap-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-200 dark:border-amber-800">
                    <AlertCircle className="h-9 w-9 text-amber-500" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                      Already Registered
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                      Your details are already registered for this assessment. You can proceed directly to the interview.
                    </p>
                  </div>
                  <div className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl px-4 py-3 text-left border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Assessment</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{interview.name || interview.title}</p>
                  </div>
                  <Button
                    onClick={() => { window.location.href = `/interview/${registeredInterviewId}`; }}
                    className="w-full h-11 rounded-xl text-white font-bold flex items-center justify-center gap-2"
                    style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)" }}
                  >
                    Go to My Assessment
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Main Form ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">

        {/* Left Side: Assessment details */}
        <div className="lg:col-span-5 flex flex-col justify-between p-8 bg-gradient-to-br from-purple-700 to-indigo-800 text-white rounded-3xl shadow-xl space-y-6">
          <div className="space-y-4">
            <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full w-fit block">
              {interview.interview_type || interview.interviewType || "Assessment"}
            </span>
            <h1 className="text-2xl font-black tracking-tight leading-tight capitalize">
              {interview.name || interview.title}
            </h1>
            {interview.description && (
              <p className="text-xs text-white/80 leading-relaxed font-medium">
                {interview.description}
              </p>
            )}
          </div>

          <div className="space-y-4 pt-6 border-t border-white/10">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 opacity-70" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-white/50 tracking-wider">Duration</span>
                <span className="text-sm font-bold">{interview.durationMinutes || interview.duration_minutes || 30} Minutes</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <BarChart2 className="w-5 h-5 opacity-70" />
              <div>
                <span className="block text-[10px] uppercase font-bold text-white/50 tracking-wider">Difficulty</span>
                <span className="text-sm font-bold">{interview.difficulty_level || interview.difficultyLevel || "Medium"}</span>
              </div>
            </div>

            {interview.proctoring_enabled && (
              <div className="flex items-center gap-3 bg-amber-500/20 border border-amber-500/30 p-3 rounded-xl">
                <Shield className="w-5 h-5 text-amber-300 flex-shrink-0" />
                <div className="text-xs font-semibold text-amber-200">
                  Basic proctoring is enabled. Camera and Microphone validation is required to start.
                </div>
              </div>
            )}
          </div>

          <div className="text-[10px] text-white/40 font-medium">
            Powered by Stalight Sync Assessment Platform
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <Card className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xl rounded-3xl overflow-hidden flex flex-col justify-between">
          <CardHeader className="p-6 sm:p-8 pb-4">
            <CardTitle className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
              Candidate Onboarding
            </CardTitle>
            <CardDescription className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
              Fill out your details to register and instantly start the assessment.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 sm:p-8 pt-2">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-600" /> Full Name *
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => { setName(e.target.value); validateField("name", e.target.value); }}
                    onBlur={(e) => validateField("name", e.target.value)}
                    disabled={submitting}
                    placeholder="John Doe"
                    required
                    className={`rounded-xl focus:ring-purple-500 focus:border-purple-500 ${errors.name ? "border-red-400 dark:border-red-500" : "border-slate-200 dark:border-slate-800"}`}
                  />
                  {errors.name && <p className="text-[11px] text-red-500 font-semibold mt-0.5">{errors.name}</p>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-purple-600" /> Email Address *
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); validateField("email", e.target.value); }}
                    onBlur={(e) => validateField("email", e.target.value)}
                    disabled={submitting}
                    placeholder="johndoe@example.com"
                    required
                    className={`rounded-xl focus:ring-purple-500 focus:border-purple-500 ${errors.email ? "border-red-400 dark:border-red-500" : "border-slate-200 dark:border-slate-800"}`}
                  />
                  {errors.email && <p className="text-[11px] text-red-500 font-semibold mt-0.5">{errors.email}</p>}
                </div>
              </div>

              {/* Phone & Qualification */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-purple-600" /> Mobile Number *
                  </label>
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setPhone(v);
                      validateField("phone", v);
                    }}
                    onBlur={(e) => validateField("phone", e.target.value)}
                    placeholder="10-digit number"
                    disabled={submitting}
                    maxLength={10}
                    className={`rounded-xl focus:ring-purple-500 focus:border-purple-500 ${errors.phone ? "border-red-400 dark:border-red-500" : "border-slate-200 dark:border-slate-800"}`}
                  />
                  {errors.phone && <p className="text-[11px] text-red-500 font-semibold mt-0.5">{errors.phone}</p>}
                  {phone.length > 0 && !errors.phone && (
                    <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Valid mobile number
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-purple-600" /> Highest Qualification
                  </label>
                  <Input
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    placeholder="e.g. B.Tech CS, MCA"
                    disabled={submitting}
                    className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Gender & Date of Birth */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    disabled={submitting}
                    className="w-full h-10 px-3.5 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-purple-600" /> Date of Birth
                  </label>
                  <Input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    disabled={submitting}
                    className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-600" /> Full Address
                </label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State, Pincode"
                  disabled={submitting}
                  className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={submitting || Object.keys(errors).length > 0}
                  className="w-full h-11 rounded-xl text-white font-bold transition-all shadow-md flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ background: "linear-gradient(135deg, #9333ea, #7e22ce)" }}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Registering Candidate...
                    </>
                  ) : (
                    <>
                      Start Assessment Now
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
