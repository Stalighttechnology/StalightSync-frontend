// src/pages/company/Profile.tsx
"use client";

import React, { useEffect, useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { FormPageSkeleton } from "@/components/common/PageSkeletons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Building2, MapPin, User, Edit2, X, Eye, EyeOff, KeyRound,
  Loader2, ExternalLink, Lock, Camera, ShieldCheck, Check,
  Briefcase, Users, Phone, Mail, Globe, Bot, TestTube, Key, CheckCircle, Clock
} from "lucide-react";

interface CompanyProfileData {
  id?: string;
  company_name: string;
  website?: string;
  description?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  contact_person_name?: string;
  contact_person_email?: string;
  contact_person_phone?: string;
  contact_person_designation?: string;
  logo_url?: string | null;
  industry?: string;
  company_size?: string;
  sector?: string;
  headquarters?: string;
  contact_email?: string;
  contact_phone?: string;
  phone?: string;
  is_verified?: boolean;
}

function getInitials(name: string) {
  if (!name) return 'C'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name[0].toUpperCase()
}

/* ── Info Row ───────────────────────────────────────────────────── */
const InfoRow = ({
  icon: Icon, label, value, accent = false, pill = false,
}: {
  icon: React.ElementType; label: string; value: React.ReactNode;
  accent?: boolean; pill?: boolean;
}) => (
  <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <div className="mt-0.5 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-primary" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-0.5">{label}</p>
      {pill ? (
        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${accent
          ? 'bg-primary/10 text-primary'
          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'}`}>
          {value}
        </span>
      ) : (
        <p className={`text-sm font-semibold truncate ${accent
          ? 'text-primary'
          : 'text-slate-800 dark:text-slate-100'}`}>
          {value || <span className="text-slate-400 font-normal italic font-semibold">Not set</span>}
        </p>
      )}
    </div>
  </div>
)

/* ── Form Field ─────────────────────────────────────────────────── */
const FormField = ({
  icon: Icon, label, id, value, onChange, type = 'text', isSelect = false, isTextarea = false, selectOptions = [], readOnly = false
}: {
  icon: React.ElementType; label: string; id: string; value?: string | null;
  onChange: (v: string) => void; type?: string; isSelect?: boolean; isTextarea?: boolean;
  selectOptions?: string[]; readOnly?: boolean;
}) => (
  <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <div className="mt-1.5 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-primary" />
    </div>
    <div className="flex-1 min-w-0">
      <label htmlFor={id} className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 block mb-1">
        {label}
      </label>
      {readOnly ? (
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 px-1 py-1">
          {value || <span className="italic">Not set</span>}
        </p>
      ) : isTextarea ? (
        <textarea
          id={id}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
        />
      ) : isSelect ? (
        <select
          id={id}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
        >
          {selectOptions.map(opt => (
            <option key={opt} value={opt} className="dark:bg-slate-800">{opt}</option>
          ))}
        </select>
      ) : (
        <Input
          id={id}
          type={type}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:border-primary focus:ring-primary/20"
        />
      )}
    </div>
  </div>
)

/* ── Profile Field Switcher ─────────────────────────────────────── */
const ProfileField = ({
  icon: Icon, label, id, value, onChange, isEditing, type = 'text', isSelect = false, isTextarea = false, selectOptions = [], readOnly = false, pill = false, accent = false
}: {
  icon: React.ElementType; label: string; id: string; value?: string | null;
  onChange?: (v: string) => void; isEditing: boolean; type?: string; isSelect?: boolean; isTextarea?: boolean;
  selectOptions?: string[]; readOnly?: boolean; pill?: boolean; accent?: boolean;
}) => {
  if (isEditing) {
    return (
      <FormField
        icon={Icon}
        label={label}
        id={id}
        value={value}
        onChange={onChange || (() => { })}
        type={type}
        isSelect={isSelect}
        isTextarea={isTextarea}
        selectOptions={selectOptions}
        readOnly={readOnly}
      />
    )
  }
  return (
    <InfoRow
      icon={Icon}
      label={label}
      value={value}
      pill={pill}
      accent={accent}
    />
  )
}

/* ── Section Header ─────────────────────────────────────────────── */
const SectionHeading = ({ icon: Icon, title }: { icon: React.ElementType; title: string }) => (
  <div className="flex items-center gap-2.5 mb-4">
    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
      <Icon className="w-3.5 h-3.5 text-primary" />
    </div>
    <h2 className="text-sm font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">
      {title}
    </h2>
  </div>
)

/* ── Password Field ─────────────────────────────────────────────── */
const PasswordField = ({
  id, label, value, onChange, required = true,
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; required?: boolean;
}) => {
  const [show, setShow] = useState(false)
  return (
    <div>
      <Label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="pr-10 border-slate-200 dark:border-slate-700 focus:border-primary focus:ring-primary/20"
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

export default function CompanyProfile() {
  const [data, setData] = useState<CompanyProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<CompanyProfileData>({
    company_name: "", website: "", description: "", address: "",
    city: "", state: "", pincode: "", contact_person_name: "",
    contact_person_email: "", contact_person_phone: "",
    contact_person_designation: "", logo_url: null, industry: "",
    company_size: "", sector: "", headquarters: "", contact_email: "",
    contact_phone: "", phone: "",
  });

  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [changingPassword, setChangingPassword] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)

  // Gemini Settings State
  const [geminiKey, setGeminiKey] = useState('')
  const [isValidatingKey, setIsValidatingKey] = useState(false)
  const [keyLastValidatedAt, setKeyLastValidatedAt] = useState<string | null>(null)
  const [recordingRetentionDays, setRecordingRetentionDays] = useState('30')
  const [hasExistingKey, setHasExistingKey] = useState(false)

  const [activeSubTab, setActiveSubTab] = useState<string>('Details')

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    fetchProfile();
    
    const fetchGeminiStatus = async () => {
      try {
        const res = await apiFetch('/profile/gemini-key/?context=organization');
        const resData = await res.json();
        if (res.ok && resData.has_key) {
          setHasExistingKey(true);
          setKeyLastValidatedAt(new Date(resData.last_validated_at).toLocaleString());
        }
      } catch (err) {
        console.error('Failed to load gemini key status:', err);
      }
    };
    fetchGeminiStatus();
  }, []);

  const handleValidateGeminiKey = async () => {
    if (!geminiKey.trim()) {
      toast.error('Please enter a Gemini API Key to validate.');
      return;
    }
    setIsValidatingKey(true);
    try {
      const res = await apiFetch('/gemini/validate-key/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ api_key: geminiKey, context: 'organization' }),
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        toast.success(resData.message || 'API Key successfully validated and saved!');
        setKeyLastValidatedAt(new Date().toLocaleString());
        setGeminiKey('');
        setHasExistingKey(true);
      } else {
        toast.error(resData.message || 'Invalid API Key.');
      }
    } catch (err) {
      toast.error('Error validating API key.');
    } finally {
      setIsValidatingKey(false);
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/company/profile/");
      if (!res.ok) throw new Error("Failed to fetch profile");
      const profileData = await res.json();
      const d = profileData.profile || profileData;
      setData(d);
      setFormData({
        company_name: d.company_name || "",
        website: d.website || "",
        description: d.description || "",
        address: d.address || "",
        city: d.city || "",
        state: d.state || "",
        pincode: d.pincode || "",
        contact_person_name: d.contact_person_name || "",
        contact_person_email: d.contact_person_email || "",
        contact_person_phone: d.contact_person_phone || "",
        contact_person_designation: d.contact_person_designation || "",
        logo_url: d.logo_url || null,
        industry: d.industry || "",
        company_size: d.company_size || "",
        sector: d.sector || "",
        headquarters: d.headquarters || "",
        contact_email: d.contact_email || "",
        contact_phone: d.contact_phone || "",
        phone: d.phone || "",
        is_verified: d.is_verified || false,
      });

      // Sync the logo URL to localStorage so the navbar updates correctly if it was broken
      const rawUser = localStorage.getItem("user_data");
      if (rawUser && d.logo_url) {
        try {
          const parsed = JSON.parse(rawUser);
          if (parsed.profile_picture_url !== d.logo_url) {
            parsed.profile_picture_url = d.logo_url;
            localStorage.setItem("user_data", JSON.stringify(parsed));
            window.dispatchEvent(new Event("user_data_updated"));
          }
        } catch (e) {
          console.error("Failed to parse user_data", e);
        }
      }
    } catch (error) {
      console.error("Error fetching company profile:", error);
      toast.error("Failed to load company profile");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be smaller than 2MB");
      return;
    }
    try {
      setUploadingLogo(true);
      const fd = new FormData();
      fd.append("logo", file);
      const response = await apiFetch("/company/upload-logo/", {
        method: "POST",
        body: fd,
      });
      if (response.ok) {
        const result = await response.json();
        toast.success("Company logo updated!");
        setData((prev) => prev ? { ...prev, logo_url: result.logo_url } : null);
        setFormData((prev) => ({ ...prev, logo_url: result.logo_url }));

        // Update global navbar profile icon
        const rawUser = localStorage.getItem("user_data");
        if (rawUser) {
          try {
            const parsed = JSON.parse(rawUser);
            parsed.profile_picture_url = result.logo_url;
            localStorage.setItem("user_data", JSON.stringify(parsed));
            window.dispatchEvent(new Event("user_data_updated"));
          } catch (e) {
            console.error("Failed to update user_data in localStorage", e);
          }
        }
      } else {
        const err = await response.json();
        toast.error(err.error || "Failed to upload logo");
      }
    } catch (error) {
      console.error("Error uploading logo:", error);
      toast.error("Error uploading company logo.");
    } finally {
      setUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleCancel = () => { 
    setIsEditing(false); 
    if (data) setFormData({
      company_name: data.company_name || "",
      website: data.website || "",
      description: data.description || "",
      address: data.address || "",
      city: data.city || "",
      state: data.state || "",
      pincode: data.pincode || "",
      contact_person_name: data.contact_person_name || "",
      contact_person_email: data.contact_person_email || "",
      contact_person_phone: data.contact_person_phone || "",
      contact_person_designation: data.contact_person_designation || "",
      logo_url: data.logo_url || null,
      industry: data.industry || "",
      company_size: data.company_size || "",
      sector: data.sector || "",
      headquarters: data.headquarters || "",
      contact_email: data.contact_email || "",
      contact_phone: data.contact_phone || "",
      phone: data.phone || "",
      is_verified: data.is_verified || false,
    }); 
  };

  const handleChange = (field: string, val: string) => {
    setFormData(prev => ({ ...prev, [field]: val }))
  }

  const handleSave = async () => {
    if (!formData.company_name.trim()) { toast.error("Company name is required"); return; }
    try {
      setSaving(true);
      const res = await apiFetch("/company/profile/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || error.error || "Failed to update profile");
      }
      const updatedData = await res.json();
      const profileData = updatedData.profile || updatedData;
      setData(profileData);
      setFormData(profileData);
      
      // Fast sync local storage for name
      const cachedUser = localStorage.getItem('user_data');
      if (cachedUser) {
        try {
          const parsed = JSON.parse(cachedUser);
          if (profileData.company_name) {
            parsed.name = profileData.company_name;
            parsed.first_name = profileData.company_name;
            localStorage.setItem('user_data', JSON.stringify(parsed));
            window.dispatchEvent(new Event('user_data_updated'));
          }
        } catch(e) {}
      }
      
      toast.success("Profile updated successfully");
      setIsEditing(false);
    } catch (error: any) {
      console.error("Error saving company profile:", error);
      toast.error(error.message || "Error updating profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (passwords.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    try {
      setChangingPassword(true);
      const res = await apiFetch("/auth/change-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPassword: passwords.oldPassword,
          newPassword: passwords.newPassword,
        }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || "Failed to change password");
      }
      toast.success("Password updated successfully");
      setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setIsPasswordModalOpen(false)
    } catch (error: any) {
      console.error("Error changing password:", error);
      toast.error(error.message || "Failed to change password");
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return <FormPageSkeleton />;
  }

  const initials = getInitials(data?.company_name || 'Company')

  const tabItems = [
    'Details',
    'AI Interview Integration',
    'Security'
  ]

  return (
    <div className="w-full space-y-6 pb-10">
      
      {/* ── Page Header Section ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Company Profile</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            View and update your organization information and identity.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isEditing ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-xl font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm font-semibold"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save Changes
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm font-semibold"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPasswordModalOpen(true)}
                className="gap-1.5 rounded-xl font-semibold"
              >
                <KeyRound className="w-4 h-4" />
                Password
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* ── Left Column: Company Summary ── */}
        <div className="xl:col-span-3 w-full">
          <Card className="rounded-xl border border-border bg-card shadow-sm overflow-hidden xl:min-h-[462px] flex flex-col">
            <CardContent className="p-6 flex-1 flex flex-col items-center justify-center text-center">
              <div className="relative mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <div className="w-24 h-24 rounded-full ring-2 ring-border overflow-hidden bg-primary/10 flex items-center justify-center relative transition-all duration-200 group-hover:ring-primary">
                  {formData.logo_url ? (
                    <img
                      src={formData.logo_url}
                      alt={formData.company_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-primary">{initials}</span>
                  )}
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploadingLogo ? (
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    ) : (
                      <Camera className="w-5 h-5 text-white" />
                    )}
                  </div>
                </div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleLogoUpload}
                accept="image/*"
                className="hidden"
              />

              <h2 className="text-lg font-bold text-foreground tracking-tight truncate max-w-full">
                {formData.company_name || 'Company Name'}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5 truncate max-w-full">
                {formData.industry || 'Industry Not Set'}
              </p>

              <Badge
                variant="outline"
                className={`mt-2 text-xs font-medium ${
                  data?.is_verified
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                    : 'bg-muted text-muted-foreground border-border'
                }`}
              >
                {data?.is_verified ? 'Verified Account' : 'Unverified'}
              </Badge>

              <div className="w-full mt-5 pt-5 border-t border-border space-y-3 text-left">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Email
                  </p>
                  <p className="text-sm font-medium text-foreground break-words mt-0.5">
                    {formData.contact_email || formData.contact_person_email || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Mobile
                  </p>
                  <p className="text-sm font-medium text-foreground mt-0.5">
                    {formData.contact_phone || formData.phone || formData.contact_person_phone || 'Not set'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Right Column: Profile Form ── */}
        <div className="xl:col-span-9 flex flex-col space-y-6 w-full">
          {/* Profile Tabs */}
          <div className="border-b border-border overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1 pb-2">
              {tabItems.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  className={`flex-shrink-0 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${activeSubTab === tab
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Form Content */}
          <div className="w-full space-y-6">

            {/* Details Tab */}
            {activeSubTab === 'Details' && (
              <div className="space-y-6">
                
                {/* Company Information */}
                <div className="rounded-xl border border-border bg-card shadow-sm p-5">
                  <SectionHeading icon={Building2} title="Company Information" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    <ProfileField
                      icon={Building2}
                      label="Company Name"
                      id="company_name"
                      value={formData.company_name}
                      onChange={(v) => handleChange('company_name', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={Briefcase}
                      label="Industry"
                      id="industry"
                      value={formData.industry}
                      onChange={(v) => handleChange('industry', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={Users}
                      label="Company Size"
                      id="company_size"
                      value={formData.company_size}
                      onChange={(v) => handleChange('company_size', v)}
                      isEditing={isEditing}
                      isSelect={true}
                      selectOptions={[
                        "",
                        "1-10",
                        "11-50",
                        "51-200",
                        "201-500",
                        "501-1000",
                        "1000+",
                      ]}
                    />
                    <ProfileField
                      icon={Building2}
                      label="Sector"
                      id="sector"
                      value={formData.sector}
                      onChange={(v) => handleChange('sector', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={Globe}
                      label="Website"
                      id="website"
                      value={formData.website}
                      onChange={(v) => handleChange('website', v)}
                      isEditing={isEditing}
                    />
                  </div>
                </div>

                {/* About Company */}
                <div className="rounded-xl border border-border bg-card shadow-sm p-5">
                  <SectionHeading icon={User} title="About Company" />
                  <div className="space-y-1">
                    <ProfileField
                      icon={User}
                      label="Description"
                      id="description"
                      value={formData.description}
                      onChange={(v) => handleChange('description', v)}
                      isEditing={isEditing}
                      isTextarea
                    />
                  </div>
                </div>

                {/* Headquarters & Address */}
                <div className="rounded-xl border border-border bg-card shadow-sm p-5">
                  <SectionHeading icon={MapPin} title="Headquarters & Address" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    <ProfileField
                      icon={Building2}
                      label="Headquarters"
                      id="headquarters"
                      value={formData.headquarters}
                      onChange={(v) => handleChange('headquarters', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={MapPin}
                      label="Address"
                      id="address"
                      value={formData.address}
                      onChange={(v) => handleChange('address', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={MapPin}
                      label="City"
                      id="city"
                      value={formData.city}
                      onChange={(v) => handleChange('city', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={MapPin}
                      label="State"
                      id="state"
                      value={formData.state}
                      onChange={(v) => handleChange('state', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={MapPin}
                      label="Pincode"
                      id="pincode"
                      value={formData.pincode}
                      onChange={(v) => handleChange('pincode', v)}
                      isEditing={isEditing}
                    />
                  </div>
                </div>

                {/* Primary Contact */}
                <div className="rounded-xl border border-border bg-card shadow-sm p-5">
                  <SectionHeading icon={User} title="Primary Contact" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    <ProfileField
                      icon={User}
                      label="Contact Person Name"
                      id="contact_person_name"
                      value={formData.contact_person_name}
                      onChange={(v) => handleChange('contact_person_name', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={Briefcase}
                      label="Designation"
                      id="contact_person_designation"
                      value={formData.contact_person_designation}
                      onChange={(v) => handleChange('contact_person_designation', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={Mail}
                      label="Contact Email"
                      id="contact_person_email"
                      value={formData.contact_person_email}
                      onChange={(v) => handleChange('contact_person_email', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={Phone}
                      label="Contact Phone"
                      id="contact_person_phone"
                      value={formData.contact_person_phone}
                      onChange={(v) => handleChange('contact_person_phone', v)}
                      isEditing={isEditing}
                    />
                  </div>
                </div>

              </div>
            )}

            {/* AI Interview Integration Tab */}
            {activeSubTab === 'AI Interview Integration' && (
              <div className="rounded-xl border border-border bg-card shadow-sm p-5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">AI Interview Integration</h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-2xl">
                  Configure your organization's Google Gemini API Key. This key will be used to power all AI Voice Interviews assigned to candidates by your organization.
                </p>

                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Gemini API Key
                    </label>
                    <div className="flex gap-3">
                      <Input
                        type="password"
                        placeholder={hasExistingKey ? "AIzaSy... (Key is configured)" : "AIzaSy..."}
                        value={geminiKey}
                        onChange={(e) => setGeminiKey(e.target.value)}
                        className="w-full max-w-md h-10 px-3.5 rounded-xl border-slate-200 dark:border-slate-700 text-sm"
                      />
                      <button
                        onClick={handleValidateGeminiKey}
                        disabled={isValidatingKey || !geminiKey.trim()}
                        className="flex items-center justify-center gap-2 px-5 h-10 rounded-xl text-xs font-bold text-white bg-primary hover:bg-primary/90 transition-all disabled:opacity-50"
                      >
                        {isValidatingKey ? (
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <TestTube className="w-3.5 h-3.5" />
                        )}
                        Validate & Save
                      </button>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded-lg p-4 space-y-3 max-w-md mt-2">
                      <div className="flex items-start gap-2">
                        <Key className="w-4 h-4 text-primary mt-0.5" />
                        <div>
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Don't have a Gemini API Key?</h4>
                          <ol className="text-xs text-slate-600 dark:text-slate-400 mt-2 list-decimal list-inside space-y-1">
                            <li>Visit <strong>Google AI Studio</strong>.</li>
                            <li>Sign in with your Google account.</li>
                            <li>Click <strong>Get API Key</strong>.</li>
                            <li>Create a new API key.</li>
                            <li>Copy the generated key.</li>
                            <li>Paste it above and click <strong>Validate & Save</strong>.</li>
                          </ol>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="p-0 h-auto text-primary hover:text-primary/80 text-xs font-semibold flex items-center gap-1"
                        onClick={() => window.open('https://aistudio.google.com/app/apikey', '_blank')}
                      >
                        Get Gemini API Key <ExternalLink className="w-3 h-3" />
                      </button>

                      <div className="text-[10px] text-slate-500 dark:text-slate-500 leading-tight space-y-1 pt-1 border-t border-purple-100 dark:border-purple-800/50">
                        <p>• Your API key is encrypted and stored securely.</p>
                        <p>• It is used only for AI Voice Interviews.</p>
                        <p>• Your key is never shared with other organizations.</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-700/60">
                    <div className="flex flex-col gap-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Validation Status
                      </label>
                      <div className="flex items-center gap-2 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 text-sm text-slate-700 dark:text-slate-300">
                        {keyLastValidatedAt ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-500" />
                            <span>Valid (Last: {keyLastValidatedAt})</span>
                          </>
                        ) : (
                          <span className="text-slate-400">Never Validated</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        Recording Retention (Days)
                      </label>
                      <Input
                        type="number"
                        min="1"
                        max="365"
                        value={recordingRetentionDays}
                        onChange={(e) => setRecordingRetentionDays(e.target.value)}
                        className="w-full h-10 px-3.5 rounded-xl border-slate-200 dark:border-slate-700 text-sm"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        Audio recordings will be automatically deleted from cloud storage after the configured retention period.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeSubTab === 'Security' && (
              <div className="rounded-xl border border-border bg-card shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <SectionHeading icon={KeyRound} title="Change Password" />
                  <button
                    onClick={() => setIsPasswordModalOpen(true)}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-primary/30 hover:text-primary hover:bg-primary/5 transition-all shadow-sm flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Update Password
                  </button>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    Use the button above to securely change your organization account's password.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Change Password Modal ── */}
      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <PasswordField
              id="oldPassword"
              label="Current Password"
              value={passwords.oldPassword}
              onChange={(v) => setPasswords(prev => ({ ...prev, oldPassword: v }))}
            />
            <PasswordField
              id="newPassword"
              label="New Password"
              value={passwords.newPassword}
              onChange={(v) => setPasswords(prev => ({ ...prev, newPassword: v }))}
            />
            <PasswordField
              id="confirmPassword"
              label="Confirm New Password"
              value={passwords.confirmPassword}
              onChange={(v) => setPasswords(prev => ({ ...prev, confirmPassword: v }))}
            />

            {/* Password strength hint */}
            {passwords.newPassword && (
              <div className="flex gap-1.5">
                {[...Array(4)].map((_, i) => {
                  const strength = passwords.newPassword.length >= 12
                    ? 4 : passwords.newPassword.length >= 8 ? 3
                      : passwords.newPassword.length >= 6 ? 2 : 1
                  return (
                    <div key={i}
                      className="flex-1 h-1 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: i < strength
                          ? strength >= 4 ? '#22c55e' : strength >= 3 ? 'hsl(var(--primary))' : '#f59e0b'
                          : '#e5e7eb'
                      }}
                    />
                  )
                })}
              </div>
            )}

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPasswordModalOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={changingPassword}
                className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {changingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
