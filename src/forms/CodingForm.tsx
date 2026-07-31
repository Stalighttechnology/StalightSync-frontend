"use client";

import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import { useQueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/hooks/react-query/keys'
import { authenticatedFetch } from '@/lib/api'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Code2, TestTube2, ChevronLeft, ChevronRight, CheckCircle2,
  Clock, Calendar, Layers, Hash, FileText, BarChart2,
  RefreshCw, Users, Timer, AlertCircle, Plus, Trash2, ArrowLeft, Download,
} from 'lucide-react'
import { AssessmentTemplateSelector, AssessmentTemplate } from '@/components/shared/AssessmentTemplateSelector'

/* ───────────────────────── Types ──────────────────────────── */
interface TestCase       { input: string; expectedOutput: string }
interface CodingQuestion {
  title: string; description: string
  sampleInput: string; sampleOutput: string
  constraints: string; testCases: TestCase[]
}

/* ───────────────────────── Shared UI Primitives ───────────── */

/** Uppercase tiny label above every field */
const FieldLabel: React.FC<{
  children: React.ReactNode
  icon?: React.ReactNode
  required?: boolean
  htmlFor?: string
}> = ({ children, icon, required, htmlFor }) => (
  <label
    htmlFor={htmlFor}
    className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5"
  >
    {icon && <span className="text-[#9333ea]">{icon}</span>}
    {children}
    {required && <span className="text-red-400">*</span>}
  </label>
)

/** Inline error pill */
const FieldError: React.FC<{ msg?: string }> = ({ msg }) =>
  msg ? (
    <p className="flex items-center gap-1 text-[11px] text-red-500 font-medium mt-1">
      <AlertCircle className="w-3 h-3 flex-shrink-0" /> {msg}
    </p>
  ) : null

/** Styled text / datetime input */
const SI: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { err?: boolean }> = ({
  err, className = '', ...p
}) => (
  <input
    {...p}
    className={`w-full h-10 px-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200
      bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100
      placeholder:text-slate-300 dark:placeholder:text-slate-600
      border focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea]
      ${err
        ? 'border-red-400 dark:border-red-600 bg-red-50/40 dark:bg-red-950/20'
        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
      } ${className}`}
  />
)

/** Styled textarea */
const STA: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { err?: boolean }> = ({
  err, className = '', ...p
}) => (
  <textarea
    {...p}
    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium outline-none resize-none transition-all duration-200
      bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100
      placeholder:text-slate-300 dark:placeholder:text-slate-600
      border focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea]
      ${err
        ? 'border-red-400 dark:border-red-600 bg-red-50/40 dark:bg-red-950/20'
        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
      } ${className}`}
  />
)

const selectCls = `w-full h-10 rounded-xl text-sm font-medium
  bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700
  text-slate-800 dark:text-slate-100
  hover:border-slate-300 dark:hover:border-slate-600
  focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea]
  transition-all duration-200`

/** White bordered card panel */
const Panel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm ${className}`}>
    {children}
  </div>
)

/** Section header with icon */
const SectionHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle: string }> = ({ icon, title, subtitle }) => (
  <div className="flex items-center gap-3 mb-5">
    <div className="w-9 h-9 rounded-xl bg-[#9333ea]/10 dark:bg-[#9333ea]/20 flex items-center justify-center flex-shrink-0">
      <span className="text-[#9333ea]">{icon}</span>
    </div>
    <div>
      <h3 className="text-sm font-bold text-slate-800 dark:text-white">{title}</h3>
      <p className="text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>
    </div>
  </div>
)

