// src/pages/company/Profile.tsx
// Company Profile page with full edit and view functionality

"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  MapPin,
  User,
  FileText,
  Edit2,
  Save,
  X,
  Loader2,
  Briefcase,
  ExternalLink,
  Download,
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
  mou_url?: string | null;
  industry?: string;
  company_size?: string;
  founded_year?: string | number;
  linkedin_url?: string;
  is_verified?: boolean;
}

export default function CompanyProfile() {
  const [data, setData] = useState<CompanyProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<CompanyProfileData>({
    company_name: "",
    website: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    contact_person_name: "",
    contact_person_email: "",
    contact_person_phone: "",
    contact_person_designation: "",
    logo_url: null,
    mou_url: null,
    industry: "",
    company_size: "",
    founded_year: "",
    linkedin_url: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await apiFetch("/company/profile/");
      if (!res.ok) throw new Error("Failed to fetch profile");
      const profileData = await res.json();
      setData(profileData);
      setFormData(profileData);
    } catch (error) {
      console.error("Error fetching company profile:", error);
      toast.error("Failed to load company profile");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (data) {
      setFormData(data);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    if (!formData.company_name.trim()) {
      toast.error("Company name is required");
      return;
    }

    try {
      setSaving(true);
      const res = await apiFetch("/company/profile/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to update profile");
      }

      const updatedData = await res.json();
      setData(updatedData);
      setFormData(updatedData);
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-semibold">Company profile not found</p>
          <p className="text-sm mt-1">Please contact support</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full space-y-6 px-4 py-6">
      {/* Profile Header */}
      <div className="flex justify-between items-start gap-6">
        <div className="flex items-start gap-6 flex-1">
          {/* Logo/Avatar */}
          <div className="flex-shrink-0">
            {data.logo_url ? (
              <img
                src={data.logo_url}
                alt={data.company_name}
                className="w-24 h-24 rounded-full object-cover border-4 border-blue-200 dark:border-blue-900"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center border-4 border-blue-200 dark:border-blue-900">
                <Building2 className="w-12 h-12 text-white" />
              </div>
            )}
          </div>

          {/* Company Name and Basic Info */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {data.company_name}
            </h1>
            <div className="flex flex-wrap gap-3 mt-3">
              {data.industry && (
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                  {data.industry}
                </span>
              )}
              {data.company_size && (
                <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full text-sm">
                  {data.company_size} employees
                </span>
              )}
              {data.founded_year && (
                <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm">
                  Founded {data.founded_year}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {!isEditing ? (
            <Button
              onClick={handleEdit}
              className="flex items-center gap-2"
              variant="outline"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </Button>
          ) : (
            <>
              <Button
                onClick={handleCancel}
                variant="outline"
                disabled={saving}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </div>

      <Separator />

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Company Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Company Name *
                </label>
                <Input
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleInputChange}
                  placeholder="Enter company name"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Website
                  </label>
                  <Input
                    name="website"
                    value={formData.website || ""}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                    type="url"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    LinkedIn URL
                  </label>
                  <Input
                    name="linkedin_url"
                    value={formData.linkedin_url || ""}
                    onChange={handleInputChange}
                    placeholder="https://linkedin.com/company/..."
                    type="url"
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Industry
                  </label>
                  <Input
                    name="industry"
                    value={formData.industry || ""}
                    onChange={handleInputChange}
                    placeholder="e.g., Technology"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Company Size
                  </label>
                  <Input
                    name="company_size"
                    value={formData.company_size || ""}
                    onChange={handleInputChange}
                    placeholder="e.g., 100-500"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Founded Year
                  </label>
                  <Input
                    name="founded_year"
                    value={formData.founded_year || ""}
                    onChange={handleInputChange}
                    placeholder="e.g., 2020"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <Textarea
                  name="description"
                  value={formData.description || ""}
                  onChange={handleInputChange}
                  placeholder="Brief description about your company"
                  className="mt-1 min-h-24"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase">Website</p>
                {data.website ? (
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all mt-1 flex items-center gap-1"
                  >
                    {data.website}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 mt-1">Not provided</p>
                )}
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase">LinkedIn</p>
                {data.linkedin_url ? (
                  <a
                    href={data.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all mt-1 flex items-center gap-1"
                  >
                    LinkedIn Profile
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400 mt-1">Not provided</p>
                )}
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase">Industry</p>
                <p className="text-gray-700 dark:text-gray-300 mt-1">
                  {data.industry || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase">Company Size</p>
                <p className="text-gray-700 dark:text-gray-300 mt-1">
                  {data.company_size || "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase">Founded Year</p>
                <p className="text-gray-700 dark:text-gray-300 mt-1">
                  {data.founded_year || "Not specified"}
                </p>
              </div>
              {data.description && (
                <div className="md:col-span-2">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">Description</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1 whitespace-pre-wrap">
                    {data.description}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Address Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Address
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Address
                </label>
                <Input
                  name="address"
                  value={formData.address || ""}
                  onChange={handleInputChange}
                  placeholder="Street address"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    City
                  </label>
                  <Input
                    name="city"
                    value={formData.city || ""}
                    onChange={handleInputChange}
                    placeholder="City"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    State
                  </label>
                  <Input
                    name="state"
                    value={formData.state || ""}
                    onChange={handleInputChange}
                    placeholder="State"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Pincode
                </label>
                <Input
                  name="pincode"
                  value={formData.pincode || ""}
                  onChange={handleInputChange}
                  placeholder="Postal code"
                  className="mt-1"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.address && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">Address</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1">{data.address}</p>
                </div>
              )}
              {data.city && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">City</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1">{data.city}</p>
                </div>
              )}
              {data.state && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">State</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1">{data.state}</p>
                </div>
              )}
              {data.pincode && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">Pincode</p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1">{data.pincode}</p>
                </div>
              )}
              {!data.address &&
                !data.city &&
                !data.state &&
                !data.pincode && (
                  <p className="text-gray-500 dark:text-gray-400 text-sm">No address provided</p>
                )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Person Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Contact Person
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Name
                </label>
                <Input
                  name="contact_person_name"
                  value={formData.contact_person_name || ""}
                  onChange={handleInputChange}
                  placeholder="Full name"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Designation
                </label>
                <Input
                  name="contact_person_designation"
                  value={formData.contact_person_designation || ""}
                  onChange={handleInputChange}
                  placeholder="Job title"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Email
                  </label>
                  <Input
                    name="contact_person_email"
                    value={formData.contact_person_email || ""}
                    onChange={handleInputChange}
                    placeholder="Email address"
                    type="email"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Phone
                  </label>
                  <Input
                    name="contact_person_phone"
                    value={formData.contact_person_phone || ""}
                    onChange={handleInputChange}
                    placeholder="Phone number"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.contact_person_name && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">Name</p>
                  <p className="text-gray-700 dark:text-gray-300 font-semibold mt-1">
                    {data.contact_person_name}
                  </p>
                </div>
              )}
              {data.contact_person_designation && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">
                    Designation
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 mt-1">
                    {data.contact_person_designation}
                  </p>
                </div>
              )}
              {data.contact_person_email && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">Email</p>
                  <a
                    href={`mailto:${data.contact_person_email}`}
                    className="text-blue-600 hover:underline mt-1 inline-block"
                  >
                    {data.contact_person_email}
                  </a>
                </div>
              )}
              {data.contact_person_phone && (
                <div>
                  <p className="text-xs text-muted-foreground font-semibold uppercase">Phone</p>
                  <a
                    href={`tel:${data.contact_person_phone}`}
                    className="text-blue-600 hover:underline mt-1 inline-block"
                  >
                    {data.contact_person_phone}
                  </a>
                </div>
              )}
              {!data.contact_person_name &&
                !data.contact_person_email &&
                !data.contact_person_phone && (
                  <p className="text-gray-500 dark:text-gray-400 text-sm">No contact info provided</p>
                )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Documents Section */}
      {(data.mou_url || isEditing) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <div className="text-sm text-muted-foreground">
                {data.mou_url ? (
                  <div className="flex items-center gap-2 p-3 border rounded-lg bg-gray-50 dark:bg-gray-900">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span>{data.mou_url.split("/").pop() || "MOU Document"}</span>
                  </div>
                ) : (
                  <p>No MOU uploaded</p>
                )}
              </div>
            ) : (
              data.mou_url && (
                <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-center gap-3">
                    <FileText className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {data.mou_url.split("/").pop() || "MOU Document"}
                      </p>
                      <p className="text-xs text-muted-foreground">Memorandum of Understanding</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => data.mou_url && window.open(data.mou_url, "_blank")}
                      className="flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      View
                    </Button>
                    <a
                      href={data.mou_url}
                      download
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 text-sm border rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      Download
                    </a>
                  </div>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
