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
  Phone, Mail, MapPin, Hash, CheckCircle2, ChevronRight, FileText, Upload, Trash2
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
  const [uploadingResume, setUploadingResume] = useState(false);

  // Gemini Settings
  const [geminiKey, setGeminiKey] = useState("");
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [keyLastValidatedAt, setKeyLastValidatedAt] = useState<string | null>(null);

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
          if (currentUser?.api_key_last_validated_at) {
            setKeyLastValidatedAt(new Date(currentUser.api_key_last_validated_at).toLocaleString());
          }
          if (data.interviewStats) setInterviewStats(data.interviewStats);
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

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (![".pdf", ".doc", ".docx"].includes(ext)) {
      toast.error("Only PDF, DOC, and DOCX files are allowed.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Resume file size must be under 10MB.");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("resume", file);

    setUploadingResume(true);
    try {
      const response = await apiFetch("/profile/upload-resume/", {
        method: "POST",
        body: uploadData
      });

      if (response.ok) {
        const result = await response.json();
        toast.success("Resume uploaded successfully!");
        setUserData((prev: any) => ({
          ...prev,
          resume_url: result.resume_url
        }));
        await syncLocalUserData();
        await loadProfile();
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to upload resume");
      }
    } catch (error) {
      console.error("Error uploading resume:", error);
      toast.error("Error uploading resume.");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleValidateGeminiKey = async () => {
    if (!geminiKey.trim()) {
      toast.error('Please enter a Gemini API Key to validate.');
      return;
    }
    setIsValidatingKey(true);
    try {
      const res = await apiFetch('/api/gemini/validate-key/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: geminiKey, context: 'student' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || 'API Key successfully validated and saved!');
        setKeyLastValidatedAt(new Date().toLocaleString());
        setGeminiKey(''); // clear input after saving
      } else {
        toast.error(data.message || 'Invalid API Key.');
      }
    } catch (err) {
      toast.error('Error validating API key.');
    } finally {
      setIsValidatingKey(false);
    }
  };

  const handleDeleteResume = async (resumeId: number) => {
    try {
      const response = await apiFetch(`/profile/delete-resume/${resumeId}/`, {
        method: "DELETE"
      });
      if (response.ok) {
        toast.success("Resume deleted successfully!");
        await loadProfile();
        await syncLocalUserData();
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to delete resume");
      }
    } catch (error) {
      console.error("Error deleting resume:", error);
      toast.error("Error deleting resume.");
    }
  };

  const handleSetDefaultResume = async (resumeId: number) => {
    try {
      const response = await apiFetch(`/profile/set-default-resume/${resumeId}/`, {
        method: "POST"
      });
      if (response.ok) {
        toast.success("Default resume updated!");
        await loadProfile();
        await syncLocalUserData();
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to set default resume");
      }
    } catch (error) {
      console.error("Error setting default resume:", error);
      toast.error("Error setting default resume.");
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
    <div className="w-full p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header Panel */}
      <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6 md:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-l-4 border-l-purple-600">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-purple-400/10 rounded-full blur-[80px] pointer-events-none z-0"></div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-purple-200 bg-white/10 dark:bg-purple-950/50 px-3 py-1 rounded-full border border-white/20">
              Identity Portal
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">Professional Profile</h1>
          <p className="text-purple-100/90 text-sm font-medium">Manage your identity, academic details, and track your career growth.</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          className="relative z-10 bg-white hover:bg-purple-50 text-[#7c3aed] dark:bg-purple-600 dark:hover:bg-purple-700 dark:text-white rounded-xl px-6 py-2.5 font-bold shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 border-none cursor-pointer"
        >
          {isEditing ? "Cancel Edit" : "Edit Profile"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Avatar, Academics & Account Info */}
        <div className="space-y-8 lg:sticky lg:top-4">

          {/* Avatar Card */}
          <Card className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-md dark:shadow-none overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-lg">
            <div className="h-28 bg-gradient-to-r from-violet-500 via-indigo-500 to-purple-600" />
            <div className="px-6 pb-6 text-center relative">

              {/* Photo Ring */}
              <div className="relative -mt-16 mb-4 inline-block group">
                <div className="w-32 h-32 rounded-full ring-4 ring-white dark:ring-slate-900 overflow-hidden bg-slate-50 dark:bg-slate-800 flex items-center justify-center shadow-xl relative transition-all duration-300 group-hover:ring-[#7c3aed] dark:group-hover:ring-[#a855f7]">
                  {uploadingPhoto ? (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white z-10 backdrop-blur-xs">
                      <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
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
                    <div className="w-full h-full bg-gradient-to-tr from-violet-650 to-purple-600 flex items-center justify-center text-white text-3xl font-extrabold tracking-wider transition-transform duration-300 group-hover:scale-110">
                      {getInitials()}
                    </div>
                  )}

                  {/* Camera Icon Hover overlay */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                    className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white cursor-pointer z-20 backdrop-blur-xs border-none"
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
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {userData?.first_name ? `${userData.first_name} ${userData.last_name || ""}`.trim() : userData?.username || "Student"}
              </h2>
              <div className="flex items-center justify-center gap-1.5 mt-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold">
                <Mail className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                <span className="truncate max-w-[200px]">{userData?.email || "Not Provided"}</span>
              </div>

              {/* Dynamic Academic Details (Sidebar) */}
              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-left space-y-4">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Academic & Contact</h3>

                {isEditing ? (
                  /* Editable Academic Inputs */
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <Label htmlFor="roll_number" className="text-xs font-bold text-slate-500 dark:text-slate-400">USN / Roll Number</Label>
                      <Input
                        id="roll_number"
                        name="roll_number"
                        value={formData.roll_number}
                        onChange={handleChange}
                        disabled
                        className="h-10 rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed] disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder="e.g. 1AM22CI062"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="branch" className="text-xs font-bold text-slate-500 dark:text-slate-400">Branch</Label>
                      <Input
                        id="branch"
                        name="branch"
                        value={formData.branch}
                        onChange={handleChange}
                        disabled
                        className="h-10 rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed] disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder="e.g. Computer Science"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="semester" className="text-xs font-bold text-slate-500 dark:text-slate-400">Semester</Label>
                        <select
                          id="semester"
                          name="semester"
                          value={formData.semester}
                          onChange={e => setFormData({ ...formData, semester: e.target.value })}
                          disabled
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] dark:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          <option value="">Select</option>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                            <option key={s} value={String(s)} className="text-slate-900">Sem {s}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="section" className="text-xs font-bold text-slate-500 dark:text-slate-400">Section</Label>
                        <Input
                          id="section"
                          name="section"
                          value={formData.section}
                          onChange={handleChange}
                          disabled
                          className="h-10 rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed] disabled:opacity-70 disabled:cursor-not-allowed"
                          placeholder="e.g. A"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="phone" className="text-xs font-bold text-slate-500 dark:text-slate-400">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="h-10 rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed] disabled:opacity-70 disabled:cursor-not-allowed"
                        placeholder="10-digit number"
                      />
                    </div>
                  </div>
                ) : (
                  /* Static Academic Details Display */
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-sm p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl">
                        <Hash className="w-4 h-4 text-[#7c3aed]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">USN / Roll Number</p>
                        <p className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">{formData.roll_number || "Not set"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl">
                        <GraduationCap className="w-4 h-4 text-[#7c3aed]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Education Details</p>
                        <p className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">
                          {formData.branch ? formData.branch : "Not set"}
                          {formData.semester ? ` • Sem ${formData.semester}` : ""}
                          {formData.section ? ` • Sec ${formData.section}` : ""}
                        </p>
                      </div>
                    </div>
                    {formData.phone && (
                      <div className="flex items-center gap-3 text-sm p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl">
                          <Phone className="w-4 h-4 text-[#7c3aed]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Phone</p>
                          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{formData.phone}</p>
                        </div>
                      </div>
                    )}
                    {userData?.batch_name && (
                      <div className="flex items-center gap-3 text-sm p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl">
                          <Hash className="w-4 h-4 text-[#7c3aed]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Batch</p>
                          <p className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">{userData.batch_name}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Profile Strength Indicator */}
          <Card className="rounded-3xl border border-purple-100 dark:border-purple-900/40 bg-gradient-to-br from-purple-50/40 to-white dark:from-slate-900/40 dark:to-slate-950 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <p className="text-[10px] font-black text-[#7c3aed] dark:text-purple-400 uppercase tracking-widest">Profile Strength</p>
              <span className="text-sm font-black text-slate-900 dark:text-slate-200">{progressPercentage}%</span>
            </div>
            <div className="w-full bg-purple-100/60 dark:bg-purple-950/80 h-3 rounded-full overflow-hidden">
              <div
                className="bg-[#7c3aed] dark:bg-purple-500 h-full rounded-full transition-all duration-500 relative shadow-[0_0_10px_rgba(124,58,237,0.3)]"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
              {progressPercentage === 100
                ? "Excellent! Your profile is complete and optimized."
                : "Fill more profile fields to increase your resume rank."}
            </p>
          </Card>

          {/* Performance Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="rounded-3xl border border-emerald-100 dark:border-emerald-950/50 bg-gradient-to-br from-emerald-50/50 to-white dark:from-slate-900/40 dark:to-slate-950 p-5 text-center shadow-xs">
              <p className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-1.5">Coding Perf</p>
              <div className="text-2xl font-black text-emerald-800 dark:text-emerald-400">{codingPerformancePct ?? 0}%</div>
            </Card>
            <Card className="rounded-3xl border border-purple-100 dark:border-purple-950/30 bg-gradient-to-br from-purple-50/50 to-white dark:from-slate-900/40 dark:to-slate-950 p-5 text-center shadow-xs">
              <p className="text-[9px] font-black text-[#7c3aed] dark:text-purple-400 uppercase tracking-widest mb-1.5">Interview Perf</p>
              <div className="text-2xl font-black text-purple-800 dark:text-purple-400">{interviewPerformancePct ?? 0}%</div>
            </Card>
          </div>

          {/* Account Security Change Password */}
          <Card className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/85 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#7c3aed] shrink-0" />
              <span>Account Security</span>
            </h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-3.5">
                <Input
                  type="password"
                  placeholder="Old Password"
                  value={passwords.oldPassword}
                  onChange={e => setPasswords({ ...passwords, oldPassword: e.target.value })}
                  className="h-10 rounded-xl border-slate-250 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed]"
                  required
                />
                <Input
                  type="password"
                  placeholder="New Password"
                  value={passwords.newPassword}
                  onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className="h-10 rounded-xl border-slate-250 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed]"
                  required
                />
                <Input
                  type="password"
                  placeholder="Confirm Password"
                  value={passwords.confirmPassword}
                  onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  className="h-10 rounded-xl border-slate-250 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed]"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={changingPassword}
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-purple-600 dark:hover:bg-purple-700 text-white rounded-xl h-10 font-bold text-xs transition-all duration-200 active:scale-[0.98] border-none cursor-pointer"
              >
                {changingPassword ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Profile details & structured content */}
        <div className="lg:col-span-2 space-y-8">

          {/* Profile Form Content */}
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Structured Content Sections */}
            <div className="space-y-6">

              {/* Professional Summary */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <User className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Professional Summary</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  {isEditing ? (
                    <Textarea
                      name="summary"
                      value={formData.summary}
                      onChange={handleChange}
                      rows={4}
                      className="rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed]"
                      placeholder="Write a professional bio highlighting your key expertise..."
                    />
                  ) : formData.summary ? (
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm whitespace-pre-wrap">{formData.summary}</p>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic text-sm">Write a professional bio highlighting your key expertise...</p>
                  )}
                </CardContent>
              </Card>

              {/* Technical Skills */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Technical Skills</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  {isEditing ? (
                    <div className="space-y-2">
                      <Textarea
                        name="skills"
                        value={formData.skills}
                        onChange={handleChange}
                        rows={2}
                        className="rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed]"
                        placeholder="JavaScript, React, Node.js, Python, SQL (comma-separated)..."
                      />
                      <p className="text-[10px] font-semibold text-slate-400">Provide comma-separated values to display clean tags.</p>
                    </div>
                  ) : formData.skills?.trim() ? (
                    <div className="flex flex-wrap gap-2.5">
                      {formData.skills?.split(",").map((s, i) => s.trim()).filter(Boolean).map((skill, index) => (
                        <Badge
                          key={index}
                          className="bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-purple-900/40 rounded-xl px-3 py-1.5 font-bold hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-all duration-200 shadow-xs text-xs"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-slate-400 dark:text-slate-500 italic text-sm">JavaScript, React, Node.js, Python, SQL (comma-separated)...</p>
                      <p className="text-[10px] text-slate-400 font-semibold">Provide comma-separated values to display clean tags.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Work Experience */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Work Experience</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  {isEditing ? (
                    <Textarea
                      name="workExperience"
                      value={formData.workExperience}
                      onChange={handleChange}
                      rows={6}
                      className="rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed]"
                      placeholder="Detail your internships or work placements (company, position, date, key activities)..."
                    />
                  ) : formData.workExperience?.trim() ? (
                    <div className="space-y-4">
                      {formData.workExperience?.split("\n\n").filter(Boolean).map((exp, index) => (
                        <div key={index} className="flex gap-4 items-start bg-slate-50/50 dark:bg-slate-950/10 p-5 rounded-2xl border border-slate-100 dark:border-slate-850 hover:shadow-xs transition-shadow">
                          <div className="shrink-0 w-2.5 h-2.5 rounded-full bg-[#7c3aed] mt-1.5 shadow-[0_0_8px_rgba(124,58,237,0.4)]" />
                          <p className="text-slate-650 dark:text-slate-350 leading-relaxed text-sm whitespace-pre-wrap flex-1 font-medium">{exp.trim()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic text-sm">Detail your internships or work placements (company, position, date, key activities)...</p>
                  )}
                </CardContent>
              </Card>

              {/* Projects */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <Code className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Key Projects</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  {isEditing ? (
                    <Textarea
                      name="projects"
                      value={formData.projects}
                      onChange={handleChange}
                      rows={6}
                      className="rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed]"
                      placeholder="List your coding projects, technical challenges, and achievements..."
                    />
                  ) : formData.projects?.trim() ? (
                    <div className="grid gap-4 grid-cols-1">
                      {formData.projects?.split("\n\n").filter(Boolean).map((proj, index) => {
                        const lines = proj.trim().split("\n");
                        const title = lines[0] || "Project Details";
                        const desc = lines.slice(1).join("\n");
                        return (
                          <div key={index} className="bg-slate-50/50 dark:bg-slate-950/10 p-5 rounded-2xl border border-slate-100 dark:border-slate-850 hover:shadow-xs transition-all">
                            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#7c3aed]" /> {title}
                            </h4>
                            {desc && <p className="text-slate-600 dark:text-slate-350 text-sm leading-relaxed ml-3.5 whitespace-pre-wrap font-medium">{desc}</p>}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic text-sm">List your coding projects, technical challenges, and achievements...</p>
                  )}
                </CardContent>
              </Card>

              {/* Education */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Education History</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  {isEditing ? (
                    <Textarea
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                      rows={4}
                      className="rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed]"
                      placeholder="List your schooling, high school and college degrees with graduation dates..."
                    />
                  ) : formData.education?.trim() ? (
                    <div className="space-y-4">
                      {formData.education?.split("\n\n").filter(Boolean).map((edu, index) => (
                        <div key={index} className="flex gap-4 items-start bg-slate-50/50 dark:bg-slate-950/10 p-5 rounded-2xl border border-slate-100 dark:border-slate-850 hover:shadow-xs transition-shadow">
                          <div className="shrink-0 w-2.5 h-2.5 rounded-full bg-[#7c3aed] mt-1.5 shadow-[0_0_8px_rgba(124,58,237,0.4)]" />
                          <p className="text-slate-650 dark:text-slate-350 leading-relaxed text-sm whitespace-pre-wrap flex-1 font-medium">{edu.trim()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic text-sm">List your schooling, high school and college degrees with graduation dates...</p>
                  )}
                </CardContent>
              </Card>

              {/* Certifications */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <Award className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Certifications & Accreditations</CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  {isEditing ? (
                    <Textarea
                      name="certifications"
                      value={formData.certifications}
                      onChange={handleChange}
                      rows={4}
                      className="rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed]"
                      placeholder="e.g. AWS Certified Solutions Architect, Google Cloud Developer..."
                    />
                  ) : formData.certifications?.trim() ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {formData.certifications?.split("\n").filter(Boolean).map((cert, index) => (
                        <div key={index} className="flex items-center gap-3 p-4 bg-slate-50/50 dark:bg-slate-950/10 border border-slate-100 dark:border-slate-850 rounded-2xl hover:shadow-xs transition-shadow">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                          <span className="text-slate-800 dark:text-slate-200 text-sm font-semibold leading-snug">{cert.trim()}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 dark:text-slate-500 italic text-sm">e.g. AWS Certified Solutions Architect, Google Cloud Developer...</p>
                  )}
                </CardContent>
              </Card>

              {/* Resume / CV Document Card */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md hover:border-purple-250 dark:hover:border-purple-900/50">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Resume / CV Document</CardTitle>
                </CardHeader>
                <CardContent className="pt-2 space-y-4">
                  {userData?.resumes && userData.resumes.length > 0 ? (
                    <div className="space-y-3">
                      {userData.resumes.map((res: any) => (
                        <div key={res.id} className={`flex flex-col sm:flex-row gap-3 items-center justify-between p-4 rounded-2xl border transition-all duration-200 ${res.is_default ? 'bg-purple-50/40 dark:bg-purple-950/10 border-purple-200 dark:border-purple-900/40' : 'bg-slate-50/50 dark:bg-slate-950/10 border-slate-150 dark:border-slate-800'}`}>
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className={`p-2 rounded-xl ${res.is_default ? 'bg-purple-100 dark:bg-purple-900/40 text-[#7c3aed] dark:text-purple-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                              <FileText className="w-6 h-6" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{res.name || 'Resume Document'}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-[10px] text-slate-400">{new Date(res.created_at).toLocaleDateString()}</p>
                                {res.is_default && (
                                  <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 text-[9px] px-1.5 py-0">Default</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => window.open(res.resume_url, '_blank')}
                              className="rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 h-8 text-xs cursor-pointer"
                            >
                              View
                            </Button>
                            {!res.is_default && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleSetDefaultResume(res.id)}
                                className="rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 h-8 text-xs cursor-pointer"
                              >
                                Set Default
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteResume(res.id)}
                              className="rounded-xl text-red-550 hover:text-red-650 hover:bg-red-50 dark:hover:bg-red-950/25 h-8 w-8 p-0 cursor-pointer flex items-center justify-center border-none"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border-2 border-dashed border-slate-250 dark:border-slate-800 rounded-2xl">
                      <p className="text-xs text-slate-400">No PDF or Word document uploaded yet.</p>
                    </div>
                  )}

                  {!userData?.resumes || userData.resumes.length < 5 ? (
                    <div className="space-y-2">
                      <Label className="text-xs text-slate-500 font-bold dark:text-slate-400">Upload new resume</Label>
                      <label className="flex items-center justify-center gap-3 cursor-pointer border-2 border-dashed border-purple-200 dark:border-purple-900/60 rounded-2xl px-4 py-6 hover:bg-[#f3e8ff]/20 dark:hover:bg-purple-900/10 hover:border-purple-400 dark:hover:border-purple-800 transition-all duration-200">
                        {uploadingResume ? (
                          <>
                            <Loader2 className="w-5 h-5 text-purple-500 animate-spin" />
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Uploading to R2...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-5 h-5 text-[#7c3aed]" />
                            <div>
                              <p className="text-sm font-bold text-[#7c3aed] dark:text-purple-400">Click to upload new Resume/CV</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">PDF, DOC, DOCX up to 10MB</p>
                            </div>
                          </>
                        )}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="hidden"
                          disabled={uploadingResume}
                          onChange={handleResumeUpload}
                        />
                      </label>
                    </div>
                  ) : (
                    <p className="text-xs text-amber-500 font-medium bg-amber-50 dark:bg-amber-950/20 border border-amber-200 p-3 rounded-xl">
                      Maximum of 5 resumes reached. Please delete one of your older resumes if you want to upload a different one.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Batch Details Section */}
              {batchDetails && (
                <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md">
                  <CardHeader className="pb-3 flex flex-row items-center gap-3">
                    <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">{batchDetails.name || "Batch details"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-2">
                    {batchDetails.description && (
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-medium">{batchDetails.description}</p>
                    )}
                    <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50/50 dark:bg-slate-950/10 p-5 rounded-2xl border border-slate-100 dark:border-slate-850">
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

              {/* Personal AI Integration Section */}
              <Card className="shadow-sm border border-slate-200/80 dark:border-slate-800/80 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-md mt-6">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/50 rounded-xl text-[#7c3aed] dark:text-purple-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-md font-extrabold text-slate-900 dark:text-white">Personal AI Integration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-2">
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-medium">
                    Connect your personal Google Gemini API Key to enable AI-powered "Learn &amp; Practice" Mock Interviews. Assigned interviews will use your organization's key.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <Label className="text-xs font-bold text-slate-500 dark:text-slate-400">Gemini API Key</Label>
                      <div className="flex gap-3">
                        <Input
                          type="password"
                          placeholder="AIzaSy..."
                          value={geminiKey}
                          onChange={(e) => setGeminiKey(e.target.value)}
                          className="h-10 rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed]"
                        />
                        <Button
                          onClick={(e) => {
                            e.preventDefault();
                            handleValidateGeminiKey();
                          }}
                          disabled={isValidatingKey || !geminiKey.trim()}
                          className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-xl h-10 px-5 font-bold shadow-md transition-all disabled:opacity-50"
                        >
                          {isValidatingKey ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            "Validate & Save"
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    {keyLastValidatedAt && (
                      <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span className="font-semibold text-xs">Last Validated: {keyLastValidatedAt}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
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