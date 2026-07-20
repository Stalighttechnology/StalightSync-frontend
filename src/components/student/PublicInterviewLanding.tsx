"use client";

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import {
  User, Mail, MapPin, GraduationCap, Calendar, Shield,
  ClipboardList, Clock, BarChart2, Loader2, ArrowRight
} from "lucide-react";

export default function PublicInterviewLanding() {
  const { interviewId } = useParams<{ interviewId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [interview, setInterview] = useState<any>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [qualification, setQualification] = useState("");
  const [gender, setGender] = useState("Male");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [isAlreadyLoggedIn, setIsAlreadyLoggedIn] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem("token") || localStorage.getItem("access_token");
    const rawUser = localStorage.getItem("user_data");
    if (token && rawUser) {
      setIsAlreadyLoggedIn(true);
      try {
        const user = JSON.parse(rawUser);
        setName(user.name || [user.first_name, user.last_name].filter(Boolean).join(" ") || "");
        setEmail(user.email || "");
      } catch (e) {
        console.error(e);
      }
    }

    // Fetch interview details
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

    if (interviewId) {
      fetchDetails();
    }
  }, [interviewId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and Email are required.");
      return;
    }

    setSubmitting(true);
    try {
      if (isAlreadyLoggedIn) {
        // If already logged in, register candidate via the public registration endpoint
        const registerRes = await apiFetch(`/interview/${interviewId}/register/`, {
          method: "POST"
        });
        if (registerRes.ok) {
          toast.success("Successfully enrolled!");
          navigate(`/interview/${interviewId}`);
        } else {
          const err = await registerRes.json().catch(() => ({}));
          toast.error(err.error || "Enrollment failed.");
        }
      } else {
        // Guest registration flow
        const res = await apiFetch(`/interview/${interviewId}/guest-register/`, {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            phone,
            address,
            qualification,
            gender,
            date_of_birth: dateOfBirth || null
          })
        });

        if (res.ok) {
          const data = await res.json();
          localStorage.setItem("access_token", data.access);
          localStorage.setItem("token", data.access);
          localStorage.setItem("user_data", JSON.stringify(data.user));
          
          toast.success("Registration successful! Access granted.");
          
          // Trigger a page reload or state update to initialize the new authenticated session
          setTimeout(() => {
            window.location.href = `/interview/${interviewId}`;
          }, 800);
        } else {
          const err = await res.json().catch(() => ({}));
          toast.error(err.error || "Registration failed. Please try again.");
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Assessment details card */}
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
                <span className="text-sm font-bold">{interview.durationMinutes || interview.duration || 30} Minutes</span>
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

        {/* Right Side: Registration / Onboarding Form */}
        <Card className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xl rounded-3xl overflow-hidden flex flex-col justify-between">
          <CardHeader className="p-6 sm:p-8 pb-4">
            <CardTitle className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
              Candidate Onboarding
            </CardTitle>
            <CardDescription className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
              {isAlreadyLoggedIn 
                ? "You are logged in. Verify your details to register and start the interview." 
                : "Fill out your details to register and instantly start the interview."}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-6 sm:p-8 pt-2">
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name & Email (Grid on desktop) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-purple-600" /> Full Name *
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isAlreadyLoggedIn || submitting}
                    placeholder="John Doe"
                    required
                    className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-purple-600" /> Email Address *
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isAlreadyLoggedIn || submitting}
                    placeholder="johndoe@example.com"
                    required
                    className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-purple-500 focus:border-purple-500"
                  />
                </div>
              </div>

              {!isAlreadyLoggedIn && (
                <>
                  {/* Phone & Qualification */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-purple-600" /> Phone Number
                      </label>
                      <Input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit number"
                        disabled={submitting}
                        className="rounded-xl border-slate-200 dark:border-slate-800 focus:ring-purple-500 focus:border-purple-500"
                      />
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
                      <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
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
                </>
              )}

              {/* Submit CTA */}
              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-xl text-white font-bold transition-all shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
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
