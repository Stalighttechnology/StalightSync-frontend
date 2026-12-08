"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormPageSkeleton } from "@/components/common/PageSkeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  User, Briefcase, Code, Award, GraduationCap,
  Lock, Edit3, Sparkles, Save, Camera, Loader2,
  Phone, Mail, MapPin, Hash, CheckCircle2, ChevronRight, FileText, Upload, Trash2
} from "lucide-react";
import { apiFetch, getCurrentUser } from "@/lib/api";
import { toast } from "sonner";

interface ProfileData {
  fullName?: string;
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
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [batchDetails, setBatchDetails] = useState<any>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);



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
          const currentUser = await getCurrentUser();
          const normalizedProfile = {
            summary: data.profile.summary || "",
            fullName: `${data.profile.first_name || currentUser?.first_name || ''} ${data.profile.last_name || currentUser?.last_name || ''}`.trim() || currentUser?.name || currentUser?.username || "",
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
        setIsPasswordModalOpen(false);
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
      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(responseData.error || "Failed to update profile");
      }
      return responseData.user;
    } catch (error: any) {
      toast.error(error.message || "Error saving profile");
      return null;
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

    const updatedUser = await saveProfile(formData);
    if (updatedUser) {
      toast.success("Profile saved!");

      // Fast sync local storage
      localStorage.setItem("user_data", JSON.stringify(updatedUser));
      const parsed = updatedUser;
      parsed.name = `${parsed.first_name || ''} ${parsed.last_name || ''}`.trim() || parsed.username;
      localStorage.setItem("user_data", JSON.stringify(parsed));
      window.dispatchEvent(new Event("user_data_updated"));

      setIsEditing(false);
      await loadProfile();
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
    <div className="w-full p-4 md:p-6 space-y-6 animate-in fade-in duration-300">
      {/* Shared profile header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Profile Information</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your personal, academic, and professional information.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsPasswordModalOpen(true)}
            className="gap-1.5 rounded-xl font-semibold"
          >
            <Lock className="w-4 h-4" />
            Password
          </Button>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm font-semibold cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            {isEditing ? "Cancel" : "Edit Profile"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Avatar, Academics & Account Info */}
        <div className="xl:col-span-3 space-y-6 xl:sticky xl:top-4">

          {/* Avatar Card */}
          <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="p-6 text-center">

              {/* Photo Ring */}
              <div className="relative mb-4 inline-block group">
                <div className="w-24 h-24 rounded-full ring-2 ring-border overflow-hidden bg-primary/10 flex items-center justify-center shadow-sm relative transition-all duration-200 group-hover:ring-primary">
                  {uploadingPhoto ? (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white z-10 backdrop-blur-xs">
                      <Loader2 className="w-7 h-7 animate-spin text-primary" />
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
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold tracking-wider">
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
              <h2 className="text-lg font-bold text-foreground leading-tight">
                {userData?.first_name ? `${userData.first_name} ${userData.last_name || ""}`.trim() : userData?.username || "Student"}
              </h2>
              <div className="flex items-center justify-center gap-1.5 mt-1.5 text-muted-foreground text-xs font-medium">
                <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="truncate max-w-[200px]">{userData?.email || "Not Provided"}</span>
              </div>

              {/* Dynamic Academic Details (Sidebar) */}
              <div className="mt-5 pt-5 border-t border-border text-left space-y-4">
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Academic & Contact</h3>

                {isEditing ? (
                  /* Editable Academic Inputs */
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <Label htmlFor="fullName" className="text-xs font-bold text-slate-500 dark:text-slate-400">Full Name</Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="h-10 rounded-xl text-sm border-slate-200 dark:border-slate-800 focus-visible:ring-[#7c3aed] focus-visible:border-[#7c3aed]"
                        placeholder="e.g. John Doe"
                      />
                    </div>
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
                          className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] dark:text-white disabled:opacity-70 disabled:cursor-not-allowed appearance-none"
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

        </div>

        {/* Right Column: Profile details & structured content */}
        <div className="xl:col-span-9 space-y-6">

          {/* Profile Form Content */}
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Structured Content Sections */}
            <div className="space-y-6">

              {/* Professional Summary */}
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
              <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <CardHeader className="pb-3 flex flex-row items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
                            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Uploading ...</span>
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
                <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                  <CardHeader className="pb-3 flex flex-row items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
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
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-8 py-5 font-semibold shadow-sm"
                >
                  <Save className="w-4 h-4 mr-2" /> Save Profile
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>

      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="old-password">Current Password</Label>
              <Input id="old-password" type="password" value={passwords.oldPassword} onChange={e => setPasswords({ ...passwords, oldPassword: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" value={passwords.newPassword} onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input id="confirm-password" type="password" value={passwords.confirmPassword} onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsPasswordModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={changingPassword}>{changingPassword ? "Updating..." : "Update Password"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Loader = () => <FormPageSkeleton />;

export default CompleteProfile;
