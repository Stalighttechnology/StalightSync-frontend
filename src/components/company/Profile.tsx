// src/pages/company/Profile.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Building2, MapPin, User, Edit2, Save, X,
  Loader2, ExternalLink, Lock, Camera,
  Briefcase, Users, Phone, Mail, Map, Globe
} from "lucide-react";
import { toast } from "sonner";
import GeminiSettingsCard from "@/components/common/GeminiSettingsCard";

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

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    uploadData.append("logo", file);

    setUploadingLogo(true);
    try {
      const response = await apiFetch("/company/upload-logo/", {
        method: "POST",
        body: uploadData
      });

      if (response.ok) {
        const result = await response.json();
        toast.success("Company logo updated!");
        setData((prev: any) => ({
          ...prev,
          logo_url: result.logo_url
        }));
        setFormData((prev: any) => ({
          ...prev,
          logo_url: result.logo_url
        }));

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

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/company/profile/");
      if (!res.ok) throw new Error("Failed to fetch profile");
      const profileData = await res.json();
      const d = profileData.profile || profileData;
      setData(d);
      setFormData(d);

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

  const handleEdit = () => setIsEditing(true);
  const handleCancel = () => { setIsEditing(false); if (data) setFormData(data); };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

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
        } catch (e) {
          console.error(e);
        }
      }

      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save profile");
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
    setChangingPassword(true);
    try {
      const response = await apiFetch("/auth/change-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword: passwords.oldPassword, newPassword: passwords.newPassword }),
      });
      if (response.ok) {
        toast.success("Password changed successfully");
        setPasswords({ oldPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        const resData = await response.json();
        toast.error(resData.error || "Failed to change password");
      }
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Error changing password");
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-violet-100"></div>
          <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="text-center text-gray-400 p-8 bg-white rounded-2xl border border-gray-100 shadow-sm max-w-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Building2 className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-sm text-gray-500 mb-6">We couldn't load your company profile data.</p>
          <Button onClick={fetchProfile} variant="outline" className="w-full">
            Retry Loading
          </Button>
        </div>
      </div>
    );
  }

  const inputCls = "h-11 rounded-xl border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm";
  const labelCls = "text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2 flex items-center gap-1.5";
  const requiredMark = <span className="text-rose-500 ml-0.5">*</span>;

  return (
    <div className="w-full space-y-8">

      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden group">
        {/* Premium Gradient Banner */}
        <div className="h-40 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-400 via-purple-600 to-indigo-800 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          {/* Decorative shapes */}
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 blur-3xl rounded-full"></div>
          <div className="absolute left-10 -bottom-20 w-48 h-48 bg-purple-400/20 blur-3xl rounded-full"></div>
        </div>

        <div className="px-6 sm:px-10 pb-8 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-16 sm:-mt-20 mb-6 gap-4">
            {/* Avatar with Editable Overlay */}
            <div className="relative group/avatar inline-block z-10">
              <div className="relative">
                {(isEditing ? formData.logo_url : data.logo_url) ? (
                  <img
                    src={(isEditing ? formData.logo_url : data.logo_url) as string}
                    alt={data.company_name}
                    className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border-8 border-white shadow-xl bg-white transition-transform duration-300 group-hover/avatar:scale-[1.02]"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(data.company_name) + "&background=8b5cf6&color=fff&size=200";
                    }}
                  />
                ) : (
                  <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center border-8 border-white shadow-xl transition-transform duration-300 group-hover/avatar:scale-[1.02]">
                    <Building2 className="w-14 h-14 text-white/90" />
                  </div>
                )}
                
                {isEditing && (
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 w-full h-full bg-black/50 rounded-[1.25rem] sm:rounded-[1.5rem] opacity-0 group-hover/avatar:opacity-100 transition-all duration-200 flex flex-col items-center justify-center cursor-pointer backdrop-blur-sm border-8 border-transparent">
                    {uploadingLogo ? (
                      <Loader2 className="w-8 h-8 animate-spin text-white mb-2" />
                    ) : (
                      <Camera className="w-8 h-8 text-white mb-2" />
                    )}
                    <span className="text-white text-xs font-medium">{uploadingLogo ? "Uploading..." : "Update Logo"}</span>
                  </button>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-2 z-10">
              {!isEditing ? (
                <Button
                  onClick={handleEdit}
                  className="h-11 px-6 rounded-xl bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50 hover:text-violet-700 hover:border-violet-200 transition-all duration-200 gap-2 font-medium"
                >
                  <Edit2 className="w-4 h-4" /> Edit Profile
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleCancel}
                    variant="ghost"
                    disabled={saving}
                    className="h-11 px-6 rounded-xl text-gray-600 font-medium hover:bg-gray-100 transition-all duration-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="h-11 px-8 rounded-xl bg-violet-600 hover:bg-violet-700 hover:shadow-lg hover:shadow-violet-500/25 text-white font-medium transition-all duration-200 gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    {saving ? "Saving…" : "Save Changes"}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Company name & pills */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                {data.company_name}
              </h1>
              {data.is_verified && (
                <div className="bg-emerald-100/80 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  Verified
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
              {data.industry && (
                <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                  <Briefcase className="w-4 h-4 text-violet-600" />
                  <span className="font-medium">{data.industry}</span>
                </div>
              )}
              {data.company_size && (
                <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                  <Users className="w-4 h-4 text-violet-600" />
                  <span className="font-medium">{data.company_size}</span>
                </div>
              )}
              {data.city && data.state && (
                <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                  <MapPin className="w-4 h-4 text-violet-600" />
                  <span className="font-medium">{data.city}, {data.state}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Company Information */}
          <Card className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <div className="p-2 bg-violet-100 rounded-xl text-violet-600">
                  <Building2 className="w-5 h-5" />
                </div>
                Company Details
              </h3>
            </div>
            <CardContent className="p-6">
              {isEditing ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className={labelCls}>Company Name {requiredMark}</label>
                      <Input name="company_name" value={formData.company_name} onChange={handleInputChange} placeholder="Enter your registered company name" className={inputCls} />
                    </div>
                    


                    <div>
                      <label className={labelCls}>Website</label>
                      <div className="relative">
                        <Globe className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <Input name="website" value={formData.website || ""} onChange={handleInputChange} placeholder="https://yourdomain.com" type="url" className={`${inputCls} pl-10`} />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Industry</label>
                      <div className="relative">
                        <Briefcase className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <Input name="industry" value={formData.industry || ""} onChange={handleInputChange} placeholder="e.g., Financial Technology" className={`${inputCls} pl-10`} />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Company Size</label>
                      <div className="relative">
                        <Users className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                        <Input name="company_size" value={formData.company_size || ""} onChange={handleInputChange} placeholder="e.g., 500-1000 employees" className={`${inputCls} pl-10`} />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Sector</label>
                      <Input name="sector" value={formData.sector || ""} onChange={handleInputChange} placeholder="e.g., B2B SaaS" className={inputCls} />
                    </div>
                  </div>
                  
                  <div>
                    <label className={labelCls}>Company Description</label>
                    <Textarea 
                      name="description" 
                      value={formData.description || ""} 
                      onChange={handleInputChange} 
                      placeholder="Tell candidates about your company's mission, vision, and what makes it a great place to work..." 
                      className="min-h-[160px] rounded-xl border-gray-200 bg-gray-50/50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm resize-y leading-relaxed p-4" 
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  {data.description && (
                    <div>
                      <h4 className={labelCls}>About Us</h4>
                      <div className="text-gray-700 text-sm md:text-base leading-relaxed bg-gray-50/50 p-5 rounded-2xl border border-gray-100">
                        {data.description}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <h4 className={labelCls}><Globe className="w-3.5 h-3.5 text-violet-500" /> Website</h4>
                      {data.website ? (
                        <a href={data.website} target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:text-violet-800 font-medium hover:underline flex items-center gap-1.5 text-base break-all mt-1">
                          {data.website.replace(/^https?:\/\//, '')} <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <p className="text-gray-400 text-base mt-1 italic">Not provided</p>
                      )}
                    </div>
                    <div>
                      <h4 className={labelCls}><Briefcase className="w-3.5 h-3.5 text-violet-500" /> Industry</h4>
                      <p className="text-gray-800 font-medium text-base mt-1">{data.industry || "—"}</p>
                    </div>
                    <div>
                      <h4 className={labelCls}><Users className="w-3.5 h-3.5 text-violet-500" /> Company Size</h4>
                      <p className="text-gray-800 font-medium text-base mt-1">{data.company_size || "—"}</p>
                    </div>
                    <div>
                      <h4 className={labelCls}>Sector</h4>
                      <p className="text-gray-800 font-medium text-base mt-1">{data.sector || "—"}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Address */}
          <Card className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <div className="p-2 bg-emerald-100 rounded-xl text-emerald-600">
                  <Map className="w-5 h-5" />
                </div>
                Headquarters Address
              </h3>
            </div>
            <CardContent className="p-6">
              {isEditing ? (
                <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <label className={labelCls}>Street Address</label>
                    <Input name="address" value={formData.address || ""} onChange={handleInputChange} placeholder="Building name, Floor, Street..." className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                    <div className="col-span-2 md:col-span-1">
                      <label className={labelCls}>City</label>
                      <Input name="city" value={formData.city || ""} onChange={handleInputChange} placeholder="e.g. Bangalore" className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>State/Province</label>
                      <Input name="state" value={formData.state || ""} onChange={handleInputChange} placeholder="e.g. Karnataka" className={inputCls} />
                    </div>
                    <div>
                      <label className={labelCls}>Pincode</label>
                      <Input name="pincode" value={formData.pincode || ""} onChange={handleInputChange} placeholder="e.g. 560001" className={inputCls} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 flex items-start gap-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-100 shrink-0">
                    <MapPin className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    {data.address || data.city || data.state || data.pincode ? (
                      <div className="space-y-1.5 text-base text-gray-700">
                        {data.address && <p className="font-medium text-gray-900">{data.address}</p>}
                        {(data.city || data.state || data.pincode) && (
                          <p>
                            {[data.city, data.state, data.pincode].filter(Boolean).join(", ")}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-400 italic py-2">No address details provided.</p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Contact & Security */}
        <div className="space-y-8">
          
          {/* Contact Person */}
          <Card className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                  <User className="w-5 h-5" />
                </div>
                Contact Person
              </h3>
            </div>
            <CardContent className="p-6">
              {isEditing ? (
                <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <label className={labelCls}>Full Name</label>
                    <Input name="contact_person_name" value={formData.contact_person_name || ""} onChange={handleInputChange} placeholder="e.g. Jane Doe" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Designation</label>
                    <Input name="contact_person_designation" value={formData.contact_person_designation || ""} onChange={handleInputChange} placeholder="e.g. HR Manager" className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <Input name="contact_person_email" value={formData.contact_person_email || ""} onChange={handleInputChange} placeholder="jane@example.com" type="email" className={`${inputCls} pl-10`} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <Input name="contact_person_phone" value={formData.contact_person_phone || ""} onChange={handleInputChange} placeholder="+91 9876543210" className={`${inputCls} pl-10`} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {data.contact_person_name || data.contact_person_designation ? (
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">{data.contact_person_name || "Name not provided"}</h4>
                      {data.contact_person_designation && <p className="text-violet-600 font-medium text-sm mt-1">{data.contact_person_designation}</p>}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm italic">No primary contact designated.</p>
                  )}
                  
                  {(data.contact_person_email || data.contact_person_phone) && <Separator />}

                  <div className="space-y-4">
                    {data.contact_person_email && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                          <Mail className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5">Email</p>
                          <a href={`mailto:${data.contact_person_email}`} className="text-sm text-gray-900 font-medium hover:text-violet-600 truncate block">
                            {data.contact_person_email}
                          </a>
                        </div>
                      </div>
                    )}
                    {data.contact_person_phone && (
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
                          <Phone className="w-4 h-4 text-gray-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-0.5">Phone</p>
                          <a href={`tel:${data.contact_person_phone}`} className="text-sm text-gray-900 font-medium hover:text-violet-600">
                            {data.contact_person_phone}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security */}
          <Card className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <div className="p-2 bg-amber-100 rounded-xl text-amber-600">
                  <Lock className="w-5 h-5" />
                </div>
                Security
              </h3>
            </div>
            <CardContent className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-5">
                <div>
                  <label className={labelCls}>Current Password</label>
                  <Input
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords((prev) => ({ ...prev, oldPassword: e.target.value }))}
                    placeholder="Enter current password"
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>New Password</label>
                  <Input
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))}
                    placeholder="Enter new password"
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Confirm New Password</label>
                  <Input
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Confirm new password"
                    className={inputCls}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={changingPassword || !passwords.oldPassword || !passwords.newPassword || !passwords.confirmPassword}
                  className="w-full h-11 bg-gray-900 hover:bg-black text-white rounded-xl gap-2 transition-all duration-200 disabled:opacity-50"
                >
                  {changingPassword ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Updating…</>
                  ) : (
                    <><Lock className="w-4 h-4" /> Update Password</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* AI Voice Interview Integration */}
          <GeminiSettingsCard />
        </div>
      </div>
    </div>
  );
}

