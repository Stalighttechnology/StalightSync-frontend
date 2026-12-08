"use client"
import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { authenticatedFetch } from '@/lib/api'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, BarChart, Settings, FileText, CheckCircle, XCircle, Loader2, Key, AlertCircle, ExternalLink, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AdminPagination } from '@/components/common/AdminPagination'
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
  const [isSavingKey, setIsSavingKey] = useState(false)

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
    } catch (e) { }
    return false
  }

  const openKeyModal = async () => {
    await fetchKeyStatus()
    setApiKeyModalOpen(true)
  }

  const saveKey = async () => {
    setIsSavingKey(true)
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
    } finally {
      setIsSavingKey(false)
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
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40">
          Completed
        </span>
      )
    }
    if (status === 'processing') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-primary/10 text-primary border-primary/20">
          Processing...
        </span>
      )
    }
    if (status === 'failed') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800/40">
          Failed
        </span>
      )
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-muted text-muted-foreground border-border capitalize">
        {status}
      </span>
    )
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            Mock Interview
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Practice and improve your interviewing skills with AI.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            onClick={openKeyModal}
            className="gap-2 rounded-xl border-amber-200 bg-amber-50/50 text-amber-700 hover:bg-amber-50 hover:border-amber-300 dark:bg-amber-950/20 dark:border-amber-800/40 dark:text-amber-300 font-semibold h-9 px-4 text-xs"
          >
            <Key className="w-3.5 h-3.5 text-amber-500" /> Manage API Key
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="gap-1.5 rounded-xl h-9 px-4 text-xs cursor-pointer !bg-white hover:!bg-primary/5 !text-primary !border-primary dark:!bg-slate-900 dark:hover:!bg-primary/10 transition-all font-semibold shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Setup Form */}
        <Card className="xl:col-span-1 shadow-sm border-border/80 rounded-2xl overflow-hidden h-fit">
          <CardHeader className="bg-muted/30 border-b border-border/60 py-4 px-5">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Settings className="w-4 h-4 text-primary" /> Interview Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Role Applied For</Label>
              <Input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Frontend Developer"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Skills / Topics (comma separated)</Label>
              <Input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. React, Python, System Design"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Difficulty</Label>
                <div className="relative">
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full pl-3.5 pr-9 bg-background border border-input focus:ring-2 focus:ring-primary/20 focus:border-primary rounded-xl h-10 text-sm outline-none appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select difficulty</option>
                    {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Questions</Label>
                <div className="relative">
                  <select
                    value={noOfQuestions ? String(noOfQuestions) : ""}
                    onChange={(e) => setNoOfQuestions(parseInt(e.target.value))}
                    className="w-full pl-3.5 pr-9 bg-background border border-input focus:ring-2 focus:ring-primary/20 focus:border-primary rounded-xl h-10 text-sm outline-none appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select number</option>
                    {questionCounts.map(c => <option key={c} value={String(c)}>{c} Questions</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Generation Mode</Label>
              <div className="relative">
                <select
                  value={generationMode}
                  onChange={(e) => setGenerationMode(e.target.value)}
                  className="w-full pl-3.5 pr-9 bg-background border border-input focus:ring-2 focus:ring-primary/20 focus:border-primary rounded-xl h-10 text-sm outline-none appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select mode</option>
                  <option value="standard">Standard (Pre-generated)</option>
                  <option value="dynamic">Dynamic AI (Adapts to answers)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed pt-0.5">
                Dynamic AI requires evaluating your answer before generating the next question.
              </p>
            </div>

            <Button
              onClick={handleStart}
              disabled={isStarting || !role || !skills || !noOfQuestions}
              className="w-full h-10 mt-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-xl shadow-sm transition-all"
            >
              {isStarting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {isStarting ? 'Preparing Interview...' : 'Start Mock Interview'}
            </Button>
          </CardContent>
        </Card>

        {/* History Table */}
        <div className="xl:col-span-2">
          <Card className="shadow-sm border-border/80 rounded-2xl h-full flex flex-col overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/60 py-4 px-5">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" /> Past Mock Interviews
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col">
              {isLoadingHistory ? (
                <div className="p-12 flex justify-center">
                  <Loader2 className="w-7 h-7 animate-spin text-primary" />
                </div>
              ) : history.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground flex-1 flex flex-col items-center justify-center">
                  <FileText className="w-10 h-10 mx-auto opacity-30 mb-3" />
                  <p className="text-sm font-semibold text-foreground">No mock interviews yet</p>
                  <p className="text-xs mt-1">Start a session on the left to see your history here.</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted/40 text-muted-foreground text-[11px] font-bold uppercase tracking-wider border-b border-border">
                        <tr>
                          <th className="px-5 py-3.5">Interview</th>
                          <th className="px-5 py-3.5">Date</th>
                          <th className="px-5 py-3.5 text-center">Score</th>
                          <th className="px-5 py-3.5 text-center">Status</th>
                          <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border bg-card">
                        {history.slice((historyPage - 1) * historyPerPage, historyPage * historyPerPage).map((item) => {
                          const scoreNum = item.score !== null ? Number(item.score) : null;
                          const scoreCls =
                            scoreNum === null
                              ? ''
                              : scoreNum >= 75
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40'
                                : scoreNum >= 50
                                  ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/40'
                                  : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/40';
                          return (
                            <tr key={item.id} className="hover:bg-muted/40 transition-colors">
                              <td className="px-5 py-3.5">
                                <div className="font-semibold text-foreground text-sm">{item.name}</div>
                                <div className="text-xs text-muted-foreground mt-0.5">{item.questions_count} Questions</div>
                              </td>
                              <td className="px-5 py-3.5 text-muted-foreground text-xs whitespace-nowrap">
                                {new Date(item.created_at).toLocaleDateString()}
                              </td>
                              <td className="px-5 py-3.5 text-center">
                                {scoreNum !== null ? (
                                  <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${scoreCls}`}>
                                    {scoreNum.toFixed(1).replace(/\.0$/, '')}%
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground text-xs">—</span>
                                )}
                              </td>
                              <td className="px-5 py-3.5 text-center">
                                {renderStatusBadge(item.evaluation_status)}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 rounded-lg text-xs font-semibold"
                                  onClick={() => handleViewReport(item.id)}
                                >
                                  View Report
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <AdminPagination
                    pagination={{
                      page: historyPage,
                      pageSize: historyPerPage,
                      totalPages: totalHistoryPages,
                      totalItems: history.length,
                    }}
                    onPageChange={setHistoryPage}
                  />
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
        <DialogContent className="sm:max-w-[400px] rounded-2xl p-5">
          <DialogHeader>
            <DialogTitle className="text-lg">Configure API Key</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <p className="text-[13px] text-slate-600 leading-relaxed">
              Mock interviews require a personal Gemini API Key. Your key is securely encrypted and never shared.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">New API Key</label>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Paste your Gemini API key"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#9333ea] focus:border-transparent text-sm shadow-sm"
              />
              {apiKeyMasked && (
                <p className="text-[11px] text-emerald-600 mt-1.5 font-medium flex items-center">
                  <CheckCircle className="w-3 h-3 mr-1" /> Key configured: {apiKeyMasked}
                </p>
              )}
            </div>

            <div className="bg-purple-50/50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-800/30 rounded-xl p-3 space-y-2 mt-2">
              <div className="flex items-start gap-2">
                <Key className="w-3.5 h-3.5 text-[#9333ea] mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-[13px] font-semibold text-slate-800 dark:text-slate-200">Need an API Key?</h4>
                  <ol className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 list-decimal list-inside space-y-0.5">
                    <li>Visit <strong>Google AI Studio</strong>.</li>
                    <li>Create a new API key & copy it.</li>
                    <li>Paste it above and save.</li>
                  </ol>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-purple-100 dark:border-purple-800/30 mt-2">
                <Button
                  variant="link"
                  className="p-0 h-auto text-[#9333ea] hover:text-[#7e22ce] text-[11px] font-semibold flex items-center gap-1"
                  onClick={() => window.open('https://aistudio.google.com/app/apikey', '_blank')}
                >
                  Get API Key <ExternalLink className="w-2.5 h-2.5" />
                </Button>
                <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">100% Secure</span>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              {apiKeyMasked && (
                <Button variant="outline" className="text-red-500 border-red-200 hover:bg-red-50" onClick={deleteKey}>
                  Delete Key
                </Button>
              )}
              <Button onClick={saveKey} disabled={!keyInput || isSavingKey} className="bg-[#9333ea] hover:bg-[#7e22ce] text-white flex items-center gap-2">
                {isSavingKey && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSavingKey ? "Saving..." : "Save Key"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
