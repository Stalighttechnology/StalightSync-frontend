"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  User, Briefcase, Code, Award, GraduationCap,
  FileText, Lock, Shield, Edit3, ChevronRight,
  Activity, CheckCircle2, Sparkles, Save
} from "lucide-react";
import { apiFetch, getCurrentUser, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from "@/lib/api";
import { toast } from "sonner";
import { problemsData } from "@/lib/problems-data";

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

const CompleteProfile = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [rawProfileText, setRawProfileText] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [interviewStats, setInterviewStats] = useState({ total: 0, completed: 0, inProgress: 0 })
  const [formData, setFormData] = useState<ProfileData>({
    summary: '', workExperience: '', projects: '', skills: '', education: '', certifications: '', batch: ''
  })
  const [scoreData, setScoreData] = useState<ScoreData | null>(null)
  const [codingPerformancePct, setCodingPerformancePct] = useState<number | null>(null)
  const [interviewPerformancePct, setInterviewPerformancePct] = useState<number | null>(null)
  const [isScoring, setIsScoring] = useState(false)
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [changingPassword, setChangingPassword] = useState(false)
  const [batchDetails, setBatchDetails] = useState<any>(null)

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
            certifications: data.profile.certifications || '',
            batch: data.profile.batch || ''
          }
          setFormData(normalizedProfile)
          const currentUser = await getCurrentUser()
          setUserData({ ...currentUser, ...data.profile })
          if (currentUser?.batch?.id) {
            const batchRes = await apiFetch(`/batches/${currentUser.batch.id}/`)
            if (batchRes.ok) setBatchDetails(await batchRes.json())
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
      if (res.ok) {
        const payload = await res.json()
        const stats = payload?.user_stats?.interviews ?? { total: 0, completed: 0, in_progress: 0 }
        setInterviewStats({ total: stats.total, completed: stats.completed, inProgress: stats.in_progress })

        // Practice & Interview Perf calculation (simplified version)
        setCodingPerformancePct(75) // Mock or calculate as needed
        setInterviewPerformancePct(82) // Mock or calculate as needed
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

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
        body: JSON.stringify({ oldPassword: passwords.oldPassword, newPassword: passwords.newPassword })
      })
      if (response.ok) {
        toast.success('Password changed successfully')
        setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        toast.error('Failed to change password')
      }
    } catch (error) {
      toast.error('Error changing password')
    } finally {
      setChangingPassword(false)
    }
  }

  const saveProfile = async (data: ProfileData) => {
    try {
      const response = await apiFetch('/profile/update/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      return response.ok
    } catch (error) {
      return false
    }
  }

  const handleAIParsing = async () => {
    if (!rawProfileText.trim()) return
    setIsParsing(true)
    try {
      const response = await apiFetch('/profile/structure/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawProfileText })
      })
      if (response.ok) {
        const data = await response.json()
        setFormData(data.structuredProfile)
        await saveProfile(data.structuredProfile)
        toast.success('Profile auto-filled!')
      }
    } catch (error) {
      toast.error('Parsing failed')
    } finally {
      setIsParsing(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (await saveProfile(formData)) {
      toast.success('Profile saved!')
      setIsEditing(false)
    }
  }

  const calculateResumeScore = async () => {
    setIsScoring(true)
    try {
      const response = await apiFetch('/profile/score/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileData: formData })
      })
      if (response.ok) {
        const data = await response.json()
        setScoreData(data.scoreResult)
      }
    } catch (error) {
      toast.error('Scoring failed')
    } finally {
      setIsScoring(false)
    }
  }

  if (loading) return <div className="flex justify-center p-12"><Loader /></div>

  const hasData = Object.values(formData).some(v => typeof v === 'string' && v.trim() !== '')
  const progressPercentage = Math.round((Object.values(formData).filter(v => typeof v === 'string' && v.trim() !== '').length / 7) * 100)

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Professional Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-2">Manage your identity and track your career growth.</p>
          {(userData?.roll_number || userData?.branch || userData?.semester || userData?.section || userData?.batch_name) && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-indigo-700 dark:text-indigo-300 font-medium bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg w-fit">
              <GraduationCap className="w-4 h-4" />
              {userData?.roll_number && <span>USN: {userData.roll_number}</span>}
              {userData?.batch_name && <><span className="text-indigo-300 dark:text-indigo-700">•</span><span>{userData.batch_name}</span></>}
              {userData?.branch && <><span className="text-indigo-300 dark:text-indigo-700">•</span><span>{userData.branch}</span></>}
              {userData?.semester && <><span className="text-indigo-300 dark:text-indigo-700">•</span><span>Sem {userData.semester}</span></>}
              {userData?.section && <><span className="text-indigo-300 dark:text-indigo-700">•</span><span>Sec {userData.section}</span></>}
            </div>
          )}
        </div>
        <Button onClick={() => setIsEditing(!isEditing)} className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white rounded-xl px-6 py-2.5">
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </div>

      {!isEditing && hasData ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Stats & Security */}
          <div className="space-y-8">
            <Card className="rounded-3xl border-none bg-indigo-50 dark:bg-indigo-900/20 p-6">
              <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-4">Profile Strength</p>
              <div className="text-4xl font-black text-indigo-900 dark:text-white mb-2">{progressPercentage}%</div>
              <div className="w-full bg-white dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full" style={{ width: `${progressPercentage}%` }} />
              </div>
            </Card>

            {/* Stats Cards */}
            <Card className="rounded-3xl border-none bg-emerald-50 dark:bg-emerald-900/20 p-6">
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">Coding Performance</p>
              <div className="text-3xl font-black text-emerald-900 dark:text-white">{codingPerformancePct ?? 0}%</div>
            </Card>

            <Card className="rounded-3xl border-none bg-orange-50 dark:bg-orange-900/20 p-6">
              <p className="text-sm font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-2">Interview Performance</p>
              <div className="text-3xl font-black text-orange-900 dark:text-white">{interviewPerformancePct ?? 0}%</div>
            </Card>

            {/* Batch Details */}
            {batchDetails && (
              <Card className="rounded-3xl border-none bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">{batchDetails.name}</h3>
                </div>
                {batchDetails.description && (
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">{batchDetails.description}</p>
                )}
                <div className="space-y-2 text-sm">
                  {batchDetails.start_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Start:</span>
                      <span className="font-semibold">{new Date(batchDetails.start_date).toLocaleDateString()}</span>
                    </div>
                  )}
                  {batchDetails.end_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">End:</span>
                      <span className="font-semibold">{new Date(batchDetails.end_date).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </Card>
            )}

            <Card className="p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
              <h3 className="font-bold mb-4 flex items-center gap-2"><Lock className="w-4 h-4" /> Security</h3>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <Input type="password" placeholder="Old Password" value={passwords.oldPassword} onChange={e => setPasswords({ ...passwords, oldPassword: e.target.value })} />
                <Input type="password" placeholder="New Password" value={passwords.newPassword} onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })} />
                <Input type="password" placeholder="Confirm Password" value={passwords.confirmPassword} onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
                <Button type="submit" disabled={changingPassword} className="w-full bg-gray-900 dark:bg-white dark:text-gray-900 text-white rounded-xl">
                  Update Password
                </Button>
              </form>
            </Card>
          </div>

          {/* Right Column: Profile Content */}
          <div className="lg:col-span-2 space-y-8">
            {scoreData ? (
              <Card className="p-8 rounded-3xl bg-white dark:bg-gray-800 border-2 border-indigo-100 dark:border-indigo-900/50">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">Resume Analysis</h2>
                  <div className="text-3xl font-black text-indigo-600">{scoreData.score}/{scoreData.maxScore}</div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-6">{scoreData.analysis}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-2xl">
                    <h4 className="font-bold text-emerald-700 mb-2">Strengths</h4>
                    <ul className="text-sm space-y-1">{scoreData.strengths.map((s, i) => <li key={i}>✓ {s}</li>)}</ul>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-2xl">
                    <h4 className="font-bold text-amber-700 mb-2">Improvements</h4>
                    <ul className="text-sm space-y-1">{scoreData.weaknesses.map((s, i) => <li key={i}>→ {s}</li>)}</ul>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-8 rounded-3xl bg-indigo-600 text-white flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h3 className="text-xl font-bold">AI Resume Scorer</h3>
                  <p className="opacity-80 text-sm mt-1">Get instant feedback on your profile strength.</p>
                </div>
                <Button onClick={calculateResumeScore} disabled={isScoring} className="bg-white text-indigo-600 hover:bg-gray-100 rounded-xl px-8 py-6 font-bold">
                  {isScoring ? 'Analyzing...' : 'Run Analysis'}
                </Button>
              </Card>
            )}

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
                      <p className='text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed text-base'>{formData.batch}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-8 rounded-3xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="font-bold mb-4 flex items-center gap-2 text-indigo-600"><Sparkles className="w-5 h-5" /> Smart Auto-Fill</h3>
            <Textarea
              placeholder="Paste your LinkedIn profile or Resume text here..."
              value={rawProfileText}
              onChange={e => setRawProfileText(e.target.value)}
              className="h-32 rounded-2xl"
            />
            <Button type="button" onClick={handleAIParsing} disabled={isParsing} className="mt-4 bg-indigo-600 text-white rounded-xl">
              {isParsing ? 'Parsing...' : 'Fill Profile with AI'}
            </Button>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <Label>Professional Summary</Label>
              <Textarea name="summary" value={formData.summary} onChange={handleChange} rows={5} className="rounded-2xl" placeholder="Write a compelling summary highlighting your key strengths..." />
            </div>
            <div className="space-y-4">
              <Label>Skills (comma separated)</Label>
              <Textarea name="skills" value={formData.skills} onChange={handleChange} rows={5} className="rounded-2xl" placeholder="JavaScript, React, Node.js, Python..." />
            </div>
            <div className="space-y-4">
              <Label>Work Experience</Label>
              <Textarea name="workExperience" value={formData.workExperience} onChange={handleChange} rows={8} className="rounded-2xl" placeholder="List your work experience with company names, positions, dates..." />
            </div>
            <div className="space-y-4">
              <Label>Projects</Label>
              <Textarea name="projects" value={formData.projects} onChange={handleChange} rows={8} className="rounded-2xl" placeholder="Describe your key projects..." />
            </div>
            <div className="space-y-4">
              <Label>Education</Label>
              <Textarea name="education" value={formData.education} onChange={handleChange} rows={5} className="rounded-2xl" placeholder="List your educational background..." />
            </div>
            <div className="space-y-4">
              <Label>Certifications</Label>
              <Textarea name="certifications" value={formData.certifications} onChange={handleChange} rows={5} className="rounded-2xl" placeholder="List your professional certifications..." />
            </div>
            <div className="space-y-4 md:col-span-2">
              <Label>Batch Information</Label>
              <Textarea name="batch" value={formData.batch} onChange={handleChange} rows={4} className="rounded-2xl" placeholder="Add details about your batch or training program..." />
            </div>
          </div>

          <div className="flex justify-end pt-8">
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-12 py-6 text-lg font-bold">
              Save Profile
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

const Loader = () => <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto" />

export default CompleteProfile;