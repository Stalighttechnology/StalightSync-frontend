"use client";

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadialBar, RadialBarChart } from "recharts"
import { ChartConfig, ChartContainer } from "@/components/ui/chart"
import { 
  User, Briefcase, Code, GraduationCap, Award, FileText, Lock, 
  Shield, CheckCircle2, ChevronRight, Edit3, Save, Sparkles, Activity 
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { apiFetch, getCurrentUser, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'

interface ProfileData {
  summary?: string
  workExperience?: string
  projects?: string
  skills?: string
  education?: string
  certifications?: string
  batch?: string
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

const chartConfig = {
  completion: {
    label: "Profile Completion"
  },
  remaining: {
    label: "Remaining"
  }
} satisfies ChartConfig

const CompleteProfileTab = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [rawProfileText, setRawProfileText] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [interviewStats, setInterviewStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0
  })
  const [formData, setFormData] = useState<ProfileData>({
    summary: '',
    workExperience: '',
    projects: '',
    skills: '',
    education: '',
    certifications: '',
    batch: ''
  })
  const [scoreData, setScoreData] = useState<ScoreData | null>(null)
  const [codingPerformancePct, setCodingPerformancePct] = useState<number | null>(null)
  const [interviewPerformancePct, setInterviewPerformancePct] = useState<number | null>(null)
  const [isScoring, setIsScoring] = useState(false)
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [changingPassword, setChangingPassword] = useState(false)
  const [batchDetails, setBatchDetails] = useState<any>(null)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match')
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

  const saveProfile = async (profileData: ProfileData) => {
    try {
      const response = await apiFetch('/profile/update/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      })
      if (response.ok) {
        loadProfile() 
        return true
      } else {
        toast.error('Failed to save profile')
        return false
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      toast.error('Error saving profile')
      return false
    }
  }

  const handleAIParsing = async () => {
    if (!rawProfileText.trim()) {
      toast.error('Please enter profile text to parse')
      return
    }

    setIsParsing(true)
    try {
      const response = await apiFetch('/profile/structure/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rawProfileText })
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(data.structuredProfile)
        await saveProfile(data.structuredProfile)
        toast.success('Profile structured and saved successfully!')
      } else {
        toast.error('Failed to structure profile')
      }
    } catch (error) {
      console.error('Error parsing profile:', error)
      toast.error('Error parsing profile')
    } finally {
      setIsParsing(false)
    }
  }

  useEffect(() => {
    loadProfile()
    loadUserData()
  }, [])

  const loadProfile = async () => {
    try {
      const response = await apiFetch('/profile/get/')
      if (response.ok) {
        const data = await response.json()
        console.debug('[profile] profile payload', data)
        if (data.profile) {
          const normalizedProfile = {
            summary: data.profile.summary || '',
            workExperience: data.profile.work_experience || data.profile.workExperience || '',
            projects: data.profile.projects || '',
            skills: data.profile.skills || '',
            education: data.profile.education || '',
            certifications: data.profile.certifications || '',
            batch: data.profile.batch || ''
          }

          setFormData({ ...normalizedProfile })

          const currentUser = await getCurrentUser()
          setUserData({
            ...currentUser,
            ...data.profile,
            role: currentUser?.role || data.profile.role,
          })

          if (currentUser?.batch?.id) {
            try {
              const batchRes = await apiFetch(`/batches/${currentUser.batch.id}/`)
              if (batchRes.ok) {
                const batchData = await batchRes.json()
                setBatchDetails(batchData)
              }
            } catch (e) {
              console.error('Error fetching batch details:', e)
            }
          }

          try {
            const perf = data.coding_performance
            if (perf && typeof perf.overall_pct === 'number') {
              setCodingPerformancePct(perf.overall_pct)
            } else {
              const subs = await fetchCurrentUserProblemSubmissions()
              const allSubs = Array.isArray(subs) ? subs : []

              const sqlSubs = allSubs.filter((s: any) => {
                const pt = String(s.problem_id || s.problemType || '').toLowerCase()
                const topic = String(s.topic || '').toLowerCase()
                return pt.includes('sql') || topic.includes('sql')
              })

              const codingSubs = allSubs.filter((s: any) => {
                const pt = String(s.problem_id || s.problemType || '').toLowerCase()
                const topic = String(s.topic || '').toLowerCase()
                return pt.includes('coding') || topic.includes('coding')
              })

              const isSuccess = (status?: string) => {
                if (!status) return false
                const st = String(status).toLowerCase()
                return st.includes('pass') || st.includes('accept') || st.includes('complete') || st.includes('correct') || st.includes('passed')
              }

              const sqlTotal = sqlSubs.length
              const sqlSuccess = sqlSubs.filter((s: any) => isSuccess(s.status)).length
              const sqlPct = sqlTotal > 0 ? Math.round((sqlSuccess / sqlTotal) * 100) : 0

              const codingTotal = codingSubs.length
              const codingSuccess = codingSubs.filter((s: any) => isSuccess(s.status)).length
              const codingPct = codingTotal > 0 ? Math.round((codingSuccess / codingTotal) * 100) : 0

              const overall = Math.round((sqlPct + codingPct) / 2)
              setCodingPerformancePct(overall)
            }
          } catch (e) {
            console.error('Error loading problem submissions for profile:', e)
            setCodingPerformancePct(null)
          }
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUserData = async () => {
    try {
      const res = await apiFetch('/dashboard/')
      if (!res.ok) {
        console.error('Dashboard fetch failed', res.status)
        return
      }
      const payload = await res.json()
      console.debug('[profile] dashboard payload', payload)

      const interviewStatsResult = payload?.user_stats?.interviews ?? { total: 0, completed: 0, in_progress: 0 }
      setInterviewStats({
        total: interviewStatsResult.total,
        completed: interviewStatsResult.completed,
        inProgress: interviewStatsResult.in_progress
      })

      try {
        const allSubs = Array.isArray(payload?.problem_submissions) ? payload.problem_submissions : []

        const sqlSubs = allSubs.filter((s: any) => {
          const pt = String(s.problem_id || s.problemType || '').toLowerCase()
          const topic = String(s.topic || '').toLowerCase()
          return pt.includes('sql') || topic.includes('sql')
        })

        const codingSubs = allSubs.filter((s: any) => {
          const pt = String(s.problem_id || s.problemType || '').toLowerCase()
          const topic = String(s.topic || '').toLowerCase()
          return pt.includes('coding') || topic.includes('coding')
        })

        const isSuccess = (status?: string) => {
          if (!status) return false
          const st = String(status).toLowerCase()
          return st.includes('pass') || st.includes('accept') || st.includes('complete') || st.includes('correct') || st.includes('accept') || st.includes('passed')
        }

        const sqlTotal = sqlSubs.length
        const sqlSuccess = sqlSubs.filter((s: any) => isSuccess(s.status)).length
        const sqlPct = sqlTotal > 0 ? Math.round((sqlSuccess / sqlTotal) * 100) : 0

        const codingTotal = codingSubs.length
        const codingSuccess = codingSubs.filter((s: any) => isSuccess(s.status)).length
        const codingPct = codingTotal > 0 ? Math.round((codingSuccess / codingTotal) * 100) : 0

        const overall = Math.round((sqlPct + codingPct) / 2)
        setCodingPerformancePct(overall)
      } catch (e) {
        console.error('Error computing practice percentages', e)
        setCodingPerformancePct(null)
      }

      try {
        const feedbacks = Array.isArray(payload?.feedback) ? payload.feedback : []

        const parsed = feedbacks.map((f: any) => {
          try {
            return JSON.parse(f.feedback)
          } catch {
            return null
          }
        }).filter(Boolean)

        const scores = parsed
          .filter((f: any) => f.status === "completed")
          .map((f: any) => f.score || 0)

        const interviewAvg =
          scores.length > 0
            ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length)
            : 0

        setInterviewPerformancePct(interviewAvg)
      } catch (e) {
        console.error('Error computing interview average', e)
        setInterviewPerformancePct(null)
      }

    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Submitting form data:", formData)
    const success = await saveProfile(formData)
    if (success) {
      toast.success('Profile updated successfully!')
      setIsEditing(false)
    }
  }

  const calculateResumeScore = async () => {
    if (!hasData) {
      toast.error('Please complete your profile first')
      return
    }

    setIsScoring(true)
    try {
      const response = await apiFetch('/profile/score/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ profileData: formData })
      })

      if (response.ok) {
        const data = await response.json()
        setScoreData(data.scoreResult)
        toast.success('Resume scored successfully!')
      } else {
        toast.error('Failed to score resume')
      }
    } catch (error) {
      console.error('Error scoring resume:', error)
      toast.error('Error scoring resume')
    } finally {
      setIsScoring(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center h-64 bg-[#F5F6FA] rounded-xl">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6C3EF4]"></div>
      </div>
    )
  }

  const profileFields = ['summary', 'workExperience', 'projects', 'skills', 'education', 'certifications', 'batch']
  const hasData = profileFields.some(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '')

  const filledFields = profileFields.filter(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '').length
  const totalFields = 7 
  const progressPercentage = Math.round((filledFields / totalFields) * 100)

  // ---------------------------------------------------------------------------
  // ADMIN VIEW
  // ---------------------------------------------------------------------------
  if (userData?.role === 'admin' || userData?.role === 'batch_admin') {
    return (
      <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-[#F5F6FA] rounded-full flex items-center justify-center border border-[#E5E7EB]">
              <Shield className="w-8 h-8 text-[#6C3EF4]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#1F2937]">
                {userData.name || userData.username}
              </h1>
              <div className="flex items-center gap-3 mt-2 text-[#6B7280] font-medium">
                <Badge variant="outline" className="capitalize text-[#6C3EF4] border-[#6C3EF4] bg-[#FFFFFF]">
                  {userData.role.replace('_', ' ')}
                </Badge>
                <span className="text-[#E5E7EB]">•</span>
                <span>{userData.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-4 border-b border-[#F5F6FA]">
              <CardTitle className="flex items-center gap-2 text-lg text-[#1F2937]">
                <User className="w-5 h-5 text-[#6C3EF4]" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div>
                <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Username</Label>
                <p className="font-medium text-[#1F2937] mt-1">{userData.username}</p>
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Email Address</Label>
                <p className="font-medium text-[#1F2937] mt-1">{userData.email}</p>
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Role</Label>
                <p className="font-medium text-[#1F2937] capitalize mt-1">
                  {userData.role.replace('_', ' ')}
                </p>
              </div>
              {(userData.batchName || userData.batch) && (
                <div>
                  <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Assigned Batch</Label>
                  <p className="font-medium text-[#1F2937] mt-1">
                    {userData.batchName || userData.batch}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-4 border-b border-[#F5F6FA]">
              <CardTitle className="flex items-center gap-2 text-lg text-[#1F2937]">
                <Lock className="w-5 h-5 text-[#6C3EF4]" />
                Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="admin-oldPassword">Current Password</Label>
                  <Input
                    id="admin-oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="admin-newPassword">New Password</Label>
                  <Input
                    id="admin-newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="admin-confirmPassword">Confirm New Password</Label>
                  <Input
                    id="admin-confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF]"
                    required
                  />
                </div>
                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm"
                    disabled={changingPassword}
                  >
                    <Lock className="w-4 h-4" />
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // READ VIEW
  // ---------------------------------------------------------------------------
  if (!isEditing && hasData) {
    return (
      <div className='w-full max-w-6xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
        {/* Header Section */}
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#1F2937]">Profile Dashboard</h1>
              <p className="text-[#6B7280] text-base mt-2">Manage your professional identity and track your growth.</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setIsEditing(true)}
                className='bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium rounded-lg px-6 py-2.5 transition-all shadow-sm flex items-center gap-2'
              >
                <Edit3 className="w-4 h-4" /> Edit Profile
              </Button>
            </div>
          </div>
        </div>

        {/* Batch Information Card */}
        {batchDetails && (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 bg-[#F5F6FA] rounded-xl shrink-0 border border-[#E5E7EB]">
                    <GraduationCap className="w-6 h-6 text-[#6C3EF4]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-[#1F2937] mb-1">
                      {batchDetails.name}
                    </h3>
                    {batchDetails.description && (
                      <p className="text-[#6B7280] text-sm mb-4 leading-relaxed">
                        {batchDetails.description}
                      </p>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {batchDetails.start_date && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Start Date</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {new Date(batchDetails.start_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {batchDetails.end_date && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">End Date</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {new Date(batchDetails.end_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {batchDetails.instructor && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Instructor</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {batchDetails.instructor}
                          </p>
                        </div>
                      )}
                      {batchDetails.batch_size && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Batch Size</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {batchDetails.batch_size} students
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Profile Health</p>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-3xl font-bold text-[#1F2937]">{progressPercentage}%</span>
              </div>
              <div className="bg-[#F5F6FA] rounded-full h-2 w-full overflow-hidden border border-[#E5E7EB]">
                <div
                  className="bg-[#6C3EF4] h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Interviews</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewStats.total}</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4] border border-[#E5E7EB]">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Total Conducted</p>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Interview Perf</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewPerformancePct ?? 0}%</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4] border border-[#E5E7EB]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Average Score</p>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Coding Perf</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{codingPerformancePct ?? 0}%</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4] border border-[#E5E7EB]">
                  <Code className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Average Success</p>
            </CardContent>
          </Card>
        </div>

        {/* Resume Score Section */}
        {scoreData ? (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-0 pt-6 px-8 flex flex-row items-center justify-between">
              <CardTitle className="text-xl text-[#1F2937]">Resume Strength Analysis</CardTitle>
              <Button variant="ghost" onClick={() => setScoreData(null)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F5F6FA] font-medium border border-transparent hover:border-[#E5E7EB] rounded-lg">
                Close Detailed View
              </Button>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8 border-b border-[#F5F6FA] pb-8">
                <div className="text-center md:text-left flex-shrink-0">
                  <p className="text-5xl font-extrabold text-[#6C3EF4]">{scoreData.score}</p>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mt-1">out of {scoreData.maxScore}</p>
                </div>
                <div className="flex-1 w-full">
                  <div className="w-full bg-[#F5F6FA] rounded-full h-3 mb-3 border border-[#E5E7EB]">
                    <div
                      className="bg-[#6C3EF4] h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${(scoreData.score / scoreData.maxScore) * 100}%` }}
                    />
                  </div>
                  <p className="text-[#1F2937] text-sm leading-relaxed">{scoreData.analysis}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-[#F5F6FA] p-6 rounded-xl border border-[#E5E7EB]">
                  <h4 className="font-bold text-[#1F2937] flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-[#6C3EF4]" />
                    Key Strengths
                  </h4>
                  <ul className="space-y-2">
                    {scoreData.strengths.map((strength, index) => (
                      <li key={index} className="text-[#6B7280] text-sm flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-[#6C3EF4] flex-shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#FFFFFF] p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
                  <h4 className="font-bold text-[#1F2937] flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-[#1F2937]" />
                    Areas to Improve
                  </h4>
                  <ul className="space-y-2">
                    {scoreData.weaknesses.map((weakness, index) => (
                      <li key={index} className="text-[#6B7280] text-sm flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-[#1F2937] flex-shrink-0" />
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-[#1F2937] mb-4">Actionable Recommendations</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {scoreData.recommendations.map((recommendation, index) => (
                    <div key={index} className="p-4 border border-[#E5E7EB] rounded-xl bg-[#FFFFFF] shadow-sm text-sm text-[#6B7280] leading-relaxed">
                      {recommendation}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="flex flex-col md:flex-row items-center justify-between p-8 gap-6">
              <div>
                <h3 className="text-xl font-bold text-[#1F2937]">AI Resume Analysis</h3>
                <p className="text-[#6B7280] text-sm mt-2 max-w-lg leading-relaxed">
                  Evaluate your profile against industry standards. Get a detailed score, strength analysis, and personalized recommendations to improve your visibility.
                </p>
              </div>
              <Button
                onClick={calculateResumeScore}
                disabled={isScoring}
                className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium px-8 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
              >
                <Activity className="w-4 h-4" />
                {isScoring ? 'Analyzing Profile...' : 'Run Analysis'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Structured Profile Display */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-[#1F2937] px-2 pt-4">Professional Details</h2>

          {formData.summary && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <User className="w-5 h-5 text-[#6C3EF4]" />
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-[#6B7280] whitespace-pre-line leading-relaxed text-sm md:text-base">{formData.summary}</p>
              </CardContent>
            </Card>
          )}

          {formData.workExperience && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#6C3EF4]" />
                  Experience
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {formData.workExperience.split('\n\n').filter(exp => exp.trim()).map((experience, index) => (
                  <div key={index} className="pb-6 border-b border-[#F5F6FA] last:border-0 last:pb-0">
                    <div className="whitespace-pre-line text-[#1F2937] leading-relaxed">
                      {experience.trim().split('\n').map((line, i) => (
                        i === 0 ? <strong key={i} className="block text-lg mb-1">{line}</strong> : 
                        i === 1 ? <span key={i} className="block text-sm text-[#6C3EF4] font-medium mb-3">{line}</span> :
                        <span key={i} className="block text-[#6B7280] text-sm mb-1">{line}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {formData.projects && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <Code className="w-5 h-5 text-[#6C3EF4]" />
                  Projects
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 grid gap-6 grid-cols-1 lg:grid-cols-2">
                {formData.projects.split('\n\n').filter(project => project.trim()).map((project, index) => {
                  const lines = project.trim().split('\n');
                  const title = lines[0] || 'Untitled';
                  const description = lines.slice(1).join('\n').trim();

                  return (
                    <div key={index} className="p-5 border border-[#E5E7EB] rounded-xl bg-[#F5F6FA] hover:shadow-sm transition-shadow">
                      <h4 className="text-base font-bold text-[#1F2937] mb-2">{title}</h4>
                      {description && (
                        <p className="text-[#6B7280] whitespace-pre-line text-sm leading-relaxed">{description}</p>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {formData.skills && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#6C3EF4]" />
                  Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-wrap gap-2.5">
                  {formData.skills.split(',').filter(skill => skill.trim()).map((skill, index) => (
                    <span key={index} className="px-4 py-1.5 bg-[#F5F6FA] text-[#1F2937] rounded-full text-sm font-medium border border-[#E5E7EB] shadow-sm hover:border-[#6C3EF4] transition-colors cursor-default">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formData.education && (
              <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
                <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                  <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#6C3EF4]" />
                    Education
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  {formData.education.split('\n\n').filter(edu => edu.trim()).map((education, index) => (
                    <div key={index} className="whitespace-pre-line text-[#6B7280] text-sm leading-relaxed">
                      {education.trim().split('\n').map((line, i) => (
                        i === 0 ? <strong key={i} className="block text-[#1F2937] text-base mb-1">{line}</strong> : <span key={i} className="block">{line}</span>
                      ))}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {formData.certifications && (
              <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
                <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                  <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#6C3EF4]" />
                    Certifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-4">
                    {formData.certifications.split('\n').filter(cert => cert.trim()).map((certification, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-[#6B7280] bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                        <CheckCircle2 className="w-4 h-4 text-[#6C3EF4] mt-0.5 flex-shrink-0" />
                        <span className="font-medium text-[#1F2937]">{certification.trim()}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {formData.batch && !batchDetails && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#6C3EF4]" />
                  Batch
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-[#6B7280] whitespace-pre-line leading-relaxed text-sm bg-[#F5F6FA] p-4 rounded-xl border border-[#E5E7EB]">
                  {userData?.batch_name || formData.batch}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Change Password - Read View */}
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#6C3EF4]" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="view-oldPassword">Current Password</Label>
                    <Input
                      id="view-oldPassword"
                      type="password"
                      value={passwords.oldPassword}
                      onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                      placeholder="••••••••"
                      className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF] shadow-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="view-newPassword">New Password</Label>
                    <Input
                      id="view-newPassword"
                      type="password"
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                      placeholder="••••••••"
                      className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF] shadow-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="view-confirmPassword">Confirm New Password</Label>
                    <Input
                      id="view-confirmPassword"
                      type="password"
                      value={passwords.confirmPassword}
                      onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF] shadow-sm"
                      required
                    />
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium rounded-lg transition-all flex items-center gap-2 px-6 shadow-sm w-full md:w-auto"
                    disabled={changingPassword}
                  >
                    <Lock className="w-4 h-4" />
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // EDIT / ONBOARDING VIEW
  // ---------------------------------------------------------------------------
  return (
    <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-[#1F2937]">
              {hasData ? 'Update Profile' : 'Setup Profile'}
            </h1>
            <p className="text-[#6B7280] text-base mt-2">Fill in your professional details to unlock personalized insights.</p>
          </div>
          <div className="hidden md:flex items-center justify-center">
            <img src={`/images/${encodeURIComponent('studentcap.png')}`} alt="student cap" className="w-24 h-24 md:w-24 md:h-24 object-contain" />
          </div>
        </div>
      </div>

      <Card className='bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl'>
        <CardHeader className="border-b border-[#F5F6FA] pb-4">
          <CardTitle className='text-lg text-[#1F2937] flex items-center gap-2'>
            <FileText className="w-5 h-5 text-[#6C3EF4]" />
            Smart Import
          </CardTitle>
        </CardHeader>
        <CardContent className='pt-6'>
          <Label htmlFor='rawProfile' className="text-sm font-semibold text-[#1F2937] mb-2 block uppercase tracking-wider">Paste Resume or LinkedIn Text</Label>
          <Textarea
            id='rawProfile'
            value={rawProfileText}
            onChange={(e) => setRawProfileText(e.target.value)}
            placeholder='Paste your raw resume text here. Our system will automatically categorize it into the right fields below...'
            rows={5}
            className='bg-[#F5F6FA] border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] resize-y rounded-xl mb-4 shadow-sm'
          />
          <div className="flex justify-end">
            <Button
              onClick={handleAIParsing}
              disabled={isParsing || !rawProfileText.trim()}
              className='bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium px-6 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2'
            >
              <Sparkles className="w-4 h-4" />
              {isParsing ? 'Processing Details...' : 'Auto-Fill Fields'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className='space-y-6'>
        <div className="grid grid-cols-1 gap-6">
          
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#6C3EF4]" /> Batch Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='batch'
                value={formData.batch || ''}
                onChange={handleChange}
                placeholder="Example: AI & Data Science Bootcamp 2024"
                rows={3}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <User className="w-4 h-4 text-[#6C3EF4]" /> Professional Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='summary'
                value={formData.summary || ''}
                onChange={handleChange}
                placeholder='A brief overview of your career, goals, and key highlights.'
                rows={4}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#6C3EF4]" /> Work Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='workExperience'
                value={formData.workExperience || ''}
                onChange={handleChange}
                placeholder="Job Title at Company\nJan 2020 - Present\n• Responsibility one\n• Responsibility two\n\n(Separate roles with a blank line)"
                rows={6}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Code className="w-4 h-4 text-[#6C3EF4]" /> Projects
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='projects'
                value={formData.projects || ''}
                onChange={handleChange}
                placeholder="Project Name\n• Key feature or accomplishment\n• Tech stack used\n\n(Separate projects with a blank line)"
                rows={6}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#6C3EF4]" /> Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='skills'
                value={formData.skills || ''}
                onChange={handleChange}
                placeholder='React, TypeScript, Node.js, Python, AWS (Separate with commas)'
                rows={3}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#6C3EF4]" /> Education
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <Textarea
                  name='education'
                  value={formData.education || ''}
                  onChange={handleChange}
                  placeholder="Degree Name\nUniversity Name, Year\n• Relevant detail"
                  rows={5}
                  className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
                />
              </CardContent>
            </Card>

            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#6C3EF4]" /> Certifications
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <Textarea
                  name='certifications'
                  value={formData.certifications || ''}
                  onChange={handleChange}
                  placeholder="AWS Solutions Architect (2023)\nScrum Master (2022)\n\n(One per line)"
                  rows={5}
                  className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
                />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#6C3EF4]" /> Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="edit-oldPassword">Current Password</Label>
                  <Input
                    id="edit-oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    placeholder="••••••••"
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm bg-[#FFFFFF]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="edit-newPassword">New Password</Label>
                  <Input
                    id="edit-newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    placeholder="••••••••"
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm bg-[#FFFFFF]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="edit-confirmPassword">Confirm New Password</Label>
                  <Input
                    id="edit-confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm bg-[#FFFFFF]"
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button
                  type="button"
                  onClick={handlePasswordChange}
                  className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium rounded-lg transition-all flex items-center gap-2 px-6 shadow-sm w-full md:w-auto"
                  disabled={changingPassword || !passwords.oldPassword || !passwords.newPassword}
                >
                  <Lock className="w-4 h-4" />
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E5E7EB] rounded-2xl shadow-md flex items-center justify-end gap-4 sticky bottom-6 z-10">
          {hasData && (
            <Button 
              type='button' 
              variant='outline' 
              onClick={() => setIsEditing(false)} 
              className="px-6 py-2.5 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:text-[#1F2937] hover:bg-[#F5F6FA] transition-all font-medium"
            >
              Cancel
            </Button>
          )}
          <Button 
            type='submit' 
            className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium px-8 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CompleteProfileTab
