"use client";

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadialBar, RadialBarChart } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { SignOutButton } from '@/common/auth/SignOutButton'
import { User, Briefcase, Code, GraduationCap, Award, FileText, Lock, Mail, Shield } from 'lucide-react'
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

// Add interface for score data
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
  // Add state for score data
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
        loadProfile() // Reload to show updated data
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
        // Automatically save the parsed profile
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
  loadUserData()   // 🔥 ADD THIS LINE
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

          setFormData({
            ...normalizedProfile
          })

          const currentUser = await getCurrentUser()
          setUserData({
            ...currentUser,
            ...data.profile,
            role: currentUser?.role || data.profile.role,
          })

          // Fetch batch details if student has a batch assigned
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

          // Use coding_performance from profile API when available
          try {
            const perf = data.coding_performance
            if (perf && typeof perf.overall_pct === 'number') {
              setCodingPerformancePct(perf.overall_pct)
            } else {
              // Fallback: try fetching submissions (legacy)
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

      // Compute coding/sql practice percentages from combined problem_submissions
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

      // Compute interview performance from combined interviews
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

  if (loading) {
    return <div>Loading profile...</div>
  }

  // If Admin or Batch Admin, show simplified profile
  if (userData?.role === 'admin' || userData?.role === 'batch_admin') {
    return (
      <div className='w-full max-w-4xl mx-auto flex flex-col gap-8 pb-10 xl:pb-0'>
        {/* Header Section */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {userData.name || userData.username}
                </h1>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Badge variant="secondary" className="capitalize">
                    {userData.role.replace('_', ' ')}
                  </Badge>
                  <span>•</span>
                  <span>{userData.email}</span>
                </div>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Basic Information */}
          <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label className="text-gray-500">Username</Label>
                <p className="font-medium text-gray-900 dark:text-white">{userData.username}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-500">Email Address</Label>
                <p className="font-medium text-gray-900 dark:text-white">{userData.email}</p>
              </div>
              <div className="space-y-1">
                <Label className="text-gray-500">Role</Label>
                <p className="font-medium text-gray-900 dark:text-white capitalize">
                  {userData.role.replace('_', ' ')}
                </p>
              </div>
              {(userData.batchName || userData.batch) && (
                <div className="space-y-1">
                  <Label className="text-gray-500">Assigned Batch</Label>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {userData.batchName || userData.batch}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Password Change */}
          <Card className="shadow-sm border border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-orange-600" />
                Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="oldPassword">Current Password</Label>
                  <Input
                    id="oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2"
                    disabled={changingPassword}
                  >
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

  const profileFields = ['summary', 'workExperience', 'projects', 'skills', 'education', 'certifications', 'batch']
  const hasData = profileFields.some(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '')

  // Calculate profile completion percentage
  const filledFields = profileFields.filter(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '').length
  const totalFields = 6
  const progressPercentage = Math.round((filledFields / totalFields) * 100)

  // Add function to calculate resume score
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

  if (!isEditing && hasData) {
    // View mode - Professional structured design
    return (
      <div className='w-full flex flex-col gap-8 pb-10 xl:pb-0'>
        {/* Header Section */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Profile Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-lg mt-2">AI-powered analysis and insights for your career growth</p>
            </div>
            <div className="flex items-center gap-3">
              
              <Button
                onClick={() => setIsEditing(true)}
                className='bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white'
              >
                Edit Profile
              </Button>
            </div>
          </div>
        </div>

        {/* Batch Information Card */}
        {batchDetails && (
          <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200 dark:border-indigo-800 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg shrink-0">
                    <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {batchDetails.name}
                    </h3>
                    {batchDetails.description && (
                      <p className="text-gray-700 dark:text-gray-300 text-sm mb-3">
                        {batchDetails.description}
                      </p>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {batchDetails.start_date && (
                        <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400">Start Date</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {new Date(batchDetails.start_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {batchDetails.end_date && (
                        <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400">End Date</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {new Date(batchDetails.end_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {batchDetails.instructor && (
                        <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400">Instructor</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {batchDetails.instructor}
                          </p>
                        </div>
                      )}
                      {batchDetails.batch_size && (
                        <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                          <p className="text-xs text-gray-600 dark:text-gray-400">Batch Size</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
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

        {/* Stats Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Profile Completion */}
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{progressPercentage}%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Profile Completion</p>
                <div className="mt-4 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Interviews */}
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{interviewStats.total}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Interviews</p>
              </div>
            </CardContent>
          </Card>

          {/* Interview Performance */}
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">{interviewPerformancePct ?? 0}%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Interview Performance</p>
              </div>
            </CardContent>
          </Card>

          {/* Coding Performance (SQL + Coding average) */}
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">{codingPerformancePct ?? 0}%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Coding Performance</p>
                <div className="mt-4 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-emerald-500 dark:bg-emerald-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${codingPerformancePct ?? 0}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Resume Score Section */}
        <div className="grid grid-cols-1 gap-8">
          {/* Resume Score Card */}
          {scoreData ? (
            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-gray-900 dark:text-white">Resume Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-6">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-gray-900 dark:text-white">{scoreData.score}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">out of {scoreData.maxScore}</p>
                  </div>
                  <div className="flex-1 ml-6">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2">
                      <div
                        className="bg-blue-600 dark:bg-blue-500 h-4 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${(scoreData.score / scoreData.maxScore) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 text-center">Professional Score</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{scoreData.strengths.length}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Strengths</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{scoreData.weaknesses.length}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Improvements</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{scoreData.recommendations.length}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Recommendations</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-gray-900 dark:text-white">Resume Analysis</CardTitle>
              </CardHeader>
              <CardContent className="text-center py-8">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Get AI-Powered Resume Score</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">Receive detailed analysis and personalized recommendations to improve your resume</p>
                </div>
                <Button
                  onClick={calculateResumeScore}
                  disabled={isScoring}
                  className='bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white'
                >
                  {isScoring ? 'Analyzing...' : 'Analyze Resume'}
                </Button>
              </CardContent>
            </Card>
          )}

        </div>

        {/* Score Details Modal */}
        {scoreData && (
          <Card className='shadow-sm'>
            <CardHeader>
              <div className='flex justify-between items-center'>
                <CardTitle className='text-xl'>Resume Analysis</CardTitle>
                <Button
                  variant='outline'
                  onClick={() => setScoreData(null)}
                >
                  Close Analysis
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className='mb-6'>
                <h3 className='text-lg font-semibold mb-2'>Overall Score: {scoreData.score}/{scoreData.maxScore}</h3>
                <p className='text-gray-700 dark:text-gray-300'>{scoreData.analysis}</p>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <h4 className='font-semibold mb-2 text-green-700 dark:text-green-400'>Strengths</h4>
                  <ul className='list-disc pl-5 space-y-1'>
                    {scoreData.strengths.map((strength, index) => (
                      <li key={index} className='text-gray-700 dark:text-gray-300'>{strength}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className='font-semibold mb-2 text-yellow-700 dark:text-yellow-400'>Areas for Improvement</h4>
                  <ul className='list-disc pl-5 space-y-1'>
                    {scoreData.weaknesses.map((weakness, index) => (
                      <li key={index} className='text-gray-700 dark:text-gray-300'>{weakness}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className='mt-6'>
                <h4 className='font-semibold mb-2 text-blue-700 dark:text-blue-400'>Recommendations</h4>
                <ul className='list-disc pl-5 space-y-1'>
                  {scoreData.recommendations.map((recommendation, index) => (
                    <li key={index} className='text-gray-700 dark:text-gray-300'>{recommendation}</li>
                  ))}
                </ul>
              </div>

              <div className='mt-6'>
                <h4 className='font-semibold mb-3'>Section Scores</h4>
                <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
                  {Object.entries(scoreData.sections).map(([section, data]) => (
                    <Card key={section} className='p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600'>
                      <div className='flex justify-between items-center'>
                        <span className='font-medium capitalize text-gray-900 dark:text-white'>{section}</span>
                        <span className='text-sm text-gray-600 dark:text-gray-400'>{data.score}/{data.maxScore}</span>
                      </div>
                      <p className='text-xs text-gray-600 dark:text-gray-400 mt-1'>{data.feedback}</p>
                    </Card>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Structured Profile Display */}
        <div className='space-y-8'>
          <Card className='shadow-lg bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-0'>
            <CardHeader className='text-center pb-2'>
              <CardTitle className='text-3xl text-gray-800 dark:text-white flex items-center justify-center gap-3'>
                <User className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                Your Professional Profile
              </CardTitle>
              <p className='text-gray-600 dark:text-gray-400 mt-2'>A comprehensive view of your career journey and expertise</p>
            </CardHeader>
          </Card>

          {/* Professional Summary Section */}
          {formData.summary && (
            <Card className='shadow-md border-l-4 border-blue-500 bg-linear-to-r from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-blue-800 dark:text-blue-400 flex items-center gap-2'>
                  <User className="w-5 h-5" />
                  Professional Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm border border-blue-100 dark:border-blue-800'>
                  <p className='text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed text-base'>{formData.summary}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Work Experience Section */}
          {formData.workExperience && (
            <Card className='shadow-md border-l-4 border-green-500 bg-linear-to-r from-green-50 to-white dark:from-green-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-green-800 dark:text-green-400 flex items-center gap-2'>
                  <Briefcase className="w-5 h-5" />
                  Work Experience
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {formData.workExperience.split('\n\n').filter(exp => exp.trim()).map((experience, index) => (
                    <div key={index} className='bg-white dark:bg-gray-700 rounded-lg p-5 shadow-sm border border-green-100 dark:border-green-800 hover:shadow-md transition-shadow duration-200'>
                      <div className='flex items-start gap-3'>
                        <div className='shrink-0 w-3 h-3 rounded-full bg-green-500 dark:bg-green-400 mt-2'></div>
                        <div className='flex-1'>
                          <div className='whitespace-pre-line text-gray-700 dark:text-gray-300 leading-relaxed'>{experience.trim()}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Projects Section */}
          {formData.projects && (
            <Card className='shadow-md border-l-4 border-purple-500 bg-linear-to-r from-purple-50 to-white dark:from-purple-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-purple-800 dark:text-purple-400 flex items-center gap-2'>
                  <Code className="w-5 h-5" />
                  Projects
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid gap-4'>
                  {formData.projects.split('\n\n').filter(project => project.trim()).map((project, index) => {
                    const lines = project.trim().split('\n');
                    const title = lines[0] || 'Untitled Project';
                    const description = lines.slice(1).join('\n').trim();

                    return (
                      <div key={index} className='bg-white dark:bg-gray-700 rounded-lg p-6 shadow-sm border border-purple-100 dark:border-purple-800 hover:shadow-lg transition-all duration-300'>
                        <div className='flex items-start gap-3 mb-3'>
                          <div className='shrink-0 w-4 h-4 rounded-full bg-purple-500 dark:bg-purple-400 mt-1'></div>
                          <h4 className='text-lg font-bold text-gray-800 dark:text-white leading-tight'>{title}</h4>
                        </div>
                        {description && (
                          <div className='ml-7'>
                            <p className='text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed text-sm'>{description}</p>
                          </div>
                        )}
                        <div className='ml-7 mt-3 flex flex-wrap gap-2'>
                          <span className='inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-700'>
                            <Code className="w-3 h-3 mr-1" />
                            Project
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Skills Section */}
          {formData.skills && (
            <Card className='shadow-md border-l-4 border-yellow-500 bg-linear-to-r from-yellow-50 to-white dark:from-yellow-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-yellow-800 dark:text-yellow-400 flex items-center gap-2'>
                  <Award className="w-5 h-5" />
                  Technical Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='bg-white dark:bg-gray-700 rounded-lg p-6 shadow-sm border border-yellow-100 dark:border-yellow-800'>
                  <div className='flex flex-wrap gap-3'>
                    {formData.skills.split(',').filter(skill => skill.trim()).map((skill, index) => (
                      <span key={index} className='inline-flex items-center px-4 py-2 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 rounded-full text-sm font-medium border border-yellow-200 dark:border-yellow-700 hover:bg-yellow-200 dark:hover:bg-yellow-800/50 transition-colors duration-200'>
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Education Section */}
          {formData.education && (
            <Card className='shadow-md border-l-4 border-red-500 bg-linear-to-r from-red-50 to-white dark:from-red-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-red-800 dark:text-red-400 flex items-center gap-2'>
                  <GraduationCap className="w-5 h-5" />
                  Education
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  {formData.education.split('\n\n').filter(edu => edu.trim()).map((education, index) => (
                    <div key={index} className='bg-white dark:bg-gray-700 rounded-lg p-5 shadow-sm border border-red-100 dark:border-red-800 hover:shadow-md transition-shadow duration-200'>
                      <div className='flex items-start gap-3'>
                        <div className='shrink-0 w-3 h-3 rounded-full bg-red-500 dark:bg-red-400 mt-2'></div>
                        <div className='flex-1'>
                          <div className='whitespace-pre-line text-gray-700 dark:text-gray-300 leading-relaxed'>{education.trim()}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Certifications Section */}
          {formData.certifications && (
            <Card className='shadow-md border-l-4 border-indigo-500 bg-linear-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-indigo-800 dark:text-indigo-400 flex items-center gap-2'>
                  <Award className="w-5 h-5" />
                  Certifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='bg-white dark:bg-gray-700 rounded-lg p-6 shadow-sm border border-indigo-100 dark:border-indigo-800'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                    {formData.certifications.split('\n').filter(cert => cert.trim()).map((certification, index) => (
                      <div key={index} className='flex items-center p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-800/30 transition-colors duration-200'>
                        <div className='mr-3 text-indigo-600 dark:text-indigo-400'>
                          <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5' viewBox='0 0 20 20' fill='currentColor'>
                            <path fillRule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z' clipRule='evenodd' />
                          </svg>
                        </div>
                        <span className='text-gray-700 dark:text-gray-300 font-medium'>{certification.trim()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Batch Information Section */}
          {formData.batch && (
            <Card className='shadow-md border-l-4 border-indigo-600 bg-linear-to-r from-indigo-50 to-white dark:from-indigo-900/20 dark:to-gray-800'>
              <CardHeader className='pb-3'>
                <CardTitle className='text-xl text-indigo-800 dark:text-indigo-400 flex items-center gap-2'>
                  <GraduationCap className="w-5 h-5" />
                  Batch Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm border border-indigo-100 dark:border-indigo-800'>
                  <p className='text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed text-base'>
  {userData?.batch_name || formData.batch}
</p>
                </div>
              </CardContent>
            </Card>
          )}
          {/* Change Password */}
        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-orange-600" />
              Change Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="view-oldPassword">Current Password</Label>
                  <Input
                    id="view-oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="view-newPassword">New Password</Label>
                  <Input
                    id="view-newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="view-confirmPassword">Confirm New Password</Label>
                  <Input
                    id="view-confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                disabled={changingPassword}
              >
                {changingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
        </div>
      </div>
    )
  }

  // Edit mode or no data
  return (
    <div className='w-full max-w-7xl mx-auto flex flex-col gap-8 pb-10 xl:pb-0'>
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {hasData ? 'Edit Your Profile' : 'Complete Your Profile'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg mt-2">Add your details to personalize your interview experience.</p>
          </div>
          <SignOutButton />
        </div>
      </div>

      {/* Stats hidden while editing - they appear only in view mode */}

      {/* AI Parsing Section */}
      <Card className='border-2 border-blue-200 bg-linear-to-br from-blue-50 to-white shadow-sm'>
        <CardHeader>
          <CardTitle className='text-xl text-blue-900 flex items-center gap-2'>
            <FileText className="w-5 h-5" />
            AI-Powered Profile Parsing
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div>
            <Label htmlFor='rawProfile' className="text-gray-700 dark:text-gray-300 font-medium">Paste your complete profile or resume text here</Label>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">The AI will automatically extract and structure your information</p>
            <Textarea
              id='rawProfile'
              value={rawProfileText}
              onChange={(e) => setRawProfileText(e.target.value)}
              placeholder='Paste your resume text, LinkedIn profile, or any professional information here...'
              rows={8}
              className='mt-2 border-gray-300 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400'
            />
          </div>
          <Button
            onClick={handleAIParsing}
            disabled={isParsing || !rawProfileText.trim()}
            className='bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white'
          >
            {isParsing ? 'Parsing...' : 'Parse with AI ✨'}
          </Button>
        </CardContent>
      </Card>

      {/* Batch Information */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            Batch Information
          </CardTitle>
          <p className="text-sm text-gray-600">Add details about your assigned batch or training program</p>
        </CardHeader>
        <CardContent>
          <Textarea
            id='batch'
            name='batch'
            value={formData.batch || ''}
            onChange={handleChange}
            placeholder={`Example:
Batch Name: AI & Data Science Bootcamp 2024
Duration: Jan 2024 - Jun 2024
Instructor: Dr. Sarah Johnson
Batch Size: 30 students
Description: Comprehensive training in AI, ML, and Data Science with hands-on projects`}
            rows={6}
            className="border-gray-300 focus:border-indigo-500"
          />
        </CardContent>
      </Card>

      {/* Manual Entry Form */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Manual Profile Entry</h2>
          <p className="text-gray-600">Fill in your details manually or use AI parsing above</p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-6'>
          {/* Professional Summary */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-blue-600" />
                Professional Summary
              </CardTitle>
              <p className="text-sm text-gray-600">Write a compelling summary highlighting your key strengths and career goals</p>
            </CardHeader>
            <CardContent>
              <Textarea
                id='summary'
                name='summary'
                value={formData.summary || ''}
                onChange={handleChange}
                placeholder='Example: Results-driven Full-Stack Developer with 3+ years of experience building scalable web applications. Expertise in React, Node.js, and cloud technologies. Passionate about creating user-centric solutions that drive business growth.'
                rows={4}
                className="border-gray-300 focus:border-blue-500"
              />
            </CardContent>
          </Card>

          {/* Work Experience */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="w-5 h-5 text-green-600" />
                Work Experience
              </CardTitle>
              <p className="text-sm text-gray-600">List your work experience with company names, positions, dates, and key responsibilities. Separate each experience with a blank line.</p>
            </CardHeader>
            <CardContent>
              <Textarea
                id='workExperience'
                name='workExperience'
                value={formData.workExperience || ''}
                onChange={handleChange}
                placeholder={`Example:
Senior Full-Stack Developer at TechCorp
Jan 2023 - Present
• Led development of microservices architecture serving 100K+ users
• Implemented CI/CD pipelines reducing deployment time by 60%
• Mentored junior developers and conducted code reviews

Full-Stack Developer at StartupXYZ
Jun 2020 - Dec 2022
• Built responsive web applications using React and Node.js
• Integrated third-party APIs and payment systems
• Collaborated with design team to improve UX/UI`}
                rows={8}
                className="border-gray-300 focus:border-green-500"
              />
            </CardContent>
          </Card>

          {/* Projects */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Code className="w-5 h-5 text-purple-600" />
                Projects
              </CardTitle>
              <p className="text-sm text-gray-600">Describe your key projects with titles, technologies used, and your contributions. Separate each project with a blank line.</p>
            </CardHeader>
            <CardContent>
              <Textarea
                id='projects'
                name='projects'
                value={formData.projects || ''}
                onChange={handleChange}
                placeholder={`Example:
E-Commerce Platform
• Built a full-stack e-commerce solution using React, Node.js, and PostgreSQL
• Implemented real-time inventory management and payment processing
• Deployed on AWS with 99.9% uptime and handled 10K+ daily transactions

AI Chat Application
• Developed an AI-powered chatbot using Python, TensorFlow, and WebSockets
• Integrated natural language processing for conversational interfaces
• Reduced customer support tickets by 40% through automated responses`}
                rows={8}
                className="border-gray-300 focus:border-purple-500"
              />
            </CardContent>
          </Card>

          {/* Skills */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="w-5 h-5 text-yellow-600" />
                Skills
              </CardTitle>
              <p className="text-sm text-gray-600">List your technical skills, programming languages, frameworks, and tools. Separate with commas.</p>
            </CardHeader>
            <CardContent>
              <Textarea
                id='skills'
                name='skills'
                value={formData.skills || ''}
                onChange={handleChange}
                placeholder='Example: JavaScript, React, Node.js, Python, Django, PostgreSQL, AWS, Docker, Git, Agile, Scrum'
                rows={4}
                className="border-gray-300 focus:border-yellow-500"
              />
            </CardContent>
          </Card>

          {/* Education */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <GraduationCap className="w-5 h-5 text-red-600" />
                Education
              </CardTitle>
              <p className="text-sm text-gray-600">List your educational background with degrees, institutions, and graduation dates. Separate each entry with a blank line.</p>
            </CardHeader>
            <CardContent>
              <Textarea
                id='education'
                name='education'
                value={formData.education || ''}
                onChange={handleChange}
                placeholder={`Example:
Master of Computer Science
Stanford University, 2020
• GPA: 3.8/4.0
• Relevant Coursework: Data Structures, Algorithms, Machine Learning

Bachelor of Engineering in Computer Science
MIT, 2018
• GPA: 3.7/4.0
• Capstone Project: AI-Powered Healthcare System`}
                rows={6}
                className="border-gray-300 focus:border-red-500"
              />
            </CardContent>
          </Card>

          {/* Certifications */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Award className="w-5 h-5 text-indigo-600" />
                Certifications
              </CardTitle>
              <p className="text-sm text-gray-600">List your professional certifications with issuing organizations and dates obtained. One certification per line.</p>
            </CardHeader>
            <CardContent>
              <Textarea
                id='certifications'
                name='certifications'
                value={formData.certifications || ''}
                onChange={handleChange}
                placeholder={`Example:
AWS Certified Solutions Architect - Amazon Web Services (2023)
Google Cloud Professional Developer - Google Cloud (2022)
Certified Scrum Master - Scrum Alliance (2021)
React Developer Certification - Meta (2020)`}
                rows={6}
                className="border-gray-300 focus:border-indigo-500"
              />
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Lock className="w-5 h-5 text-orange-600" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-oldPassword">Current Password</Label>
                    <Input
                      id="edit-oldPassword"
                      type="password"
                      value={passwords.oldPassword}
                      onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-newPassword">New Password</Label>
                    <Input
                      id="edit-newPassword"
                      type="password"
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-confirmPassword">Confirm New Password</Label>
                    <Input
                      id="edit-confirmPassword"
                      type="password"
                      value={passwords.confirmPassword}
                      onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                  disabled={changingPassword}
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className='flex gap-4 justify-center pt-6'>
            <Button type='submit' className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2">
              Save Profile
            </Button>
            {hasData && (
              <Button type='button' variant='outline' onClick={() => setIsEditing(false)} className="px-8 py-2">
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default CompleteProfileTab
