"use client"
import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { authenticatedFetch } from '@/lib/api'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, BarChart, Settings, FileText, CheckCircle, XCircle, Loader2, Key, AlertCircle, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const difficulties = ['Easy', 'Medium', 'Hard', 'Mixed']
const questionCounts = [3, 5, 10, 15]

export default function MockInterviewPage() {
  const navigate = useNavigate()
  
  // Setup Form State
  const [role, setRole] = useState('')
  const [skills, setSkills] = useState('')
  const [difficulty, setDifficulty] = useState('Medium')
  const [noOfQuestions, setNoOfQuestions] = useState<number | ''>('')
  const [generationMode, setGenerationMode] = useState('standard')
  const [isStarting, setIsStarting] = useState(false)
  
  // Key Modal State
  const [apiKeyMasked, setApiKeyMasked] = useState<string | null>(null)
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false)
  const [keyInput, setKeyInput] = useState('')

  // History State
  const [history, setHistory] = useState<any[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(true)
  const [historyPage, setHistoryPage] = useState(1)
  const historyPerPage = 10
  const totalHistoryPages = Math.ceil(history.length / historyPerPage)
  
  // Detail Modal State
  const [selectedReport, setSelectedReport] = useState<any>(null)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [isLoadingReport, setIsLoadingReport] = useState(false)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    setIsLoadingHistory(true)
    try {
      const res = await authenticatedFetch('/mock-interviews/')
      if (res.ok) {
        const data = await res.json()
        setHistory(data)
      }
    } catch (error) {
      console.error("Failed to fetch mock history", error)
    } finally {
      setIsLoadingHistory(false)
    }
  }

  const fetchKeyStatus = async () => {
    try {
      const res = await authenticatedFetch('/profile/gemini-key/')
      if (res.ok) {
        const data = await res.json()
        setApiKeyMasked(data.masked || null)
        return data.has_key
      }
    } catch (e) {}
    return false
  }

  const openKeyModal = async () => {
    await fetchKeyStatus()
    setApiKeyModalOpen(true)
  }

  const saveKey = async () => {
    try {
      const res = await authenticatedFetch('/profile/gemini-key/set/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gemini_key: keyInput }),
      })
      if (res.ok) {
        await fetchKeyStatus()
        setApiKeyModalOpen(false)
        setKeyInput('')
        toast.success("API Key saved securely.")
      } else {
        toast.error("Failed to save API Key.")
      }
    } catch (error) {
      console.error('saveKey error', error)
      toast.error("An error occurred while saving the key.")
    }
  }

  const deleteKey = async () => {
    const res = await authenticatedFetch('/profile/gemini-key/delete/', { method: 'DELETE' })
    if (res.ok) {
      setApiKeyMasked(null)
      setApiKeyModalOpen(false)
      toast.success("API Key deleted.")
    }
  }

  const handleStart = async () => {
    if (!role.trim()) {
      toast.error("Please enter a role.")
      return
    }
    if (!skills.trim()) {
      toast.error("Please enter required skills.")
      return
    }
    if (!noOfQuestions) {
      toast.error("Please select the number of questions.")
      return
    }

    setIsStarting(true)
    try {
      const has = await fetchKeyStatus()
      if (!has) {
        setApiKeyModalOpen(true)
        setIsStarting(false)
        toast.error("You need to configure your Gemini API Key first.")
        return
      }

      const payload = {
        name: `Mock Interview - ${role}`,
        type: 'General',
        interviewType: 'Live Voice Interview',
        difficultyLevel: difficulty,
        noOfQuestions: noOfQuestions,
        techStack: skills,
        jobRole: role,
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        recordingEnabled: false,
        transcriptEnabled: true,
        generationMode: generationMode,
        questionDistribution: { technical: 70, behavioral: 20, hr: 10 },
        source: 'practice'
      }

      const res = await authenticatedFetch('/interview/gemini/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        const data = await res.json()
        navigate(`/interview/${data.id}`, { state: { prechecked: true } })
      } else {
        const err = await res.json()
        console.error("Failed to create mock interview:", err)
        toast.error(`Failed to create interview: ${err.error || err.message || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('handleStart error', error)
      toast.error("Network error occurred.")
    } finally {
      setIsStarting(false)
    }
  }

  const handleViewReport = async (sessionId: number) => {
    setIsReportModalOpen(true)
    setIsLoadingReport(true)
    setSelectedReport(null)
    try {
      const res = await authenticatedFetch(`/mock-interviews/${sessionId}/`)
      if (res.ok) {
        const data = await res.json()
        setSelectedReport(data)
      } else {
        toast.error("Failed to load report.")
        setIsReportModalOpen(false)
      }
    } catch (error) {
      console.error(error)
      toast.error("Error loading report.")
      setIsReportModalOpen(false)
    } finally {
      setIsLoadingReport(false)
    }
  }

  const renderStatusBadge = (status: string) => {
    if (status === 'completed') return <Badge className="bg-emerald-500 hover:bg-emerald-600">Completed</Badge>
    if (status === 'processing') return <Badge className="bg-blue-500 hover:bg-blue-600">Processing...</Badge>
    if (status === 'failed') return <Badge variant="destructive">Failed</Badge>
    return <Badge variant="outline" className="capitalize">{status}</Badge>
  }

  return (
    <div className="w-full space-y-6">
        {/* Header Controls */}
        <div className="flex justify-end mb-4">
          <Button 
            variant="outline" 
            onClick={() => navigate(-1)}
            className="gap-1.5 rounded-xl px-5 py-2 bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm hover:shadow-md font-semibold group flex items-center justify-center w-full sm:w-auto"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
            Back
          </Button>
        </div>

        {/* Main Header Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#9333ea]/[0.05] via-white to-purple-50/40 rounded-2xl p-6 sm:p-8 md:p-10 border border-purple-100/60 shadow-sm mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#9333ea]/[0.04] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-purple-400/[0.04] rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative flex flex-col gap-2 sm:gap-3">
             <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
               Mock Interview
             </h1>
             <p className="text-slate-500 text-sm sm:text-base font-medium">
               Practice and improve your interviewing skills with AI.
             </p>
          </div>
          
          <div className="relative shrink-0 w-full lg:w-auto">
            <Button onClick={openKeyModal} className="gap-2 bg-white rounded-xl border border-amber-200 text-amber-700 hover:bg-amber-50 hover:border-amber-300 hover:text-amber-800 shadow-sm transition-all font-bold px-6 py-3 w-full lg:w-auto">
              <Key className="w-4 h-4 text-amber-500" /> Manage API Key
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Setup Form */}
          <Card className="xl:col-span-1 shadow-md border-slate-200/60 rounded-2xl overflow-hidden h-fit">
            <CardHeader className="bg-slate-50/80 border-b border-slate-100 pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#9333ea]" /> Interview Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Role Applied For</label>
                <input 
                  type="text" 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)} 
                  placeholder="e.g. Frontend Developer" 
                  className="w-full px-4 h-11 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea] shadow-sm text-sm transition-all outline-none" 
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Skills / Topics (comma separated)</label>
                <input 
                  type="text" 
                  value={skills} 
                  onChange={(e) => setSkills(e.target.value)} 
                  placeholder="e.g. React, Python, System Design" 
                  className="w-full px-4 h-11 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea] shadow-sm text-sm transition-all outline-none" 
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Difficulty</label>
                  <Select value={difficulty} onValueChange={(val) => setDifficulty(val)}>
                    <SelectTrigger className="w-full bg-white border-slate-200 focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea] rounded-xl h-11 text-sm shadow-sm outline-none">
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {difficulties.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Questions</label>
                  <Select value={noOfQuestions ? String(noOfQuestions) : ""} onValueChange={(val) => setNoOfQuestions(parseInt(val))}>
                    <SelectTrigger className="w-full bg-white border-slate-200 focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea] rounded-xl h-11 text-sm shadow-sm outline-none">
                      <SelectValue placeholder="Select number" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {questionCounts.map(c => <SelectItem key={c} value={String(c)}>{c} Questions</SelectItem>)}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Generation Mode</label>
                <Select value={generationMode} onValueChange={(val) => setGenerationMode(val)}>
                  <SelectTrigger className="w-full bg-white border-slate-200 focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea] rounded-xl h-11 text-sm shadow-sm outline-none">
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="standard">Standard (Pre-generated)</SelectItem>
                      <SelectItem value="dynamic">Dynamic AI (Adapts to answers)</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-500 mt-1.5 font-medium">
                  Dynamic AI requires evaluating your answer before generating the next question.
                </p>
              </div>

              <Button 
                onClick={handleStart} 
                disabled={isStarting || !role || !skills || !noOfQuestions}
                className="w-full h-12 mt-2 bg-[#9333ea] hover:bg-[#7e22ce] text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
              >
                {isStarting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                {isStarting ? 'Preparing Interview...' : 'Start Mock Interview'}
              </Button>
            </CardContent>
          </Card>

          {/* History Table */}
          <div className="xl:col-span-2">
            <Card className="shadow-md border-slate-200/60 rounded-2xl h-full">
              <CardHeader className="bg-slate-50/80 border-b border-slate-100 pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-500" /> Past Mock Interviews
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingHistory ? (
                  <div className="p-12 flex justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                  </div>
                ) : history.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                    <p>No mock interviews yet. Start one to see your history!</p>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4">Interview</th>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4 text-center">Score</th>
                          <th className="px-6 py-4 text-center">Status</th>
                          <th className="px-6 py-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {history.slice((historyPage - 1) * historyPerPage, historyPage * historyPerPage).map((item) => (
                          <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-semibold text-slate-900">{item.name}</div>
                              <div className="text-xs text-slate-500 mt-1">{item.questions_count} Questions</div>
                            </td>
                            <td className="px-6 py-4 text-slate-500">
                              {new Date(item.created_at).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-center">
                              {item.score !== null ? (
                                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                                  {Number(item.score).toFixed(1).replace(/\.0$/, '')}%
                                </span>
                              ) : (
                                <span className="text-slate-400">--</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-center">
                              {renderStatusBadge(item.evaluation_status)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                onClick={() => handleViewReport(item.id)}
                              >
                                View Report
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {totalHistoryPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setHistoryPage(p => Math.max(1, p - 1))}
                        disabled={historyPage === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-sm text-slate-500 font-medium">
                        Page {historyPage} of {totalHistoryPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setHistoryPage(p => Math.min(totalHistoryPages, p + 1))}
                        disabled={historyPage === totalHistoryPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detail Modal */}
        <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto" aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Mock Interview Report</DialogTitle>
            </DialogHeader>
            
            {isLoadingReport ? (
              <div className="p-12 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : selectedReport ? (
              <div className="space-y-6 mt-4">
                {selectedReport.evaluation_status === 'processing' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center text-blue-800">
                    <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                    <p className="text-sm font-medium">Evaluation is still being generated. Please check back in a few moments.</p>
                  </div>
                )}
                
                {selectedReport.evaluation_status === 'failed' && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-800">
                    <div className="flex items-center mb-2">
                      <XCircle className="w-5 h-5 mr-2 text-red-500" />
                      <h3 className="font-semibold">Evaluation Failed</h3>
                    </div>
                    <p className="text-sm opacity-90">{selectedReport.evaluation_error || "An error occurred while generating the AI report."}</p>
                  </div>
                )}

                {selectedReport.report ? (
                  <>
                    {/* Score Cards */}
                    {(() => {
                      const overall = selectedReport.overall_score ?? (() => {
                        const vals = [selectedReport.communication_score, selectedReport.technical_score, selectedReport.behavioral_score, selectedReport.hr_score].filter((v): v is number => v !== null && v !== undefined);
                        return vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
                      })();

                      const scoreValueColor = (s: number | null | undefined): string => {
                        if (s === null || s === undefined) return 'text-slate-400';
                        if (s >= 80) return 'text-emerald-600';
                        if (s >= 60) return 'text-blue-600';
                        if (s >= 40) return 'text-orange-500';
                        return 'text-rose-600';
                      };

                      const overallValueColor = scoreValueColor(overall);

                      const categories = [
                        { label: 'Communication', value: selectedReport.communication_score },
                        { label: 'Technical', value: selectedReport.technical_score },
                        { label: 'Behavioral', value: selectedReport.behavioral_score },
                        { label: 'HR', value: selectedReport.hr_score },
                      ];

                      return (
                        <div className="space-y-3">
                          {/* Overall Score card */}
                          <div className="bg-white border border-slate-200 rounded-xl p-4 text-center shadow-sm">
                            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Overall Score</div>
                            <div className={`text-4xl font-black mb-2 ${overallValueColor}`}>
                              {overall !== null && overall !== undefined ? `${overall}%` : '--'}
                            </div>
                            {selectedReport.ai_recommendation && (
                              <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-[#1d243c] border border-slate-200">
                                {selectedReport.ai_recommendation}
                              </span>
                            )}
                          </div>

                          {/* Category score cards */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {categories.map(({ label, value }) => (
                              <div key={label} className="bg-white border border-slate-200 rounded-xl p-3 text-center shadow-sm min-w-0">
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1 truncate">{label}</div>
                                <div className={`text-xl font-bold ${scoreValueColor(value)}`}>
                                  {value !== null && value !== undefined ? `${value}%` : '--'}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                      <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 font-semibold text-slate-800">
                        Analysis Summary
                      </div>
                      <div className="p-5">
                        <p className="text-sm text-slate-600 leading-relaxed mb-6">
                          {selectedReport.report.detailed_analysis?.summary || selectedReport.feedback}
                        </p>
                        
                        <div className="grid sm:grid-cols-2 gap-6">
                          {selectedReport.report.detailed_analysis?.strengths && (
                            <div>
                              <h4 className="text-sm font-semibold text-emerald-700 mb-3 flex items-center">
                                <CheckCircle className="w-4 h-4 mr-2" /> Key Strengths
                              </h4>
                              <ul className="space-y-2">
                                {selectedReport.report.detailed_analysis.strengths.map((s: string, i: number) => (
                                  <li key={i} className="text-sm text-slate-600 flex items-start">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2 mt-1.5 shrink-0" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selectedReport.report.detailed_analysis?.weaknesses && (
                            <div>
                              <h4 className="text-sm font-semibold text-rose-700 mb-3 flex items-center">
                                <AlertCircle className="w-4 h-4 mr-2" /> Areas for Improvement
                              </h4>
                              <ul className="space-y-2">
                                {selectedReport.report.detailed_analysis.weaknesses.map((s: string, i: number) => (
                                  <li key={i} className="text-sm text-slate-600 flex items-start">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-2 mt-1.5 shrink-0" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="p-8 text-center text-slate-500">
                    <p>No detailed report data available yet.</p>
                  </div>
                )}
              </div>
            ) : null}
          </DialogContent>
        </Dialog>

        {/* API Key Modal */}
        <Dialog open={apiKeyModalOpen} onOpenChange={setApiKeyModalOpen}>
          <DialogContent className="sm:max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle>Configure Gemini API Key</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                Mock interviews require a personal Google Gemini API Key. Your key is stored securely on your account and never shared.
              </p>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">New API Key</label>
                <input 
                  type="password" 
                  value={keyInput} 
                  onChange={(e) => setKeyInput(e.target.value)} 
                  placeholder="Paste your Gemini API key" 
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#9333ea] focus:border-transparent text-sm" 
                />
                {apiKeyMasked && (
                  <p className="text-xs text-emerald-600 mt-2 font-medium flex items-center">
                    <CheckCircle className="w-3 h-3 mr-1" /> Key already configured: {apiKeyMasked}
                  </p>
                )}
              </div>
              
              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded-lg p-4 space-y-3">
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
                      <li>Paste it above and click <strong>Save Key</strong>.</li>
                    </ol>
                  </div>
                </div>
                
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-[#9333ea] hover:text-[#7e22ce] text-xs font-semibold flex items-center gap-1"
                  onClick={() => window.open('https://aistudio.google.com/app/apikey', '_blank')}
                >
                  Get Gemini API Key <ExternalLink className="w-3 h-3" />
                </Button>
                
                <div className="text-[10px] text-slate-500 dark:text-slate-500 leading-tight space-y-1 pt-1 border-t border-purple-100 dark:border-purple-800/50">
                  <p>• Your API key is encrypted and stored securely.</p>
                  <p>• It is used only for your mock interviews.</p>
                  <p>• Your key is never shared with other users or organizations.</p>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                {apiKeyMasked && (
                  <Button variant="outline" className="text-red-500 border-red-200 hover:bg-red-50" onClick={deleteKey}>
                    Delete Key
                  </Button>
                )}
                <Button onClick={saveKey} disabled={!keyInput} className="bg-[#9333ea] hover:bg-[#7e22ce] text-white">
                  Save Key
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
    </div>
  )
}
