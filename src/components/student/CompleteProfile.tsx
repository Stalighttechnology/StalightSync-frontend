"use client";

import React, { useState, useEffect } from "react";
import { 
  Activity, Briefcase, CheckCircle2, ChevronRight, Code, 
  Edit3, GraduationCap, Lock, Save, Shield, User, Zap 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { apiFetch, getCurrentUser, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from "@/lib/api";
import Loader from "@/components/ui/loader";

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

export const CompleteProfile = () => {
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
      if (!res.ok) return
      
      const payload = await res.json()
      const interviewStatsResult = payload?.user_stats?.interviews ?? { total: 0, completed: 0, in_progress: 0 }
      setInterviewStats({
        total: interviewStatsResult.total,
        completed: interviewStatsResult.completed,
        inProgress: interviewStatsResult.in_progress
      })

      try {
        const allSubs = Array.isArray(payload?.problem_submissions) ? payload.problem_submissions : []
        const isSuccess = (status?: string) => {
          if (!status) return false
          const st = String(status).toLowerCase()
          return st.includes('pass') || st.includes('accept') || st.includes('complete') || st.includes('correct') || st.includes('passed')
        }

        const sqlSubs = allSubs.filter((s: any) => String(s.topic || '').toLowerCase().includes('sql'))
        const codingSubs = allSubs.filter((s: any) => String(s.topic || '').toLowerCase().includes('coding'))

        const sqlPct = sqlSubs.length > 0 ? Math.round((sqlSubs.filter((s: any) => isSuccess(s.status)).length / sqlSubs.length) * 100) : 0
        const codingPct = codingSubs.length > 0 ? Math.round((codingSubs.filter((s: any) => isSuccess(s.status)).length / codingSubs.length) * 100) : 0
        setCodingPerformancePct(Math.round((sqlPct + codingPct) / 2))
      } catch (e) {
        setCodingPerformancePct(null)
      }

      try {
        const feedbacks = Array.isArray(payload?.feedback) ? payload.feedback : []
        const scores = feedbacks.map((f: any) => {
          try { return JSON.parse(f.feedback).score || 0 } catch { return 0 }
        })
        const interviewAvg = scores.length > 0 ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length) : 0
        setInterviewPerformancePct(interviewAvg)
      } catch (e) {
        setInterviewPerformancePct(null)
      }

    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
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
        toast.success('Resume scored successfully!')
      } else {
        toast.error('Failed to score resume')
      }
    } catch (error) {
      toast.error('Error scoring resume')
    } finally {
      setIsScoring(false)
    }
  }

  if (loading) return <div className="w-full flex justify-center py-20"><Loader /></div>

  const profileFields = ['summary', 'workExperience', 'projects', 'skills', 'education', 'certifications']
  const hasData = profileFields.some(field => (formData[field as keyof ProfileData] as string)?.trim() !== '')
  const progressPercentage = Math.round((profileFields.filter(field => (formData[field as keyof ProfileData] as string)?.trim() !== '').length / profileFields.length) * 100)

  if (userData?.role === 'admin' || userData?.role === 'batch_admin') {
    return (
      <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
        <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
              <Shield className="w-8 h-8 text-[#6C3EF4]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{userData.name || userData.username}</h1>
              <div className="flex items-center gap-3 mt-2">
                <Badge variant="outline" className="capitalize text-[#6C3EF4] border-[#6C3EF4]">{userData.role.replace('_', ' ')}</Badge>
                <span className="text-gray-400 text-sm">{userData.email}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="rounded-2xl border-gray-200 shadow-sm">
            <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><User className="w-5 h-5 text-[#6C3EF4]" /> Account Info</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label className="text-xs font-bold text-gray-400 uppercase">Username</Label><p className="font-medium mt-1">{userData.username}</p></div>
              <div><Label className="text-xs font-bold text-gray-400 uppercase">Email</Label><p className="font-medium mt-1">{userData.email}</p></div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-gray-200 shadow-sm">
            <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Lock className="w-5 h-5 text-[#6C3EF4]" /> Security</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <Input type="password" placeholder="Old Password" value={passwords.oldPassword} onChange={(e) => setPasswords({...passwords, oldPassword: e.target.value})} required />
                <Input type="password" placeholder="New Password" value={passwords.newPassword} onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})} required />
                <Input type="password" placeholder="Confirm Password" value={passwords.confirmPassword} onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})} required />
                <Button type="submit" disabled={changingPassword} className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6]">
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full max-w-6xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
      {isEditing ? (
        <Card className="rounded-2xl border-gray-200 shadow-sm p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Edit Professional Profile</h2>
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
            
            <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 mb-8">
              <h3 className="font-bold text-purple-900 mb-2 flex items-center gap-2"><Zap className="w-4 h-4" /> AI Profile Builder</h3>
              <p className="text-sm text-purple-700 mb-4">Paste your raw resume text or LinkedIn profile details below. Our AI will structure it for you.</p>
              <Textarea 
                value={rawProfileText} 
                onChange={(e) => setRawProfileText(e.target.value)}
                placeholder="Paste your profile text here..."
                className="min-h-[120px] bg-white border-purple-200 mb-4"
              />
              <Button type="button" onClick={handleAIParsing} disabled={isParsing} className="bg-[#6C3EF4] hover:bg-[#5A32D6]">
                {isParsing ? 'Processing...' : 'Structure with AI'}
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2"><Label>Professional Summary</Label><Textarea name="summary" value={formData.summary} onChange={handleChange} className="min-h-[100px]" /></div>
              <div className="space-y-2"><Label>Work Experience</Label><Textarea name="workExperience" value={formData.workExperience} onChange={handleChange} className="min-h-[150px]" /></div>
              <div className="space-y-2"><Label>Projects</Label><Textarea name="projects" value={formData.projects} onChange={handleChange} className="min-h-[150px]" /></div>
              <div className="space-y-2"><Label>Skills</Label><Input name="skills" value={formData.skills} onChange={handleChange} /></div>
              <div className="space-y-2"><Label>Education</Label><Textarea name="education" value={formData.education} onChange={handleChange} /></div>
              <div className="space-y-2"><Label>Certifications</Label><Textarea name="certifications" value={formData.certifications} onChange={handleChange} /></div>
            </div>

            <Button type="submit" className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] py-6 text-lg font-bold rounded-xl">
              <Save className="w-5 h-5 mr-2" /> Save Profile
            </Button>
          </form>
        </Card>
      ) : (
        <>
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Profile Dashboard</h1>
              <p className="text-gray-500 mt-1">Manage your professional identity and track growth.</p>
            </div>
            <Button onClick={() => setIsEditing(true)} className="bg-[#6C3EF4] hover:bg-[#5A32D6] px-8 rounded-xl font-bold">
              <Edit3 className="w-4 h-4 mr-2" /> Edit Profile
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="p-6 rounded-2xl border-gray-200 shadow-sm">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Profile Health</p>
              <h3 className="text-3xl font-bold mb-3">{progressPercentage}%</h3>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden"><div className="bg-[#6C3EF4] h-full transition-all" style={{width: `${progressPercentage}%`}} /></div>
            </Card>
            <Card className="p-6 rounded-2xl border-gray-200 shadow-sm flex flex-col justify-between">
              <div><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Interviews</p><h3 className="text-3xl font-bold">{interviewStats.total}</h3></div>
              <p className="text-xs text-gray-500 font-medium">Total Conducted</p>
            </Card>
            <Card className="p-6 rounded-2xl border-gray-200 shadow-sm flex flex-col justify-between">
              <div><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Interview Perf</p><h3 className="text-3xl font-bold">{interviewPerformancePct ?? 0}%</h3></div>
              <p className="text-xs text-gray-500 font-medium">Average Score</p>
            </Card>
            <Card className="p-6 rounded-2xl border-gray-200 shadow-sm flex flex-col justify-between">
              <div><p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Practice Perf</p><h3 className="text-3xl font-bold">{codingPerformancePct ?? 0}%</h3></div>
              <p className="text-xs text-gray-500 font-medium">Success Rate</p>
            </Card>
          </div>

          {scoreData ? (
             <Card className="rounded-2xl border-gray-200 shadow-sm p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Resume Strength Analysis</h2>
                  <Button variant="ghost" onClick={() => setScoreData(null)}>Close</Button>
                </div>
                <div className="flex flex-col md:flex-row gap-8 items-center mb-8 pb-8 border-b border-gray-100">
                  <div className="text-center md:text-left"><p className="text-6xl font-black text-[#6C3EF4]">{scoreData.score}</p><p className="text-xs font-bold text-gray-400 uppercase">Score</p></div>
                  <p className="text-gray-600 leading-relaxed italic">"{scoreData.analysis}"</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                    <h4 className="font-bold text-emerald-900 mb-3">Strengths</h4>
                    <ul className="space-y-2">{scoreData.strengths.map((s, i) => <li key={i} className="text-sm text-emerald-800 flex gap-2"><ChevronRight className="w-4 h-4 shrink-0" /> {s}</li>)}</ul>
                  </div>
                  <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                    <h4 className="font-bold text-amber-900 mb-3">Improvements</h4>
                    <ul className="space-y-2">{scoreData.weaknesses.map((s, i) => <li key={i} className="text-sm text-amber-800 flex gap-2"><ChevronRight className="w-4 h-4 shrink-0" /> {s}</li>)}</ul>
                  </div>
                </div>
             </Card>
          ) : (
            <Card className="p-8 rounded-2xl border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 bg-gray-50 border-dashed border-2">
               <div><h3 className="text-xl font-bold">AI Resume Analysis</h3><p className="text-gray-500 text-sm mt-1">Get detailed feedback and scoring based on industry standards.</p></div>
               <Button onClick={calculateResumeScore} disabled={isScoring} className="bg-black hover:bg-gray-800 px-8 rounded-xl">{isScoring ? 'Analyzing...' : 'Run AI Score'}</Button>
            </Card>
          )}

          <div className="space-y-6">
            <h2 className="text-2xl font-bold px-2 pt-4">Professional Details</h2>
            {formData.summary && <Card className="p-6 rounded-2xl border-gray-200 shadow-sm"><h3 className="font-bold mb-3 flex items-center gap-2"><User className="w-4 h-4 text-[#6C3EF4]" /> Summary</h3><p className="text-gray-600 whitespace-pre-line text-sm leading-relaxed">{formData.summary}</p></Card>}
            {formData.workExperience && <Card className="p-6 rounded-2xl border-gray-200 shadow-sm"><h3 className="font-bold mb-3 flex items-center gap-2"><Briefcase className="w-4 h-4 text-[#6C3EF4]" /> Experience</h3><p className="text-gray-600 whitespace-pre-line text-sm leading-relaxed">{formData.workExperience}</p></Card>}
            {formData.skills && <Card className="p-6 rounded-2xl border-gray-200 shadow-sm"><h3 className="font-bold mb-3 flex items-center gap-2"><Code className="w-4 h-4 text-[#6C3EF4]" /> Skills</h3><div className="flex flex-wrap gap-2">{formData.skills.split(',').map(s => <Badge key={s} variant="secondary" className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100">{s.trim()}</Badge>)}</div></Card>}
            {formData.education && <Card className="p-6 rounded-2xl border-gray-200 shadow-sm"><h3 className="font-bold mb-3 flex items-center gap-2"><GraduationCap className="w-4 h-4 text-[#6C3EF4]" /> Education</h3><p className="text-gray-600 whitespace-pre-line text-sm leading-relaxed">{formData.education}</p></Card>}
          </div>
        </>
      )}
    </div>
  )
}

export default CompleteProfile;
