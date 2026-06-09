"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  User, Briefcase, Code, Award, GraduationCap,
  Lock, Edit3, Sparkles, Save, Camera, Loader2,
  Phone, Mail, MapPin, Hash, CheckCircle2, ChevronRight
} from "lucide-react";
import { apiFetch, getCurrentUser } from "@/lib/api";
import { toast } from "sonner";

interface ProfileData {
  summary?: string;
  workExperience?: string;
  projects?: string;
  skills?: string;
  education?: string;
  certifications?: string;
  batch?: string;
  roll_number?: string;
  branch?: string;
  semester?: string;
  section?: string;
  phone?: string;
}

interface ScoreData {
  score: number;
  maxScore: number;
  analysis: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  sections: {
    summary: { score: number; maxScore: number; feedback: string };
    experience: { score: number; maxScore: number; feedback: string };
    projects: { score: number; maxScore: number; feedback: string };
    skills: { score: number; maxScore: number; feedback: string };
    education: { score: number; maxScore: number; feedback: string };
    certifications: { score: number; maxScore: number; feedback: string };
  };
}

const CompleteProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  const [interviewStats, setInterviewStats] = useState({ total: 0, completed: 0, inProgress: 0 });
  const [formData, setFormData] = useState<ProfileData>({
    summary: "", workExperience: "", projects: "", skills: "", education: "", certifications: "", batch: "",
    roll_number: "", branch: "", semester: "", section: "", phone: ""
  });
  const [codingPerformancePct, setCodingPerformancePct] = useState<number | null>(null);
  const [interviewPerformancePct, setInterviewPerformancePct] = useState<number | null>(null);
  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [changingPassword, setChangingPassword] = useState(false);
  const [batchDetails, setBatchDetails] = useState<any>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [imageError, setImageError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImageError(false);
  }, [userData?.profile_picture_url]);

  useEffect(() => {
    loadProfile();
    loadUserData();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await apiFetch("/profile/get/");
      if (response.ok) {
        const data = await response.json();
        if (data.profile) {
          const normalizedProfile = {
            summary: data.profile.summary || "",
            workExperience: data.profile.work_experience || data.profile.workExperience || "",
            projects: data.profile.projects || "",
            skills: data.profile.skills || "",
            education: data.profile.education || "",
            certifications: data.profile.certifications || "",
            batch: data.profile.batch || "",
            roll_number: data.profile.roll_number || "",
            branch: data.profile.branch || "",
            semester: data.profile.semester ? String(data.profile.semester) : "",
            section: data.profile.section || "",
            phone: data.profile.phone || ""
          };
          setFormData(normalizedProfile);
          const currentUser = await getCurrentUser();
          setUserData({ ...currentUser, ...data.profile });
          if (currentUser?.batch?.id) {
            const batchRes = await apiFetch(`/batches/${currentUser.batch.id}/`);
            if (batchRes.ok) setBatchDetails(await batchRes.json());
          }
        }
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async () => {
    try {
      const res = await apiFetch("/dashboard/");
      if (res.ok) {
        const payload = await res.json();
        const stats = payload?.user_stats?.interviews ?? { total: 0, completed: 0, in_progress: 0 };
        setInterviewStats({ total: stats.total, completed: stats.completed, inProgress: stats.in_progress });
        setCodingPerformancePct(75);
        setInterviewPerformancePct(82);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const syncLocalUserData = async () => {
    try {
      const res = await apiFetch("/auth/me/");
      if (res.ok) {
        const freshUser = await res.json();
        localStorage.setItem("user_data", JSON.stringify(freshUser));
        window.dispatchEvent(new Event("user_data_updated"));
      }
    } catch (e) {
      console.error("Failed to sync local user data", e);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG, and WEBP images are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB.");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("photo", file);

    setUploadingPhoto(true);
    try {
      const response = await apiFetch("/profile/upload-photo/", {
        method: "POST",
        body: uploadData
      });

      if (response.ok) {
        const result = await response.json();
        toast.success("Profile picture updated!");
        setUserData((prev: any) => ({
          ...prev,
          profile_picture_url: result.profile_picture_url,
          image: result.profile_picture_url
        }));
        await syncLocalUserData();
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to upload photo");
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
      toast.error("Error uploading profile photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setChangingPassword(true);
    try {
      const response = await apiFetch("/auth/change-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword: passwords.oldPassword, newPassword: passwords.newPassword })
      });
      if (response.ok) {
        toast.success("Password changed successfully");
        setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "Failed to change password");
      }
    } catch (error) {
      toast.error("Error changing password");
    } finally {
      setChangingPassword(false);
    }
  };

  const saveProfile = async (data: ProfileData) => {
    try {
      const response = await apiFetch("/profile/update/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to update profile");
      }
      return true;
    } catch (error: any) {
      toast.error(error.message || "Error saving profile");
      return false;
    }
  };



  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (formData.roll_number) {
      const usnReg = /^[A-Z0-9]{8,15}$/i;
      if (!usnReg.test(formData.roll_number.trim())) {
        toast.error("Invalid USN Format. It should be 8-15 alphanumeric characters (e.g. 1AM22CI062)");
        return false;
      }
    }

    if (formData.semester) {
      const sem = parseInt(formData.semester);
      if (isNaN(sem) || sem < 1 || sem > 8) {
        toast.error("Semester must be a number between 1 and 8");
        return false;
      }
    }

    if (formData.section) {
      if (formData.section.trim().length > 10) {
        toast.error("Section must be under 10 characters");
        return false;
      }
    }

    if (formData.phone) {
      const phoneReg = /^[0-9]{10}$/;
      if (!phoneReg.test(formData.phone.trim())) {
        toast.error("Phone number must be exactly 10 digits");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (await saveProfile(formData)) {
      toast.success("Profile saved!");
      await syncLocalUserData();
      setIsEditing(false);
    }
  };



  const getProfilePictureUrl = () => {
    const pic = userData?.profile_picture_url || userData?.profilePictureUrl || userData?.image;
    if (!pic) return null;
    if (pic.startsWith("http")) return pic;
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || "http://localhost:8001/api";
    const baseUrl = apiBaseUrl.replace(/\/api\/?$/, "");
    return `${baseUrl}${pic}`;
  };

  const getInitials = () => {
    const first = userData?.first_name || "";
    const last = userData?.last_name || "";
    if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
    if (userData?.username) return userData.username.slice(0, 2).toUpperCase();
    return "ST";
  };

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>;

  const filledFieldsCount = Object.values(formData).filter(v => typeof v === "string" && v.trim() !== "").length;
  const progressPercentage = Math.round((filledFieldsCount / 12) * 100);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header Panel */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 to-indigo-800 dark:from-slate-900 dark:to-indigo-950 p-8 rounded-3xl border border-indigo-700/30 shadow-lg text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute inset-0 bg-grid-white/[0.03] bg-[size:16px_16px] pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">Professional Profile</h1>
          <p className="text-indigo-200/90 font-medium">Manage your identity, academic details, and track your career growth.</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          className="relative z-10 bg-white hover:bg-indigo-50 text-indigo-900 dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:text-white rounded-xl px-6 py-2.5 font-bold shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
        >
          {isEditing ? "Cancel" : "Edit Profile"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Avatar, Academics & Account Info */}
        <div className="space-y-8 sticky top-4">
          
          {/* Avatar Card */}
          <Card className="rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden bg-white dark:bg-gray-900">
            <div className="h-24 bg-gradient-to-r from-indigo-500 to-purple-500" />
            <div className="px-6 pb-6 text-center relative">
              
              {/* Photo Ring */}
              <div className="relative -mt-16 mb-4 inline-block group">
                <div className="w-32 h-32 rounded-full ring-4 ring-white dark:ring-gray-900 overflow-hidden bg-slate-50 dark:bg-slate-800 flex items-center justify-center shadow-xl relative transition-all duration-300 group-hover:ring-indigo-500 dark:group-hover:ring-indigo-400">
                  {uploadingPhoto ? (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white z-10 backdrop-blur-xs">
                      <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                  ) : null}
                  {getProfilePictureUrl() && !imageError ? (
                    <img
                      src={getProfilePictureUrl()!}
                      alt="Student Profile"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white text-3xl font-extrabold tracking-wider transition-transform duration-300 group-hover:scale-110">
                      {getInitials()}
                    </div>
                  )}

                  {/* Camera Icon Hover overlay */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                    className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white cursor-pointer z-20 backdrop-blur-xs"
                  >
                    <Camera className="w-5 h-5 mb-1 text-slate-200 animate-bounce" />
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-200">Change Photo</span>
                  </button>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    setImageError(false);
                    handlePhotoUpload(e);
                  }}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              {/* Basic Info Display */}
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {userData?.first_name ? `${userData.first_name} ${userData.last_name || ""}`.trim() : userData?.username || "Student"}
              </h2>
              <div className="flex items-center justify-center gap-1.5 mt-1 text-gray-500 dark:text-gray-400 text-sm">
                <Mail className="w-4 h-4 text-indigo-500" />
                <span>{userData?.email || "Not Provided"}</span>
              </div>

              {/* Dynamic Academic Details (Sidebar) */}
              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 text-left space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Academic & Contact</h3>
                
                {isEditing ? (
                  /* Editable Academic Inputs */
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="roll_number" className="text-xs text-gray-400">USN / Roll Number</Label>
                      <Input
                        id="roll_number"
                        name="roll_number"
                        value={formData.roll_number}
                        onChange={handleChange}
                        className="h-9 rounded-xl text-sm border-gray-200 dark:border-gray-800 mt-0.5"
                        placeholder="e.g. 1AM22CI062"
                      />
                    </div>
                    <div>
                      <Label htmlFor="branch" className="text-xs text-gray-400">Branch</Label>
                      <Input
                        id="branch"
                        name="branch"
                        value={formData.branch}
                        onChange={handleChange}
                        className="h-9 rounded-xl text-sm border-gray-200 dark:border-gray-800 mt-0.5"
                        placeholder="e.g. Computer Science"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="semester" className="text-xs text-gray-400">Semester</Label>
                        <select
                          id="semester"
                          name="semester"
                          value={formData.semester}
                          onChange={e => setFormData({ ...formData, semester: e.target.value })}
                          className="w-full h-9 px-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent text-sm mt-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="">Select</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                            <option key={s} value={String(s)} className="text-black">Sem {s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="section" className="text-xs text-gray-400">Section</Label>
                        <Input
                          id="section"
                          name="section"
                          value={formData.section}
                          onChange={handleChange}
                          className="h-9 rounded-xl text-sm border-gray-200 dark:border-gray-800 mt-0.5"
                          placeholder="e.g. A"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-xs text-gray-400">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="h-9 rounded-xl text-sm border-gray-200 dark:border-gray-800 mt-0.5"
                        placeholder="10-digit number"
                      />
                    </div>
                  </div>
                ) : (
                  /* Static Academic Details Display */
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-3 text-sm">
                      <Hash className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-400">USN / Roll Number</p>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">{formData.roll_number || "Not set"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <GraduationCap className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-400">Education Details</p>
                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                          {formData.branch ? formData.branch : "Not set"}
                          {formData.semester ? ` • Sem ${formData.semester}` : ""}
                          {formData.section ? ` • Sec ${formData.section}` : ""}
                        </p>
                      </div>
                    </div>
                    {formData.phone && (
                      <div className="flex items-center gap-3 text-sm">
                        <Phone className="w-4 h-4 text-indigo-500 shrink-0" />
                        <div className="flex-1">
                          <p className="text-xs text-gray-400">Phone</p>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">{formData.phone}</p>
                        </div>
                      </div>
                    )}
                    {userData?.batch_name && (
                      <div className="flex items-center gap-3 text-sm">
                        <Hash className="w-4 h-4 text-indigo-500 shrink-0" />
                        <div className="flex-1">
                          <p className="text-xs text-gray-400">Active Batch</p>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">{userData.batch_name}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Profile Strength Indicator */}
          <Card className="rounded-3xl border-none bg-indigo-50/50 dark:bg-indigo-950/20 p-6">
            <div className="flex justify-between items-center mb-3">
              <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Profile Strength</p>
              <span className="text-sm font-black text-indigo-900 dark:text-indigo-300">{progressPercentage}%</span>
            </div>
            <div className="w-full bg-indigo-100 dark:bg-indigo-950 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 dark:bg-indigo-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {progressPercentage === 100
                ? "Excellent! Your profile is complete and optimized."
                : "Fill more profile fields to increase your resume rank."}
            </p>
          </Card>

          {/* Performance Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="rounded-2xl border-none bg-emerald-50 dark:bg-emerald-900/10 p-4 text-center">
              <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">Coding Perf</p>
              <div className="text-2xl font-black text-emerald-900 dark:text-emerald-400">{codingPerformancePct ?? 0}%</div>
            </Card>
            <Card className="rounded-2xl border-none bg-[#f3e8ff] dark:bg-purple-900/10 p-4 text-center">
              <p className="text-[10px] font-bold text-[#9333ea] dark:text-purple-400 uppercase tracking-wider mb-1">Interview Perf</p>
              <div className="text-2xl font-black text-purple-900 dark:text-purple-400">{interviewPerformancePct ?? 0}%</div>
            </Card>
          </div>

          {/* Account Security Change Password */}
          <Card className="p-6 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
            <h3 className="font-bold text-md text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-gray-400" /> Account Security
            </h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <Input
                type="password"
                placeholder="Old Password"
                value={passwords.oldPassword}
                onChange={e => setPasswords({ ...passwords, oldPassword: e.target.value })}
                className="h-10 rounded-xl"
                required
              />
              <Input
                type="password"
                placeholder="New Password"
                value={passwords.newPassword}
                onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="h-10 rounded-xl"
                required
              />
              <Input
                type="password"
                placeholder="Confirm Password"
                value={passwords.confirmPassword}
                onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="h-10 rounded-xl"
                required
              />
              <Button
                type="submit"
                disabled={changingPassword}
                className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100 text-white rounded-xl h-10 font-bold transition-all duration-200"
              >
                {changingPassword ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Profile details & AI parsing */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Profile Form Content */}
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Structured Content Sections */}
            <div className="space-y-6">
              
              {/* Professional Summary */}
              <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <User className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">Professional Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      name="summary"
                      value={formData.summary}
                      onChange={handleChange}
                      rows={4}
                      className="rounded-xl text-sm"
                      placeholder="Write a professional bio highlighting your key expertise..."
                    />
                  ) : formData.summary ? (
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm whitespace-pre-wrap">{formData.summary}</p>
                  ) : (
                    <p className="text-gray-400 dark:text-gray-500 italic text-sm">Write a professional bio highlighting your key expertise...</p>
                  )}
                </CardContent>
              </Card>

              {/* Technical Skills */}
              <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">Technical Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <div className="space-y-2">
                      <Textarea
                        name="skills"
                        value={formData.skills}
                        onChange={handleChange}
                        rows={2}
                        className="rounded-xl text-sm"
                        placeholder="JavaScript, React, Node.js, Python, SQL (comma-separated)..."
                      />
                      <p className="text-xs text-gray-400">Provide comma-separated values to display clean tags.</p>
                    </div>
                  ) : formData.skills?.trim() ? (
                    <div className="flex flex-wrap gap-2">
                      {formData.skills?.split(",").map((s, i) => s.trim()).filter(Boolean).map((skill, index) => (
                        <Badge
                          key={index}
                          className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/40 rounded-lg px-3 py-1 font-semibold hover:bg-indigo-100 transition-colors"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-gray-400 dark:text-gray-500 italic text-sm">JavaScript, React, Node.js, Python, SQL (comma-separated)...</p>
                      <p className="text-xs text-gray-400 font-medium">Provide comma-separated values to display clean tags.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Work Experience */}
              <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">Work Experience</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      name="workExperience"
                      value={formData.workExperience}
                      onChange={handleChange}
                      rows={6}
                      className="rounded-xl text-sm"
                      placeholder="Detail your internships or work placements (company, position, date, key activities)..."
                    />
                  ) : formData.workExperience?.trim() ? (
                    <div className="space-y-4">
                      {formData.workExperience?.split("\n\n").filter(Boolean).map((exp, index) => (
                        <div key={index} className="flex gap-4 items-start bg-gray-50/50 dark:bg-gray-950/10 p-4 rounded-2xl border border-gray-100 dark:border-gray-850">
                          <div className="shrink-0 w-2 h-2 rounded-full bg-indigo-500 mt-2" />
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm whitespace-pre-wrap flex-1">{exp.trim()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 dark:text-gray-500 italic text-sm">Detail your internships or work placements (company, position, date, key activities)...</p>
                  )}
                </CardContent>
              </Card>

              {/* Projects */}
              <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <Code className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">Key Projects</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      name="projects"
                      value={formData.projects}
                      onChange={handleChange}
                      rows={6}
                      className="rounded-xl text-sm"
                      placeholder="List your coding projects, technical challenges, and achievements..."
                    />
                  ) : formData.projects?.trim() ? (
                    <div className="grid gap-4 grid-cols-1">
                      {formData.projects?.split("\n\n").filter(Boolean).map((proj, index) => {
                        const lines = proj.trim().split("\n");
                        const title = lines[0] || "Project Details";
                        const desc = lines.slice(1).join("\n");
                        return (
                          <div key={index} className="bg-gray-50/50 dark:bg-gray-950/10 p-5 rounded-2xl border border-gray-100 dark:border-gray-850 hover:shadow-sm transition-all">
                            <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> {title}
                            </h4>
                            {desc && <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed ml-3.5 whitespace-pre-wrap">{desc}</p>}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-400 dark:text-gray-500 italic text-sm">List your coding projects, technical challenges, and achievements...</p>
                  )}
                </CardContent>
              </Card>

              {/* Education */}
              <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">Education History</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                      rows={4}
                      className="rounded-xl text-sm"
                      placeholder="List your schooling, high school and college degrees with graduation dates..."
                    />
                  ) : formData.education?.trim() ? (
                    <div className="space-y-4">
                      {formData.education?.split("\n\n").filter(Boolean).map((edu, index) => (
                        <div key={index} className="flex gap-4 items-start bg-gray-50/50 dark:bg-gray-950/10 p-4 rounded-2xl border border-gray-100 dark:border-gray-850">
                          <div className="shrink-0 w-2 h-2 rounded-full bg-indigo-500 mt-2" />
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm whitespace-pre-wrap flex-1">{edu.trim()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 dark:text-gray-500 italic text-sm">List your schooling, high school and college degrees with graduation dates...</p>
                  )}
                </CardContent>
              </Card>

              {/* Certifications */}
              <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-lg font-bold">Certifications & Accreditations</CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Textarea
                      name="certifications"
                      value={formData.certifications}
                      onChange={handleChange}
                      rows={4}
                      className="rounded-xl text-sm"
                      placeholder="e.g. AWS Certified Solutions Architect, Google Cloud Developer..."
                    />
                  ) : formData.certifications?.trim() ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {formData.certifications?.split("\n").filter(Boolean).map((cert, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-gray-50/50 dark:bg-gray-950/10 border border-gray-100 dark:border-gray-850 rounded-xl">
                          <CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0" />
                          <span className="text-gray-800 dark:text-gray-200 text-sm font-medium">{cert.trim()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 dark:text-gray-500 italic text-sm">e.g. AWS Certified Solutions Architect, Google Cloud Developer...</p>
                  )}
                </CardContent>
              </Card>

              {/* Batch Details Section */}
              {batchDetails && (
                <Card className="shadow-sm border border-gray-100 dark:border-gray-800 rounded-3xl overflow-hidden bg-white dark:bg-gray-900">
                  <CardHeader className="pb-3 flex flex-row items-center gap-3">
                    <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl text-indigo-600 dark:text-indigo-400">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-lg font-bold">{batchDetails.name || "Batch details"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {batchDetails.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{batchDetails.description}</p>
                    )}
                    <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50/50 dark:bg-gray-950/10 p-4 rounded-2xl border border-gray-100 dark:border-gray-850">
                      {batchDetails.start_date && (
                        <div>
                          <span className="text-gray-400 block text-xs">Start Date</span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">{new Date(batchDetails.start_date).toLocaleDateString()}</span>
                        </div>
                      )}
                      {batchDetails.end_date && (
                        <div>
                          <span className="text-gray-400 block text-xs">End Date</span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">{new Date(batchDetails.end_date).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Bottom Actions Form Submissions */}
            {isEditing && (
              <div className="flex justify-end pt-4 gap-4">
                <Button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-850 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl px-8 py-5 font-bold transition-all duration-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-10 py-5 font-bold shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all duration-200"
                >
                  <Save className="w-4 h-4 mr-2" /> Save Profile
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

const Loader = () => (
  <div className="py-24 text-center space-y-4">
    <Loader2 className="animate-spin rounded-full h-10 w-10 text-indigo-600 mx-auto" />
    <p className="text-sm text-gray-500 font-medium animate-pulse">Loading Profile...</p>
  </div>
);

export default CompleteProfile;