/** Toggle chip */
const ToggleChip: React.FC<{ id: string; label: string; checked: boolean; onChange: (v: boolean) => void }> = ({
  id, label, checked, onChange,
}) => (
  <label
    htmlFor={id}
    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none
      ${checked
        ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]'
        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
      }`}
  >
    <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${checked ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="sr-only" />
    </div>
    {label}
  </label>
)

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
const CodingInterviewForm = ({ onBack }: { onBack?: () => void }) => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<'setup' | 'questions'>('setup')
  const [currentIdx, setCurrentIdx] = useState(0)

  /* ── Setup fields ── */
  const [assignmentName, setAssignmentName] = useState('')
  const [numQuestions,   setNumQuestions]   = useState('5')
  const [difficulty,     setDifficulty]     = useState<'Easy' | 'Medium' | 'Hard'>('Medium')

  /* ── Scheduling ── */
  const [startDate,    setStartDate]    = useState('')
  const [endDate,      setEndDate]      = useState('')
  const [duration,     setDuration]     = useState('30')
  const [allowLate,    setAllowLate]    = useState('allow')
  const [recurring,    setRecurring]    = useState('none')
  const [accessWin,    setAccessWin]    = useState('window')
  const [autoSubmit,   setAutoSubmit]   = useState(true)
  const [shuffleQuestions, setShuffleQuestions] = useState(true)

  const [countdown,    setCountdown]    = useState(true)

  /* ── Questions state ── */
  const [questions,    setQuestions]    = useState<CodingQuestion[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  /* ── Validation & Modal ── */
  const [errors,       setErrors]       = useState<Record<string, string>>({})
  const [minDT,        setMinDT]        = useState('')
  const [showStartTimeModal, setShowStartTimeModal] = useState(false)

  /* ── Template Selection ── */
  const [isTemplateSelectorOpen, setIsTemplateSelectorOpen] = useState(false)
  const [isFetchingTemplate, setIsFetchingTemplate] = useState(false)

  const handleTemplateSelect = async (templateId: number, templates: AssessmentTemplate[]) => {
    setIsFetchingTemplate(true)
    try {
      const response = await authenticatedFetch(`/interview/get/${templateId}/`)
      if (!response.ok) throw new Error('Failed to fetch assessment details')
      
      const data = await response.json()
      
      // Determine unique default name
      let baseName = data.title || 'Untitled Assessment'
      let newName = `${baseName} - New`
      let counter = 2
      while (templates.some(t => t.name === newName)) {
        newName = `${baseName} - New ${counter}`
        counter++
      }
      
      setAssignmentName(newName)
      
      // Attempt to load settings from config
      let config: any = {}
      try { config = data.config ? JSON.parse(data.config) : {} } catch (e) {}
      
      setDifficulty(data.difficulty || 'Medium')
      setDuration(config.duration?.toString() || data.duration?.toString() || '30')
      setAutoSubmit(config.auto_submit ?? true)
      setShuffleQuestions(config.shuffle_questions ?? true)
      
      // Load questions
      let loadedQuestions = []
      try {
        if (data.questions) {
          const qData = typeof data.questions === 'string' ? JSON.parse(data.questions) : data.questions;
          const qArray = Array.isArray(qData) ? qData : qData.questions || []
          loadedQuestions = qArray.map((q: any) => {
            const sample = (q.sampleTestCases && q.sampleTestCases.length > 0) ? q.sampleTestCases[0] : null;
            const hidden = q.hiddenTestCases || q.testCases || [];
            
            return {
              title: q.title || '',
              description: q.description || '',
              sampleInput: sample ? sample.input : (q.sampleInput || ''),
              sampleOutput: sample ? sample.output : (q.sampleOutput || ''),
              constraints: q.constraints || '',
              testCases: hidden.length > 0 ? hidden.map((tc: any) => ({
                input: tc.input || '',
                expectedOutput: tc.expectedOutput || tc.output || ''
              })) : [{ input: '', expectedOutput: '' }, { input: '', expectedOutput: '' }]
            };
          })
        }
      } catch (e) {
        console.warn('Failed to parse questions', e)
      }
      
      setQuestions(loadedQuestions)
      setNumQuestions(loadedQuestions.length > 0 ? loadedQuestions.length.toString() : '5')
      
      toast.success('Assessment loaded successfully. Review and edit before creating your new assessment.')
      
    } catch (err) {
      toast.error('Failed to load assessment template')
    } finally {
      setIsFetchingTemplate(false)
    }
  }


  // Proctoring & Mode states
  const [isPublic, setIsPublic] = useState(false)
  const [proctoringEnabled, setProctoringEnabled] = useState(false)
  
  const [availableBatches, setAvailableBatches] = useState<{ id: string; name: string }[]>([])
  const [availableStudents, setAvailableStudents] = useState<{ id: string; name: string; email: string }[]>([])
  const [selectedBatches, setSelectedBatches] = useState<string[]>([])
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [studentSearch, setStudentSearch] = useState('')

  useEffect(() => {
    // Fetch batches
    authenticatedFetch('batches/').then(async res => {
      if (res.ok) {
        const json = await res.json()
        const batchesData = Array.isArray(json) ? json : json.batches || json.results || []
        setAvailableBatches(batchesData.map((b: any) => ({ id: String(b.id), name: b.name })))
      }
    }).catch(console.error)

    // Fetch students
    authenticatedFetch('admin/users-for-assignment/?page_size=500').then(async res => {
      if (res.ok) {
        const json = await res.json()
        const users = json.users || []
        const students = users.filter((u: any) => u.role === 'student').map((u: any) => ({
          id: String(u.id),
          name: u.name || [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || u.email,
          email: u.email
        }))
        setAvailableStudents(students)
      }
    }).catch(console.error)
  }, [])

  useEffect(() => {
    const tick = () => {
      const n = new Date(); const p = (x: number) => String(x).padStart(2, '0')
      setMinDT(`${n.getFullYear()}-${p(n.getMonth()+1)}-${p(n.getDate())}T${p(n.getHours())}:${p(n.getMinutes())}`)
      setErrors(prev => {
        const next = { ...prev }
        if (startDate) {
          const s = new Date(startDate); const now = new Date(); now.setSeconds(0,0); s.setSeconds(0,0)
          if (s < now) next.startDate = 'Start date/time cannot be in the past.'
          else delete next.startDate
        }
        if (startDate && endDate && new Date(endDate) <= new Date(startDate))
          next.endDate = 'End date must be after start date.'
        else if (endDate) delete next.endDate
        return next
      })
    }
    tick()
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [startDate, endDate])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [currentIdx, step])

  /* ── Setup validation & advance ── */
  const handleSetup = () => {
    const e: Record<string, string> = {}
    if (!assignmentName.trim()) e.name = 'Assignment name is required.'
    if (!numQuestions || numQuestions.trim() === '') {
      e.numQuestions = 'Number of questions is required.'
    } else {
      const nq = parseInt(numQuestions, 10)
      if (isNaN(nq) || nq < 1) {
        e.numQuestions = 'Must be at least 1 question.'
      } else if (nq > 20) {
        e.numQuestions = 'Maximum 20 questions allowed.'
      }
    }
    if (!difficulty) e.difficulty = 'Difficulty is required.'
    if (!duration) e.duration = 'Duration is required.'
    if (!startDate) e.startDate = 'Start Date & Time is required.'
    if (!endDate) e.endDate = 'End Date & Time is required.'
    if (Object.keys(errors).some(k => k === 'startDate' || k === 'endDate')) {
      e.dates = 'Fix the date errors above.'
    }
    if (Object.keys(e).length) { setErrors(p => ({ ...p, ...e })); toast.error('Please fill in all required fields.'); return }

    const count = parseInt(numQuestions, 10)
    
    if (questions.length > 0) {
      if (count < questions.length) {
        if (!window.confirm(`Reducing question count will remove Questions ${count + 1}–${questions.length}. Continue?`)) {
          return;
        }
        setQuestions(prev => prev.slice(0, count));
      } else if (count > questions.length) {
        const needed = count - questions.length;
        const padding = Array.from({ length: needed }, () => ({
          title: '', description: '', sampleInput: '', sampleOutput: '',
          constraints: '', testCases: [{ input: '', expectedOutput: '' }, { input: '', expectedOutput: '' }],
        }));
        setQuestions(prev => [...prev, ...padding]);
      }
    } else {
      setQuestions(Array.from({ length: count }, () => ({
        title: '', description: '', sampleInput: '', sampleOutput: '',
        constraints: '', testCases: [{ input: '', expectedOutput: '' }, { input: '', expectedOutput: '' }],
      })))
    }
    
    setStep('questions')
    // If current index is now out of bounds, reset it
    if (currentIdx >= count) setCurrentIdx(count - 1 >= 0 ? count - 1 : 0)
  }

  /* ── Question helpers ── */
  const updateQ = (field: keyof CodingQuestion, value: string | TestCase[]) => {
    setQuestions(qs => { const n = [...qs]; (n[currentIdx] as any)[field] = value; return n })
  }
  const updateTC = (ti: number, field: keyof TestCase, value: string) => {
    setQuestions(qs => {
      const n = [...qs]; n[currentIdx].testCases[ti][field] = value; return n
    })
  }
  const addTC = () => setQuestions(qs => {
    const n = [...qs]; n[currentIdx].testCases.push({ input: '', expectedOutput: '' }); return n
  })
  const removeTC = (ti: number) => {
    if (questions[currentIdx].testCases.length <= 1) { toast.error('At least one test case is required'); return }
    setQuestions(qs => { const n = [...qs]; n[currentIdx].testCases.splice(ti, 1); return n })
  }

  const validateQ = (idx = currentIdx): boolean => {
    const q = questions[idx]
    if (!q.title.trim())       { toast.error('Question title is required');                return false }
    if (!q.description.trim()) { toast.error('Problem description is required');           return false }
    if (!q.sampleInput.trim() || !q.sampleOutput.trim()) {
                                 toast.error('Sample input and output are required');       return false }
    if (!q.testCases.some(tc => tc.input.trim() && tc.expectedOutput.trim())) {
                                 toast.error('At least one complete test case is required'); return false }
    return true
  }

  const handleNext = () => {
    if (!validateQ()) return
    if (currentIdx < questions.length - 1) setCurrentIdx(currentIdx + 1)
  }
  const handlePrev = () => { if (currentIdx > 0) setCurrentIdx(currentIdx - 1) }

  const handleSubmit = async () => {
    if (!validateQ()) return
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].title.trim() || !questions[i].description.trim()) {
        toast.error(`Question ${i + 1} is incomplete.`); setCurrentIdx(i); return
      }
    }

    if (startDate && !isNaN(Date.parse(startDate))) {
      const s = new Date(startDate); const now = new Date(); now.setMinutes(now.getMinutes() - 2)
      if (s < now) { 
        setShowStartTimeModal(true)
        return 
      }
    }
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      toast.error('End date must be after start date.'); return
    }

    submitWithPayload()
  }

  const handleStartImmediately = () => {
    setShowStartTimeModal(false)
    setStartDate('')
    // Need to use the latest state (empty startDate)
    submitWithPayload(true)
  }

  const submitWithPayload = async (startImmediately = false) => {
    setIsSubmitting(true)
    try {
      const payload = {
        name:                  assignmentName.trim(),
        description:           `Coding assessment with ${questions.length} questions`,
        difficultyLevel:       difficulty,
        interviewType:         'Coding Round',
        startDate:             startImmediately || !startDate ? null : new Date(startDate).toISOString(),
        endDate:               endDate   ? new Date(endDate).toISOString()   : null,
        duration:              parseInt(duration, 10),
        timeLimitPerQuestion:  0,
        autoSubmit, allowLateEntry: allowLate, recurring,
        candidateAccessTiming: accessWin, showCountdown: countdown,
        shuffle_questions: shuffleQuestions,
        is_public: isPublic,
        proctoring_enabled: proctoringEnabled,
        assigned_student_ids: selectedStudents,
        assigned_batch_ids: selectedBatches,
        questions: questions.map((q, i) => ({
          id: (i + 1).toString(), title: q.title, description: q.description,
          difficulty, inputFormat: 'Standard input', outputFormat: 'Standard output',
          constraints: q.constraints || 'No specific constraints',
          sampleTestCases: [{ input: q.sampleInput, output: q.sampleOutput, explanation: `Sample for ${q.title}` }],
          hiddenTestCases: q.testCases
            .filter(tc => tc.input.trim() && tc.expectedOutput.trim())
            .map(tc => ({ input: tc.input, output: tc.expectedOutput })),
        })),
      }

      const res = await authenticatedFetch('interview/create/', {
        method: 'POST', body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to create assignment' }))
        throw new Error(err.error || 'Failed to create assignment')
      }

      toast.success(`"${assignmentName}" created successfully!`, {
        duration: 3000, position: 'top-right',
        style: { background: '#f0fdf4', color: '#166534', borderRadius: '12px', fontSize: '14px' },
      })
      queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] })

      /* reset */
      setStep('setup'); setAssignmentName(''); setNumQuestions('5'); setDifficulty('Medium')
      setQuestions([]); setCurrentIdx(0); setStartDate(''); setEndDate('')
      setDuration('30'); setAllowLate('allow'); setRecurring('none')
      setAccessWin('window'); setAutoSubmit(true); setCountdown(true); setErrors({})
      setShuffleQuestions(true)
      setIsPublic(false); setProctoringEnabled(false)
      setSelectedBatches([]); setSelectedStudents([])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create assignment')
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasDateErrors = !!(errors.startDate || errors.endDate)

  /* ══════════════════════════════════════════════════════════
     STEP 1 — SETUP
  ══════════════════════════════════════════════════════════ */
  if (step === 'setup') {
    return (
      <div className="w-full space-y-4 pb-6">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100 dark:border-zinc-800/80">
          <div className="space-y-0.5">
            <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight">
              Assignment Setup
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Configure your coding assignment details, then add questions on the next step.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsTemplateSelectorOpen(true);
              }}
              className="shrink-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 h-8.5 rounded-lg text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
              Use Existing
            </Button>
            {onBack && (
              <Button
                type="button"
                onClick={onBack}
                variant="outline"
                className="h-8.5 px-3.5 rounded-lg text-xs font-bold border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-purple-650 transition-all gap-1.5 bg-transparent"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Formats
              </Button>
            )}
          </div>
        </div>

        {/* ── Panel 1: Assignment Config ── */}
        <Panel>
          <SectionHeader
            icon={<Layers className="w-4 h-4" />}
            title="Assignment Configuration"
            subtitle="Name, question count, and difficulty"
          />

          <div className="space-y-4">
            {/* Assignment Name */}
            <div>
              <FieldLabel icon={<FileText className="w-3 h-3" />} required>
                Assignment Name
              </FieldLabel>
              <SI
                type="text"
                value={assignmentName}
                onChange={e => {
                  setAssignmentName(e.target.value)
                  if (e.target.value.trim()) setErrors(p => { const n={...p}; delete n.name; return n })
                }}
                placeholder="e.g., Array Problems — Week 1, DSA Fundamentals"
                err={!!errors.name}
              />
              <FieldError msg={errors.name} />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Displayed to students in their dashboard
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
              {/* Num questions */}
              <div>
                <FieldLabel icon={<Hash className="w-3 h-3" />} required>
                  Number of Questions
                </FieldLabel>
                <SI
                  type="number"
                  min={1}
                  max={20}
                  value={numQuestions}
                  onChange={e => {
                    const raw = e.target.value
                    // Allow empty field while user is typing
                    if (raw === '') {
                      setNumQuestions('')
                      setErrors(p => ({ ...p, numQuestions: 'Number of questions is required.' }))
                      return
                    }
                    // Only allow digits (strip non-numeric except leading minus which we block)
                    if (!/^\d+$/.test(raw)) return
                    const v = parseInt(raw, 10)
                    if (v > 20) {
                      toast.error('Maximum 20 challenges allowed')
                      setNumQuestions('20')
                      setErrors(p => { const n = { ...p }; delete n.numQuestions; return n })
                      return
                    }
                    if (v < 0) return
                    setNumQuestions(raw)
                    if (v >= 1 && v <= 20) {
                      setErrors(p => { const n = { ...p }; delete n.numQuestions; return n })
                    }
                  }}
                  onBlur={() => {
                    // Clamp and validate on blur
                    if (numQuestions === '' || numQuestions === '0') {
                      setNumQuestions('1')
                      setErrors(p => { const n = { ...p }; delete n.numQuestions; return n })
                      return
                    }
                    const v = parseInt(numQuestions, 10)
                    if (isNaN(v) || v < 1) {
                      setNumQuestions('1')
                      setErrors(p => { const n = { ...p }; delete n.numQuestions; return n })
                    } else if (v > 20) {
                      setNumQuestions('20')
                      toast.error('Maximum 20 challenges allowed')
                      setErrors(p => { const n = { ...p }; delete n.numQuestions; return n })
                    } else {
                      setNumQuestions(String(v)) // normalize e.g. "05" → "5"
                      setErrors(p => { const n = { ...p }; delete n.numQuestions; return n })
                    }
                  }}
                  placeholder="1 – 20"
                  err={!!errors.numQuestions}
                />
                <FieldError msg={errors.numQuestions} />
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  You can create up to 20 coding challenges
                </p>
              </div>

              {/* Difficulty */}
              <div>
                <FieldLabel icon={<BarChart2 className="w-3 h-3" />} required>
                  Difficulty Level
                </FieldLabel>
                <Select value={difficulty} onValueChange={v => setDifficulty(v as any)}>
                  <SelectTrigger className={selectCls}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {['Easy', 'Medium', 'Hard'].map(o => (
                        <SelectItem key={o} value={o}>{o}</SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </Panel>

        {/* ── Panel 2: Timing & Scheduling ── */}
        <Panel>
          <SectionHeader
            icon={<Clock className="w-4 h-4" />}
            title="Timing &amp; Scheduling"
            subtitle="Set the assessment window, duration, and access rules"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
            {/* Start Date */}
            <div>
              <FieldLabel icon={<Calendar className="w-3 h-3" />}>Start Date &amp; Time</FieldLabel>
              <DateTimePicker
                value={startDate}
                min={minDT}
                onChange={setStartDate}
                hasError={!!errors.startDate}
              />
              <FieldError msg={errors.startDate} />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Leave blank for no scheduled start</p>
            </div>

            {/* End Date */}
            <div>
              <FieldLabel icon={<Calendar className="w-3 h-3" />}>End Date &amp; Time</FieldLabel>
              <DateTimePicker
                value={endDate}
                min={startDate || minDT}
                onChange={setEndDate}
                hasError={!!errors.endDate}
              />
              <FieldError msg={errors.endDate} />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Deadline by which students must finish</p>
            </div>

            {/* Duration */}
            <div>
              <FieldLabel icon={<Timer className="w-3 h-3" />} required>Interview Duration</FieldLabel>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className={selectCls}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {[['15','15 Minutes'],['30','30 Minutes'],['45','45 Minutes'],
                      ['60','1 Hour'],['90','1 Hour 30 Min'],['120','2 Hours']].map(([v,l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Late Entry */}
            <div>
              <FieldLabel icon={<Users className="w-3 h-3" />}>Late Entry Policy</FieldLabel>
              <Select value={allowLate} onValueChange={setAllowLate}>
                <SelectTrigger className={selectCls}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="allow">Allow Late Entry (anytime in window)</SelectItem>
                    <SelectItem value="restrict">Restrict (must start within 10 min)</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Recurring */}
            <div>
              <FieldLabel icon={<RefreshCw className="w-3 h-3" />}>Recurring Schedule</FieldLabel>
              <Select value={recurring} onValueChange={setRecurring}>
                <SelectTrigger className={selectCls}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">One-time / Not Recurring</SelectItem>
                    <SelectItem value="daily">Daily Assessment</SelectItem>
                    <SelectItem value="weekly">Weekly Assessment</SelectItem>
                    <SelectItem value="monthly">Monthly Assessment</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* Access Window */}
            <div>
              <FieldLabel icon={<Users className="w-3 h-3" />}>Candidate Access Window</FieldLabel>
              <Select value={accessWin} onValueChange={setAccessWin}>
                <SelectTrigger className={selectCls}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="window">Only during scheduled time window</SelectItem>
                    <SelectItem value="always">Always accessible once created</SelectItem>
                    <SelectItem value="10min">Allow entry 10 minutes early</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Toggle chips */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap gap-3">
            <ToggleChip id="autoSubmit2" label="Auto-submit when time ends"         checked={autoSubmit} onChange={setAutoSubmit} />
            <ToggleChip id="countdown2"  label="Show countdown before interview"    checked={countdown}  onChange={setCountdown}  />
            <ToggleChip id="shuffleQ"    label="Shuffle Question Order"             checked={shuffleQuestions} onChange={setShuffleQuestions} />
          </div>
        </Panel>

        {/* ── Panel 3: Proctoring & Mode Settings ── */}
        <Panel>
          <SectionHeader
            icon={<Users className="w-4 h-4" />}
            title="Proctoring &amp; Mode Settings"
            subtitle="Configure interview accessibility and security checks"
          />

          <div className="space-y-6">
            {/* Mode Select */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-2">
                Interview Accessibility Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsPublic(false)}
                  className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all duration-200 ${!isPublic ? 'border-[#9333ea] bg-[#9333ea]/5 dark:bg-[#9333ea]/10' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'}`}
                >
                  <span className="text-sm font-bold text-slate-800 dark:text-white">Private Interview</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">Assign only to selected students or batches.</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublic(true)}
                  className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all duration-200 ${isPublic ? 'border-[#9333ea] bg-[#9333ea]/5 dark:bg-[#9333ea]/10' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'}`}
                >
                  <span className="text-sm font-bold text-slate-800 dark:text-white">Public Interview</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">Any registered student on the platform can view and enroll.</span>
                </button>
              </div>
            </div>

            {/* Target Selectors (Private only) */}
            {!isPublic && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in fade-in duration-200">
                {/* Batches Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                    Assign to Batches
                  </label>
                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50/50 dark:bg-slate-900/50">
                    {availableBatches.length === 0 ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500 py-2 text-center">No batches found</p>
                    ) : (
                      availableBatches.map(batch => {
                        const isChecked = selectedBatches.includes(batch.id)
                        return (
                          <label key={batch.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setSelectedBatches(selectedBatches.filter(id => id !== batch.id))
                                } else {
                                  setSelectedBatches([...selectedBatches, batch.id])
                                }
                              }}
                              className="rounded border-slate-300 text-[#9333ea] focus:ring-[#9333ea]"
                            />
                            {batch.name}
                          </label>
                        )
                      })
                    )}
                  </div>
                </div>

                {/* Students Selection */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                    Assign to Specific Students
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search students by name or email..."
                      value={studentSearch}
                      onChange={e => setStudentSearch(e.target.value)}
                      className="w-full h-9 px-3 mb-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:border-[#9333ea]"
                    />
                  </div>
                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50/50 dark:bg-slate-900/50">
                    {(() => {
                      const filtered = availableStudents.filter(s =>
                        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                        s.email.toLowerCase().includes(studentSearch.toLowerCase())
                      );
                      if (filtered.length === 0) {
                        return (
                          <p className="text-xs text-slate-450 dark:text-slate-500 py-2 text-center">
                            {availableStudents.length === 0 ? "No assignable students found" : "No matching students found"}
                          </p>
                        );
                      }
                      return filtered.map(student => {
                        const isChecked = selectedStudents.includes(student.id)
                        return (
                          <label key={student.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                if (isChecked) {
                                  setSelectedStudents(selectedStudents.filter(id => id !== student.id))
                                } else {
                                  setSelectedStudents([...selectedStudents, student.id])
                                }
                              }}
                              className="rounded border-slate-300 text-[#9333ea] focus:ring-[#9333ea]"
                            />
                            <span className="truncate">{student.name} ({student.email})</span>
                          </label>
                        )
                      });
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Proctoring Toggle */}
            <div className="pt-2">
              <label className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none ${proctoringEnabled ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}>
                <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${proctoringEnabled ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${proctoringEnabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  <input type="checkbox" checked={proctoringEnabled} onChange={e => setProctoringEnabled(e.target.checked)} className="sr-only" />
                </div>
                <div>
                  <span className="block font-bold text-slate-800 dark:text-slate-200">Enable Basic Proctoring</span>
                  <span className="block text-[11px] text-slate-400 dark:text-slate-500 font-normal mt-0.5">Require camera and microphone permission check before student can start.</span>
                </div>
              </label>
            </div>
          </div>
        </Panel>

        {/* Error banner */}
        {hasDateErrors && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-400">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="text-sm font-medium">Fix the date errors above before continuing.</p>
          </div>
        )}

        {/* CTA */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSetup}
            disabled={!assignmentName.trim() || hasDateErrors}
            className={`flex items-center gap-2.5 h-11 px-8 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm
              ${!assignmentName.trim() || hasDateErrors
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-[#9333ea] hover:bg-[#7e22ce] text-white shadow-[#9333ea]/25 hover:shadow-[#9333ea]/40 hover:-translate-y-px'
              }`}
          >
            Continue to Add Questions
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        
        <AssessmentTemplateSelector
          isOpen={isTemplateSelectorOpen}
          onClose={() => setIsTemplateSelectorOpen(false)}
          onSelect={handleTemplateSelect}
          type="coding"
        />
      </div>
    )
  }

  /* ══════════════════════════════════════════════════════════
     STEP 2 — QUESTIONS
  ══════════════════════════════════════════════════════════ */
  const q        = questions[currentIdx]
  const progress = ((currentIdx + 1) / questions.length) * 100

  return (
    <div className="w-full space-y-5 pb-6">

      {/* Back to setup */}
      <button
        type="button"
        onClick={() => setStep('setup')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500
          hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Setup
      </button>

      {/* Progress header */}
      <Panel className="!p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">{assignmentName}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Question {currentIdx + 1} of {questions.length}
              <span className="ml-2 text-[#9333ea] font-bold">{difficulty}</span>
            </p>
          </div>
          <span className="text-2xl font-black text-[#9333ea]">{Math.round(progress)}%</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
          <div className="h-full bg-[#9333ea] rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Dot nav */}
        <div className="flex items-center gap-2 flex-wrap">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIdx(i)}
              title={`Question ${i + 1}`}
              className={`rounded-full transition-all duration-200 ${
                i === currentIdx
                  ? 'w-7 h-2.5 bg-[#9333ea]'
                  : i < currentIdx
                  ? 'w-2.5 h-2.5 bg-emerald-500 dark:bg-emerald-400'
                  : 'w-2.5 h-2.5 bg-slate-200 dark:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </Panel>

      {/* ── Question panel ── */}
      <Panel>
        <SectionHeader
          icon={<Code2 className="w-4 h-4" />}
          title={`Question ${currentIdx + 1}`}
          subtitle="Fill in the problem details below"
        />

        <div className="space-y-4">
          {/* Title */}
          <div>
            <FieldLabel icon={<FileText className="w-3 h-3" />} required>Question Title</FieldLabel>
            <SI
              type="text"
              value={q.title}
              onChange={e => updateQ('title', e.target.value)}
              placeholder="e.g., Two Sum, Reverse Linked List"
            />
          </div>

          {/* Description */}
          <div>
            <FieldLabel required>Problem Description</FieldLabel>
            <STA
              value={q.description}
              onChange={e => updateQ('description', e.target.value)}
              placeholder="Describe the coding problem in detail — what the function should do, input parameters, and expected output…"
              rows={4}
            />
          </div>

          {/* Sample I/O */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
            <div>
              <FieldLabel required>Sample Input</FieldLabel>
              <STA
                value={q.sampleInput}
                onChange={e => updateQ('sampleInput', e.target.value)}
                placeholder={"[2, 7, 11, 15]\ntarget = 9"}
                rows={3}
                className="font-mono text-xs"
              />
            </div>
            <div>
              <FieldLabel required>Sample Output</FieldLabel>
              <STA
                value={q.sampleOutput}
                onChange={e => updateQ('sampleOutput', e.target.value)}
                placeholder={"[0, 1]"}
                rows={3}
                className="font-mono text-xs"
              />
            </div>
          </div>

          {/* Constraints */}
          <div>
            <FieldLabel>Constraints <span className="text-slate-300 dark:text-slate-600 font-normal normal-case tracking-normal">(optional)</span></FieldLabel>
            <STA
              value={q.constraints}
              onChange={e => updateQ('constraints', e.target.value)}
              placeholder={"- 2 ≤ nums.length ≤ 10^4\n- -10^9 ≤ nums[i] ≤ 10^9"}
              rows={3}
              className="font-mono text-xs"
            />
          </div>
        </div>
      </Panel>

      {/* ── Hidden test cases ── */}
      <Panel>
        <div className="flex items-center justify-between mb-5">
          <SectionHeader
            icon={<TestTube2 className="w-4 h-4" />}
            title="Hidden Test Cases"
            subtitle="Used to evaluate student submissions — not visible to students"
          />
          <button
            type="button"
            onClick={addTC}
            className="flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-bold
              border border-[#9333ea]/30 text-[#9333ea] bg-[#9333ea]/5 dark:bg-[#9333ea]/10
              hover:bg-[#9333ea] hover:text-white transition-all duration-200"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Test Case
          </button>
        </div>

        <div className="space-y-3">
          {q.testCases.map((tc, ti) => (
            <div key={ti} className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-800/40">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Test Case {ti + 1}
                </span>
                {q.testCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTC(ti)}
                    className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-semibold
                      text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent
                      hover:border-red-200 dark:hover:border-red-800 transition-all duration-200"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
                <div>
                  <FieldLabel>Input</FieldLabel>
                  <STA
                    value={tc.input}
                    onChange={e => updateTC(ti, 'input', e.target.value)}
                    placeholder="Test input…"
                    rows={3}
                    className="font-mono text-xs"
                  />
                </div>
                <div>
                  <FieldLabel>Expected Output</FieldLabel>
                  <STA
                    value={tc.expectedOutput}
                    onChange={e => updateTC(ti, 'expectedOutput', e.target.value)}
                    placeholder="Expected output…"
                    rows={3}
                    className="font-mono text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIdx === 0}
          className={`flex items-center gap-1.5 h-10 px-5 rounded-xl text-sm font-semibold border transition-all duration-200
            ${currentIdx === 0
              ? 'border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 cursor-not-allowed'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'
            }`}
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {currentIdx < questions.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 h-10 px-6 rounded-xl text-sm font-bold
              bg-[#9333ea] hover:bg-[#7e22ce] text-white shadow-sm shadow-[#9333ea]/25
              hover:shadow-[#9333ea]/40 hover:-translate-y-px transition-all duration-200"
          >
            Next Question <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm
              ${isSubmitting
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25 hover:-translate-y-px'
              }`}
          >
            {isSubmitting ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating…</>
            ) : (
              <><CheckCircle2 className="w-4 h-4" /> Submit Assignment</>
            )}
          </button>
        )}
      </div>

      {/* Start Time Error Modal */}
      <Dialog open={showStartTimeModal} onOpenChange={setShowStartTimeModal}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertCircle className="w-5 h-5" />
              Start Time Passed
            </DialogTitle>
            <DialogDescription className="pt-2 text-slate-600">
              The selected start time has already passed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowStartTimeModal(false)
                setStep('setup')
              }}
              className="w-full sm:w-auto"
            >
              Update Start Time
            </Button>
            <Button
              onClick={handleStartImmediately}
              className="w-full sm:w-auto bg-[#9333ea] hover:bg-[#7e22ce] text-white"
            >
              Start Immediately
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


    </div>
  )
}

export default CodingInterviewForm
