"use client";

import React, { useState, useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { apiFetch, getCurrentUser } from '@/lib/api'
// import { getDeviceDetails } from '@/lib/utils'
import {
  User, Mail, Shield, Lock, CalendarDays,
  Camera, Eye, EyeOff, KeyRound,
  ShieldCheck, Phone, Globe, GraduationCap,
  Clock, Activity, FileText, Check, Edit2, X, Laptop, Bot, TestTube,
  CheckCircle, ExternalLink, Key
} from 'lucide-react'

const Linkedin = ({ className, ...props }: { className?: string } & React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

function getDisplayName(user: any | null) {
  if (!user) return null
  if (user.name) return user.name
  if (user.full_name) return user.full_name
  const first = user.first_name || user.firstName || ''
  const last = user.last_name || user.lastName || ''
  const combined = `${first} ${last}`.trim()
  if (combined) return combined
  if (user.username) return user.username
  return user.email || null
}

function getInitials(name: string | null): string {
  if (!name) return 'A'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name[0].toUpperCase()
}

function getDeviceDetails(): string {
  if (typeof window === 'undefined' || !navigator || !navigator.userAgent) {
    return 'Unknown Device'
  }
  const ua = navigator.userAgent
  let os = 'Unknown OS'
  let browser = 'Unknown Browser'

  if (ua.indexOf('Win') !== -1) os = 'Windows'
  else if (ua.indexOf('Mac') !== -1) os = 'macOS'
  else if (ua.indexOf('Linux') !== -1) os = 'Linux'
  else if (ua.indexOf('Android') !== -1) os = 'Android'
  else if (ua.indexOf('like Mac') !== -1) os = 'iOS'

  if (ua.indexOf('Chrome') !== -1) browser = 'Chrome'
  else if (ua.indexOf('Safari') !== -1) browser = 'Safari'
  else if (ua.indexOf('Firefox') !== -1) browser = 'Firefox'
  else if (ua.indexOf('Edge') !== -1) browser = 'Edge'

  return `${os} (${browser})`
}



/* ── Info Row ───────────────────────────────────────────────────── */
const InfoRow = ({
  icon: Icon, label, value, accent = false, pill = false,
}: {
  icon: React.ElementType; label: string; value: React.ReactNode;
  accent?: boolean; pill?: boolean;
}) => (
  <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <div className="mt-0.5 w-8 h-8 rounded-lg bg-[#9333ea]/10 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-[#9333ea]" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-0.5">{label}</p>
      {pill ? (
        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${accent
          ? 'bg-[#9333ea]/10 text-[#9333ea]'
          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'}`}>
          {value}
        </span>
      ) : (
        <p className={`text-sm font-semibold truncate ${accent
          ? 'text-[#9333ea]'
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
  icon: React.ElementType; label: string; id: string; value: string;
  onChange: (v: string) => void; type?: string; isSelect?: boolean; isTextarea?: boolean;
  selectOptions?: string[]; readOnly?: boolean;
}) => (
  <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <div className="mt-1.5 w-8 h-8 rounded-lg bg-[#9333ea]/10 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-[#9333ea]" />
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
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#9333ea] focus:ring-1 focus:ring-[#9333ea] transition-all resize-none"
        />
      ) : isSelect ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#9333ea] focus:ring-1 focus:ring-[#9333ea] transition-all"
        >
          {selectOptions.map(opt => (
            <option key={opt} value={opt} className="dark:bg-slate-800">{opt}</option>
          ))}
        </select>
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:border-[#9333ea] focus:ring-[#9333ea]/20"
        />
      )}
    </div>
  </div>
)

/* ── Profile Field Switcher ─────────────────────────────────────── */
const ProfileField = ({
  icon: Icon, label, id, value, onChange, isEditing, type = 'text', isSelect = false, isTextarea = false, selectOptions = [], readOnly = false, pill = false, accent = false
}: {
  icon: React.ElementType; label: string; id: string; value: string;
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
    <div className="w-7 h-7 rounded-lg bg-[#9333ea]/10 flex items-center justify-center">
      <Icon className="w-3.5 h-3.5 text-[#9333ea]" />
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
          className="pr-10 border-slate-200 dark:border-slate-700 focus:border-[#9333ea] focus:ring-[#9333ea]/20"
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#9333ea] transition-colors"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )
}

/* ── Main Component ─────────────────────────────────────────────── */
const AdminProfileTab = () => {
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [changingPassword, setChangingPassword] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)

  // Gemini Settings State
  const [geminiKey, setGeminiKey] = useState('')
  const [isValidatingKey, setIsValidatingKey] = useState(false)
  const [keyLastValidatedAt, setKeyLastValidatedAt] = useState<string | null>(null)
  const [recordingRetentionDays, setRecordingRetentionDays] = useState('30')
  const [hasExistingKey, setHasExistingKey] = useState(false)

  const [isEditing, setIsEditing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [activeSubTab, setActiveSubTab] = useState<string>('Details')

  const [profileDetails, setProfileDetails] = useState({
    fullName: '',
    gender: 'Male',
    dateOfBirth: '1992-08-24',
    qualification: 'MBA in Human Resources & Marketing',
    officialEmail: '',
    mobileNumber: '+91 93809 37502',
    linkedinProfile: 'https://linkedin.com/in/placement-officer-stalight',
    portfolioWebsite: 'https://stalightsync.com',
    professionalBio: 'Dedicated Placement Officer with 5+ years of experience in establishing strong industry relations, organizing recruitment drives, and coaching students for career success.',
    role: 'Placement Officer',
    lastLogin: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
    accountStatus: 'Active',
    photoUrl: ''
  })

  const [deviceDetails, setDeviceDetails] = useState('Unknown Device')

  useEffect(() => {
    loadUserData()
    setDeviceDetails(getDeviceDetails())

    const fetchGeminiStatus = async () => {
      try {
        const res = await apiFetch('/profile/gemini-key/?context=organization');
        const data = await res.json();
        if (res.ok && data.has_key) {
          setHasExistingKey(true);
          setKeyLastValidatedAt(new Date(data.last_validated_at).toLocaleString());
        }
      } catch (err) {
        console.error('Failed to load gemini key status:', err);
      }
    };
    fetchGeminiStatus();
  }, [])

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
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || 'API Key successfully validated and saved!');
        setKeyLastValidatedAt(new Date().toLocaleString());
        setGeminiKey('');
        setHasExistingKey(true);
      } else {
        toast.error(data.message || 'Invalid API Key.');
      }
    } catch (err) {
      toast.error('Error validating API key.');
    } finally {
      setIsValidatingKey(false);
    }
  };

  const displayName = getDisplayName(userData)

  useEffect(() => {
    if (userData) {
      const stored = localStorage.getItem(`admin_profile_details_${userData.id}`)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          setProfileDetails(prev => ({
            ...prev,
            ...parsed,
            fullName: displayName || parsed.fullName || prev.fullName,
            officialEmail: userData.email || parsed.officialEmail || prev.officialEmail,
            photoUrl: userData.profile_picture_url || userData.image || parsed.photoUrl || prev.photoUrl,
            mobileNumber: userData.phone || parsed.mobileNumber || prev.mobileNumber,
            professionalBio: userData.summary || parsed.professionalBio || prev.professionalBio,
            role: userData.role === 'admin' ? 'Placement Officer' : (userData.role || 'Placement Officer')
          }))
        } catch (e) {
          console.error(e)
        }
      } else {
        setProfileDetails(prev => ({
          ...prev,
          fullName: displayName || prev.fullName,
          officialEmail: userData.email || prev.officialEmail,
          photoUrl: userData.profile_picture_url || userData.image || prev.photoUrl,
          mobileNumber: userData.phone || prev.mobileNumber,
          professionalBio: userData.summary || prev.professionalBio,
          role: userData.role === 'admin' ? 'Placement Officer' : (userData.role || 'Placement Officer')
        }))
      }
    }
  }, [userData, displayName])

  const loadUserData = async () => {
    try {
      const currentUser = await getCurrentUser()
      if (currentUser) {
        setUserData(currentUser)
        try {
          const res = await apiFetch('/auth/me/')
          if (res.ok) {
            const freshData = await res.json()
            setUserData(freshData)
            if (typeof window !== 'undefined') {
              localStorage.setItem('user_data', JSON.stringify(freshData))
              window.dispatchEvent(new Event('user_data_updated'))
            }
          }
        } catch (fetchError) {
          console.error('Failed to fetch fresh user data', fetchError)
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    if (typeof window !== 'undefined' && userData) {
      try {
        const response = await apiFetch('/profile/update/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: profileDetails.fullName,
            phone: profileDetails.mobileNumber,
            mobileNumber: profileDetails.mobileNumber,
            summary: profileDetails.professionalBio,
            professionalBio: profileDetails.professionalBio,
            gender: profileDetails.gender,
            dateOfBirth: profileDetails.dateOfBirth,
            qualification: profileDetails.qualification,
            linkedinProfile: profileDetails.linkedinProfile,
            portfolioWebsite: profileDetails.portfolioWebsite,
          })
        })

        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error || 'Failed to save profile details to database')
        }

        localStorage.setItem(`admin_profile_details_${userData.id}`, JSON.stringify(profileDetails))

        if (data.user) {
          localStorage.setItem('user_data', JSON.stringify(data.user))
          
          // Fallbacks for specific name fields if needed, but data.user has first_name
          const parsed = data.user
          parsed.name = `${parsed.first_name || ''} ${parsed.last_name || ''}`.trim() || parsed.username
          localStorage.setItem('user_data', JSON.stringify(parsed))
          
          window.dispatchEvent(new Event('user_data:updated'))
          window.dispatchEvent(new Event('user_data_updated'))
        }

        toast.success('Profile details updated successfully')
        setIsEditing(false)
        await loadUserData()
      } catch (error: any) {
        console.error('Error saving profile:', error)
        toast.error(error?.message || 'Error updating profile')
      }
    }
  }

  const handleCancelProfile = () => {
    if (userData) {
      const stored = localStorage.getItem(`admin_profile_details_${userData.id}`)
      if (stored) {
        try {
          setProfileDetails(JSON.parse(stored))
        } catch (e) {
          console.error(e)
        }
      } else {
        setProfileDetails(prev => ({
          ...prev,
          fullName: displayName || prev.fullName,
          officialEmail: userData.email || prev.officialEmail,
          photoUrl: userData.image || prev.photoUrl,
        }))
      }
    }
    setIsEditing(false)
  }

  const handlePhotoUpload = () => {
    fileInputRef.current?.click()
  }

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size must be less than 2MB')
        return
      }

      const formData = new FormData()
      formData.append('photo', file)

      try {
        const response = await apiFetch('/profile/upload-photo/', {
          method: 'POST',
          body: formData
        })

        if (response.ok) {
          const data = await response.json()
          const newPhotoUrl = data.profile_picture_url

          setProfileDetails(prev => ({
            ...prev,
            photoUrl: newPhotoUrl
          }))

          if (typeof window !== 'undefined') {
            const cachedUser = localStorage.getItem('user_data')
            if (cachedUser) {
              try {
                const parsed = JSON.parse(cachedUser)
                parsed.profile_picture_url = newPhotoUrl
                parsed.image = newPhotoUrl
                localStorage.setItem('user_data', JSON.stringify(parsed))
                window.dispatchEvent(new Event('user_data:updated'))
              } catch (err) {
                console.error(err)
              }
            }
          }
          toast.success('Profile photo uploaded successfully')
        } else {
          const data = await response.json().catch(() => ({}))
          toast.error(data.error || 'Failed to upload photo')
        }
      } catch (err) {
        console.error(err)
        toast.error('Error uploading photo')
      }
    }
  }

  const handleChange = (field: string, val: string) => {
    setProfileDetails(prev => ({
      ...prev,
      [field]: val
    }))
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    if (passwords.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    setChangingPassword(true)
    try {
      const response = await apiFetch('/auth/change-password/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPassword: passwords.oldPassword,
          newPassword: passwords.newPassword
        })
      })

      if (response.ok) {
        toast.success('Password changed successfully')
        setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' })
        setIsPasswordModalOpen(false)
      } else {
        const data = await response.json()
        toast.error(data.error || 'Failed to change password')
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error('Error changing password')
    } finally {
      setChangingPassword(false)
    }
  }

  // handleValidateGeminiKey logic moved to GeminiSettingsCard

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#9333ea] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-slate-400 animate-pulse">Loading profile…</p>
      </div>
    )
  }

  const initials = getInitials(profileDetails.fullName)

  const tabItems = [
    'Details',
    ...(['admin', 'batch_admin'].includes(userData?.role) ? ['Organization Settings'] : []),
    ...(userData?.role === 'admin' ? ['Other', 'Login Activity'] : [])
  ]

  return (
    <div className="w-full space-y-6 pb-10">

      {/* ── Page Header Section ── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-6 md:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-l-4 border-l-purple-600">
        <div className="absolute top-0 right-1/4 w-[300px] h-[300px] bg-purple-400/10 rounded-full blur-[80px] pointer-events-none z-0"></div>
        <div className="relative z-10 space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">Profile Information</h1>
          <p className="text-purple-100/90 text-sm font-medium">View and update your personal and organizational profile settings.</p>
        </div>

        {/* Actions */}
        <div className="relative z-10 flex items-center gap-2 shrink-0">
          {isEditing ? (
            <>
              <button
                onClick={handleCancelProfile}
                className="h-10 px-5 rounded-xl font-bold bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer text-xs sm:text-sm whitespace-nowrap flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="h-10 flex items-center justify-center gap-1.5 px-5 rounded-xl font-bold bg-white hover:bg-purple-50 text-[#7c3aed] shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer text-xs sm:text-sm whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                Save Changes
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="h-10 flex items-center justify-center gap-1.5 bg-white hover:bg-purple-50 text-[#7c3aed] dark:bg-purple-600 dark:hover:bg-purple-700 dark:text-white rounded-xl px-5 font-bold shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 border-none cursor-pointer text-xs sm:text-sm whitespace-nowrap"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </button>
              <button
                onClick={() => setIsPasswordModalOpen(true)}
                className="h-10 flex items-center justify-center gap-1.5 bg-white hover:bg-purple-50 text-[#7c3aed] dark:bg-purple-600 dark:hover:bg-purple-700 dark:text-white rounded-xl px-5 font-bold shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 border-none cursor-pointer text-xs sm:text-sm whitespace-nowrap"
              >
                <KeyRound className="w-4 h-4" />
                Password
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Main 2-Column Grid Layout ── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">

        {/* ── Left Column: Profile Illustration & Quick Info (col-span-3) ── */}
        <div className="xl:col-span-3 flex flex-col md:flex-row xl:flex-col gap-6 w-full md:items-stretch">
          <Card className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-md dark:shadow-none overflow-hidden bg-white dark:bg-slate-900 transition-all duration-300 hover:shadow-lg flex flex-col text-center w-full md:w-1/2 xl:w-full">
            {/* Top Accent Band */}
            <div className="h-28 bg-gradient-to-r from-violet-500 via-indigo-500 to-purple-600" />
            
            <div className="px-6 pb-6 relative flex-1 flex flex-col justify-center">
              {/* Photo Ring */}
              <div className="relative -mt-16 mb-4 inline-block group">
                <div className="w-32 h-32 rounded-full ring-4 ring-white dark:ring-slate-900 overflow-hidden bg-slate-50 dark:bg-slate-800 flex items-center justify-center shadow-xl relative transition-all duration-300 group-hover:ring-[#7c3aed] dark:group-hover:ring-[#a855f7]">
                  {profileDetails.photoUrl ? (
                    <img
                      src={profileDetails.photoUrl}
                      alt={profileDetails.fullName}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <span className="text-4xl font-black text-[#9333ea]">{initials}</span>
                  )}
                  <div 
                    className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-xs cursor-pointer z-10"
                    onClick={handlePhotoUpload}
                  >
                    <Camera className="w-6 h-6 text-white drop-shadow-md" />
                  </div>
                </div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoChange}
                accept="image/*"
                className="hidden"
              />

              <h2 className="text-lg font-black text-slate-900 dark:text-white truncate">
                {profileDetails.fullName || 'Administrator'}
              </h2>
              <p className="text-sm font-semibold text-[#9333ea] mt-1 truncate">
                {profileDetails.role}
              </p>
            </div>
          </Card>

          {/* Quick Info Box */}
          <div className="space-y-3 w-full md:w-1/2 xl:w-full flex flex-col">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
              Quick Info
            </p>
            <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-800 shadow-sm p-6 space-y-5 flex-1 flex flex-col justify-center">
              <div>
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 block mb-1.5">
                  Email
                </label>
                <div className="bg-[#9333ea]/5 text-[#9333ea] dark:text-purple-300 font-bold px-4 py-2.5 rounded-full text-center text-xs break-all border border-[#9333ea]/10">
                  {profileDetails.officialEmail}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500 block mb-1.5">
                  Mobile
                </label>
                <div className="bg-[#9333ea]/5 text-[#9333ea] dark:text-purple-300 font-bold px-4 py-2.5 rounded-full text-center text-xs border border-[#9333ea]/10">
                  {profileDetails.mobileNumber}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Column: Sub-Tabs & Details Panel (col-span-9) ── */}
        <div className="xl:col-span-9 flex flex-col space-y-6 w-full">

          {/* Sub Tab Switcher */}
          <div className="border-b border-slate-200 dark:border-slate-700 pb-1 scrollbar-none overflow-x-auto">
            <div className="flex items-center gap-1 py-1">
              {tabItems.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  className={`flex-shrink-0 px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-200 ${activeSubTab === tab
                      ? 'bg-[#9333ea] text-white rounded-xl shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:text-[#9333ea]'
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Active Tab Panel */}
          <div className="w-full">

            {/* Details Tab */}
            {activeSubTab === 'Details' && (
              <div className="space-y-6">
                {/* Personal Details */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                  <SectionHeading icon={User} title="Personal Details" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    <ProfileField
                      icon={User}
                      label="Full Name"
                      id="fullName"
                      value={profileDetails.fullName}
                      onChange={(v) => handleChange('fullName', v)}
                      isEditing={isEditing}
                    />
                    <ProfileField
                      icon={User}
                      label="Gender"
                      id="gender"
                      value={profileDetails.gender}
                      onChange={(v) => handleChange('gender', v)}
                      isEditing={isEditing}
                      isSelect
                      selectOptions={['Male', 'Female', 'Other']}
                    />
                    <ProfileField
                      icon={CalendarDays}
                      label="Date of Birth"
                      id="dateOfBirth"
                      value={profileDetails.dateOfBirth}
                      onChange={(v) => handleChange('dateOfBirth', v)}
                      isEditing={isEditing}
                      type="date"
                    />
                    <div className="sm:col-span-2">
                      <ProfileField
                        icon={GraduationCap}
                        label="Qualification"
                        id="qualification"
                        value={profileDetails.qualification}
                        onChange={(v) => handleChange('qualification', v)}
                        isEditing={isEditing}
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                  <SectionHeading icon={Phone} title="Contact Information" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                    <ProfileField
                      icon={Mail}
                      label="Official Email"
                      id="officialEmail"
                      value={profileDetails.officialEmail}
                      isEditing={isEditing}
                      readOnly={true}
                    />

                    <div className="sm:col-span-2">
                      <ProfileField
                        icon={Phone}
                        label="Mobile Number"
                        id="mobileNumber"
                        value={profileDetails.mobileNumber}
                        onChange={(v) => handleChange('mobileNumber', v)}
                        isEditing={isEditing}
                        type="tel"
                      />
                    </div>
                  </div>
                </div>

                {/* Organization Information */}
                {userData?.org && userData?.role === 'admin' && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                    <SectionHeading icon={ShieldCheck} title="Organization Information" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                      <InfoRow
                        icon={GraduationCap}
                        label="Organization Name"
                        value={userData.org.name}
                      />
                      <InfoRow
                        icon={Shield}
                        label="Plan Type"
                        value={userData.org.plan_type ? userData.org.plan_type.toUpperCase() : 'BASIC'}
                      />
                      <div className="sm:col-span-2">
                        <InfoRow
                          icon={KeyRound}
                          label="Organization Key"
                          value={userData.org.org_key || 'Not Available'}
                          accent
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Organization Settings Tab */}
            {activeSubTab === 'Organization Settings' && ['admin', 'batch_admin'].includes(userData?.role) && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 rounded-xl bg-[#9333ea]/10 text-[#9333ea] shrink-0">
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
                        className="flex items-center justify-center gap-2 px-5 h-10 rounded-xl text-xs font-bold text-white bg-[#9333ea] hover:bg-[#7e22ce] transition-all disabled:opacity-50"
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
                        <Key className="w-4 h-4 text-[#9333ea] mt-0.5" />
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
                        className="p-0 h-auto text-[#9333ea] hover:text-[#7e22ce] text-xs font-semibold flex items-center gap-1"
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

            {/* Other Tab */}
            {activeSubTab === 'Other' && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                <SectionHeading icon={Globe} title="Social & Professional Links" />
                <div className="space-y-1">
                  <ProfileField
                    icon={Linkedin}
                    label="LinkedIn Profile"
                    id="linkedinProfile"
                    value={profileDetails.linkedinProfile}
                    onChange={(v) => handleChange('linkedinProfile', v)}
                    isEditing={isEditing}
                    type="url"
                  />
                  <ProfileField
                    icon={Globe}
                    label="Portfolio/Website"
                    id="portfolioWebsite"
                    value={profileDetails.portfolioWebsite}
                    onChange={(v) => handleChange('portfolioWebsite', v)}
                    isEditing={isEditing}
                    type="url"
                  />
                  <ProfileField
                    icon={FileText}
                    label="Professional Bio"
                    id="professionalBio"
                    value={profileDetails.professionalBio}
                    onChange={(v) => handleChange('professionalBio', v)}
                    isEditing={isEditing}
                    isTextarea
                  />
                </div>
              </div>
            )}

            {/* Login Activity Tab */}
            {userData?.role === 'admin' && activeSubTab === 'Login Activity' && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                <SectionHeading icon={ShieldCheck} title="Permissions & System Details" />
                <div className="space-y-0">
                  <InfoRow
                    icon={Shield}
                    label="Role"
                    value={profileDetails.role}
                    accent
                  />
                  <InfoRow
                    icon={Clock}
                    label="Last Login"
                    value={profileDetails.lastLogin}
                  />
                  <InfoRow
                    icon={Laptop}
                    label="Logged in Device"
                    value={deviceDetails}
                  />
                  <InfoRow
                    icon={Activity}
                    label="Account Status"
                    value={profileDetails.accountStatus}
                    pill
                    accent
                  />
                </div>
              </div>
            )}

            {/* Other Tab */}
            {userData?.role === 'admin' && activeSubTab === 'Other' && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5">
                <SectionHeading icon={Globe} title="Organization Configuration" />
                <div className="space-y-4">
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      Additional settings will be added here.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Change Password Modal ── */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 dark:border-slate-700 animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-4">
              <SectionHeading icon={KeyRound} title="Change Password" />
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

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
                            ? strength >= 4 ? '#22c55e' : strength >= 3 ? '#9333ea' : '#f59e0b'
                            : '#e5e7eb'
                        }}
                      />
                    )
                  })}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white bg-[#9333ea] hover:bg-[#7e22ce] shadow-md transition-all disabled:opacity-60"
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminProfileTab
