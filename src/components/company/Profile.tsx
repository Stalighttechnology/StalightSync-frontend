// src/pages/company/Profile.tsx
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import {
  Building2, MapPin, User, Edit2, Save, X,
  Loader2, ExternalLink, Lock,
} from "lucide-react";
import { toast } from "sonner";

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
      <div className="flex justify-center items-center h-screen bg-[#F5F6FA]">
        <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#F5F6FA]">
        <div className="text-center text-gray-400">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-gray-500">Company profile not found</p>
          <p className="text-sm mt-1">Please contact support</p>
        </div>
      </div>
    );
  }

  const inputCls = "h-10 rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all text-sm";
  const labelCls = "text-xs font-semibold text-gray-500 uppercase tracking-wider";

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6 px-6 py-6">

      {/* Profile Header Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Gradient banner */}
        <div className="h-24 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6]" />

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-12 mb-4">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {(isEditing ? formData.logo_url : data.logo_url) ? (
                <img
                  src={(isEditing ? formData.logo_url : data.logo_url) as string}
                  alt={data.company_name}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-600 flex items-center justify-center border-4 border-white shadow-lg">
                  <Building2 className="w-9 h-9 text-white" />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mb-0">
              {!isEditing ? (
                <Button
                  onClick={handleEdit}
                  variant="outline"
                  className="h-9 px-4 rounded-xl border-gray-200 text-gray-700 text-sm gap-2 hover:bg-gray-50 hover:border-violet-300 hover:text-violet-700 transition-all duration-200"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    disabled={saving}
                    className="h-9 px-4 rounded-xl border-gray-200 text-gray-600 text-sm gap-2 hover:bg-gray-50 transition-all duration-200"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.03] hover:shadow-md text-white text-sm gap-2 transition-all duration-200"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    {saving ? "Saving…" : "Save Changes"}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Company name & pills */}
          <h1 className="text-2xl font-bold text-gray-900">{data.company_name}</h1>
          <div className="flex flex-wrap gap-2 mt-2">
            {data.industry && (
              <span className="bg-violet-50 text-violet-700 border border-violet-200 text-xs px-3 py-1 rounded-full font-medium">
                {data.industry}
              </span>
            )}
            {data.company_size && (
              <span className="bg-purple-50 text-purple-700 border border-purple-200 text-xs px-3 py-1 rounded-full font-medium">
                {data.company_size}
              </span>
            )}
            {data.is_verified && (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs px-3 py-1 rounded-full font-medium">
                ✓ Verified
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Company Information */}
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <div className="p-1.5 bg-violet-100 rounded-lg">
              <Building2 className="w-3.5 h-3.5 text-violet-600" />
            </div>
            Company Information
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className={`${labelCls} block mb-1.5`}>Company Name *</label>
                <Input name="company_name" value={formData.company_name} onChange={handleInputChange} placeholder="Enter company name" className={inputCls} />
              </div>
              <div>
                <label className={`${labelCls} block mb-1.5`}>Logo URL</label>
                <Input name="logo_url" value={formData.logo_url || ""} onChange={handleInputChange} placeholder="https://example.com/logo.png" type="url" className={inputCls} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`${labelCls} block mb-1.5`}>Website</label>
                  <Input name="website" value={formData.website || ""} onChange={handleInputChange} placeholder="https://example.com" type="url" className={inputCls} />
                </div>
                <div>
                  <label className={`${labelCls} block mb-1.5`}>Industry</label>
                  <Input name="industry" value={formData.industry || ""} onChange={handleInputChange} placeholder="e.g., Technology" className={inputCls} />
                </div>
                <div>
                  <label className={`${labelCls} block mb-1.5`}>Company Size</label>
                  <Input name="company_size" value={formData.company_size || ""} onChange={handleInputChange} placeholder="e.g., 100–500" className={inputCls} />
                </div>
                <div>
                  <label className={`${labelCls} block mb-1.5`}>Sector</label>
                  <Input name="sector" value={formData.sector || ""} onChange={handleInputChange} placeholder="e.g., IT/Software" className={inputCls} />
                </div>
              </div>
              <div>
                <label className={`${labelCls} block mb-1.5`}>Description</label>
                <Textarea name="description" value={formData.description || ""} onChange={handleInputChange} placeholder="Brief description about your company" className="resize-none rounded-xl border-gray-200 focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all text-sm min-h-24" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <p className={labelCls}>Website</p>
                {data.website ? (
                  <a href={data.website} target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline break-all mt-1.5 flex items-center gap-1 text-sm">
                    {data.website} <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-gray-400 mt-1.5 text-sm">Not provided</p>
                )}
              </div>
              <div>
                <p className={labelCls}>Industry</p>
                <p className="text-gray-700 mt-1.5 text-sm">{data.industry || "Not specified"}</p>
              </div>
              <div>
                <p className={labelCls}>Company Size</p>
                <p className="text-gray-700 mt-1.5 text-sm">{data.company_size || "Not specified"}</p>
              </div>
              <div>
                <p className={labelCls}>Sector</p>
                <p className="text-gray-700 mt-1.5 text-sm">{data.sector || "Not specified"}</p>
              </div>
              {data.description && (
                <div className="md:col-span-2">
                  <p className={labelCls}>Description</p>
                  <p className="text-gray-700 mt-1.5 text-sm whitespace-pre-wrap leading-relaxed">{data.description}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Address */}
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <div className="p-1.5 bg-violet-100 rounded-lg">
              <MapPin className="w-3.5 h-3.5 text-violet-600" />
            </div>
            Address
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className={`${labelCls} block mb-1.5`}>Street Address</label>
                <Input name="address" value={formData.address || ""} onChange={handleInputChange} placeholder="Street address" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`${labelCls} block mb-1.5`}>City</label>
                  <Input name="city" value={formData.city || ""} onChange={handleInputChange} placeholder="City" className={inputCls} />
                </div>
                <div>
                  <label className={`${labelCls} block mb-1.5`}>State</label>
                  <Input name="state" value={formData.state || ""} onChange={handleInputChange} placeholder="State" className={inputCls} />
                </div>
              </div>
              <div>
                <label className={`${labelCls} block mb-1.5`}>Pincode</label>
                <Input name="pincode" value={formData.pincode || ""} onChange={handleInputChange} placeholder="Postal code" className={inputCls} />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.address && (
                <div className="md:col-span-2">
                  <p className={labelCls}>Address</p>
                  <p className="text-gray-700 mt-1.5 text-sm">{data.address}</p>
                </div>
              )}
              {data.city && (
                <div>
                  <p className={labelCls}>City</p>
                  <p className="text-gray-700 mt-1.5 text-sm">{data.city}</p>
                </div>
              )}
              {data.state && (
                <div>
                  <p className={labelCls}>State</p>
                  <p className="text-gray-700 mt-1.5 text-sm">{data.state}</p>
                </div>
              )}
              {data.pincode && (
                <div>
                  <p className={labelCls}>Pincode</p>
                  <p className="text-gray-700 mt-1.5 text-sm">{data.pincode}</p>
                </div>
              )}
              {!data.address && !data.city && !data.state && !data.pincode && (
                <p className="text-gray-400 text-sm">No address provided</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Person */}
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <div className="p-1.5 bg-violet-100 rounded-lg">
              <User className="w-3.5 h-3.5 text-violet-600" />
            </div>
            Contact Person
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className={`${labelCls} block mb-1.5`}>Full Name</label>
                <Input name="contact_person_name" value={formData.contact_person_name || ""} onChange={handleInputChange} placeholder="Full name" className={inputCls} />
              </div>
              <div>
                <label className={`${labelCls} block mb-1.5`}>Designation</label>
                <Input name="contact_person_designation" value={formData.contact_person_designation || ""} onChange={handleInputChange} placeholder="Job title" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`${labelCls} block mb-1.5`}>Email</label>
                  <Input name="contact_person_email" value={formData.contact_person_email || ""} onChange={handleInputChange} placeholder="Email address" type="email" className={inputCls} />
                </div>
                <div>
                  <label className={`${labelCls} block mb-1.5`}>Phone</label>
                  <Input name="contact_person_phone" value={formData.contact_person_phone || ""} onChange={handleInputChange} placeholder="Phone number" className={inputCls} />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.contact_person_name && (
                <div>
                  <p className={labelCls}>Name</p>
                  <p className="text-gray-800 font-semibold mt-1.5 text-sm">{data.contact_person_name}</p>
                </div>
              )}
              {data.contact_person_designation && (
                <div>
                  <p className={labelCls}>Designation</p>
                  <p className="text-gray-700 mt-1.5 text-sm">{data.contact_person_designation}</p>
                </div>
              )}
              {data.contact_person_email && (
                <div>
                  <p className={labelCls}>Email</p>
                  <a href={`mailto:${data.contact_person_email}`} className="text-violet-600 hover:underline mt-1.5 inline-block text-sm">
                    {data.contact_person_email}
                  </a>
                </div>
              )}
              {data.contact_person_phone && (
                <div>
                  <p className={labelCls}>Phone</p>
                  <a href={`tel:${data.contact_person_phone}`} className="text-violet-600 hover:underline mt-1.5 inline-block text-sm">
                    {data.contact_person_phone}
                  </a>
                </div>
              )}
              {!data.contact_person_name && !data.contact_person_email && !data.contact_person_phone && (
                <p className="text-gray-400 text-sm">No contact info provided</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <CardHeader className="pb-3 border-b border-gray-100 px-5">
          <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <div className="p-1.5 bg-violet-100 rounded-lg">
              <Lock className="w-3.5 h-3.5 text-violet-600" />
            </div>
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className={`${labelCls} block mb-1.5`}>Current Password</label>
              <Input
                type="password"
                value={passwords.oldPassword}
                onChange={(e) => setPasswords((prev) => ({ ...prev, oldPassword: e.target.value }))}
                placeholder="••••••••"
                className={inputCls}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`${labelCls} block mb-1.5`}>New Password</label>
                <Input
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))}
                  placeholder="••••••••"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className={`${labelCls} block mb-1.5`}>Confirm New Password</label>
                <Input
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="••••••••"
                  className={inputCls}
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={changingPassword}
              className="w-full h-10 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:scale-[1.02] hover:shadow-md text-white rounded-xl gap-2 transition-all duration-200"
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
    </div>
  );
}
