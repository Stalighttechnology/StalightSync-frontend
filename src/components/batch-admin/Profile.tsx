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
import { apiFetch, fetchCurrentUserInterviewStats, getCurrentUser } from '@/lib/api'

interface ProfileData {
  summary?: string
  workExperience?: string
  projects?: string
  skills?: string
  education?: string
  certifications?: string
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
    certifications: ''
  })
  const [scoreData, setScoreData] = useState<ScoreData | null>(null)
  const [isScoring, setIsScoring] = useState(false)
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [changingPassword, setChangingPassword] = useState(false)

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
        if (data.profile) {
          const normalizedProfile = {
            summary: data.profile.summary || '',
            workExperience: data.profile.work_experience || data.profile.workExperience || '',
            projects: data.profile.projects || '',
            skills: data.profile.skills || '',
            education: data.profile.education || '',
            certifications: data.profile.certifications || ''
          }

          setFormData({ ...normalizedProfile })

          const currentUser = await getCurrentUser()
          setUserData({
            ...currentUser,
            ...data.profile,
            role: currentUser?.role || data.profile.role,
          })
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
      const currentUser = await getCurrentUser()
      if (currentUser && currentUser.role === 'batch_admin') {
        return
      }

      const interviewStatsResult = await fetchCurrentUserInterviewStats()
      setInterviewStats({
        total: interviewStatsResult.total,
        completed: interviewStatsResult.completed,
        inProgress: interviewStatsResult.inProgress
      })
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
      <div className="w-full flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6C3EF4]"></div>
      </div>
    )
  }

  const profileFields = ['summary', 'workExperience', 'projects', 'skills', 'education', 'certifications']
  const hasData = profileFields.some(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '')

  const filledFields = profileFields.filter(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '').length
  const totalFields = 6
  const progressPercentage = Math.round((filledFields / totalFields) * 100)

  // ---------------------------------------------------------------------------
  // ADMIN VIEW
  // ---------------------------------------------------------------------------
  if (userData?.role === 'admin' || userData?.role === 'batch_admin') {
    return (
      <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-[#F5F6FA] min-h-screen rounded-xl'>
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
                <Badge variant="outline" className="capitalize text-[#6C3EF4] border-[#6C3EF4] bg-white">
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
                  <Label className="text-[#1F2937]" htmlFor="oldPassword">Current Password</Label>
                  <Input
                    id="oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
                    required
                  />
                </div>
                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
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
      <div className='w-full max-w-6xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-[#F5F6FA] min-h-screen rounded-xl'>
        {/* Header Section */}
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#1F2937]">Profile Dashboard</h1>
              <p className="text-[#6B7280] text-base mt-2">Manage your professional identity and track your growth.</p>
            </div>
            <Button
              onClick={() => setIsEditing(true)}
              className='bg-[#6C3EF4] hover:bg-[#5A32D6] text-white font-medium rounded-lg px-6 py-2.5 transition-all shadow-sm flex items-center gap-2'
            >
              <Edit3 className="w-4 h-4" /> Edit Profile
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Profile Health</p>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-3xl font-bold text-[#1F2937]">{progressPercentage}%</span>
              </div>
              <div className="bg-[#F5F6FA] rounded-full h-2 w-full overflow-hidden">
                <div
                  className="bg-[#6C3EF4] h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Total</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewStats.total}</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4]">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Interviews Conducted</p>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Completed</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewStats.completed}</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Successfully Finished</p>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">In Progress</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewStats.inProgress}</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4]">
                  <Code className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Currently Active</p>
            </CardContent>
          </Card>
        </div>

        {/* Resume Score Section */}
        {scoreData ? (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-0 pt-6 px-8 flex flex-row items-center justify-between">
              <CardTitle className="text-xl text-[#1F2937]">Resume Strength Analysis</CardTitle>
              <Button variant="ghost" onClick={() => setScoreData(null)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F5F6FA] font-medium">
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
                    <div key={index} className="p-4 border border-[#E5E7EB] rounded-xl bg-[#FFFFFF] shadow-sm text-sm text-[#6B7280]">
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
                <p className="text-[#6B7280] text-sm mt-2 max-w-lg">
                  Evaluate your profile against industry standards. Get a detailed score, strength analysis, and personalized recommendations to improve your visibility.
                </p>
              </div>
              <Button
                onClick={calculateResumeScore}
                disabled={isScoring}
                className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white font-medium px-8 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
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
                <p className="text-[#6B7280] whitespace-pre-line leading-relaxed">{formData.summary}</p>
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
                    <span key={index} className="px-4 py-1.5 bg-[#F5F6FA] text-[#1F2937] rounded-full text-sm font-medium border border-[#E5E7EB]">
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
                  <ul className="space-y-3">
                    {formData.certifications.split('\n').filter(cert => cert.trim()).map((certification, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-[#6B7280]">
                        <CheckCircle2 className="w-4 h-4 text-[#6C3EF4] mt-0.5 flex-shrink-0" />
                        <span className="font-medium text-[#1F2937]">{certification.trim()}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // EDIT / ONBOARDING VIEW
  // ---------------------------------------------------------------------------
  return (
    <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-[#F5F6FA] min-h-screen rounded-xl'>
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
        <div>
          <h1 className="text-3xl font-bold text-[#1F2937]">
            {hasData ? 'Update Profile' : 'Setup Profile'}
          </h1>
          <p className="text-[#6B7280] text-base mt-2"></p>
        </div>
      </div>

      <Card className='bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl'>
        <CardHeader className="border-b border-[#F5F6FA] pb-4">
          <CardTitle className='text-lg text-[#1F2937] flex items-center gap-2'>
            <Lock className="w-5 h-5 text-[#6C3EF4]" />
            Smart Import
          </CardTitle>
        </CardHeader>
        <CardContent className='pt-6'>
          <Label htmlFor='rawProfile' className="text-sm font-semibold text-[#1F2937] mb-2 block">Paste Resume or LinkedIn Text</Label>
          <Textarea
            id='rawProfile'
            value={rawProfileText}
            onChange={(e) => setRawProfileText(e.target.value)}
            placeholder='Paste your raw resume text here. Our system will automatically categorize it into the right fields below...'
            rows={5}
            className='bg-[#F5F6FA] border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] resize-y rounded-xl mb-4'
          />
          <div className="flex justify-end">
            <Button
              onClick={handleAIParsing}
              disabled={isParsing || !rawProfileText.trim()}
              className='bg-[#6C3EF4] hover:bg-[#5A32D6] text-white font-medium px-6 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2'
            >
              <Sparkles className="w-4 h-4" />
              {isParsing ? 'Processing Details...' : 'Auto-Fill Fields'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className='space-y-6'>
        <div className="grid grid-cols-1 gap-6">
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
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
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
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
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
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
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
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
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
              />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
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
                  className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
                />
              </CardContent>
            </Card>

            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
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
                  className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937]"
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E5E7EB] rounded-2xl shadow-sm flex items-center justify-end gap-4 sticky bottom-6 z-10">
          {hasData && (
            <Button 
              type='button' 
              variant='outline' 
              onClick={() => setIsEditing(false)} 
              className="px-6 py-2.5 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:bg-[#F5F6FA] transition-all font-medium"
            >
              Cancel
            </Button>
          )}
          <Button 
            type='submit' 
            className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white font-medium px-8 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2"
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
