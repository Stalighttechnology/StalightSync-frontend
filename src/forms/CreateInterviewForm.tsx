"use client";

import React, { useState, useEffect } from 'react'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import Loader from '@/components/ui/loader'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/hooks/react-query/keys'
import { authenticatedFetch, getCurrentUser } from '@/lib/api'
import {
  Clock, Calendar, Layers, Cpu, BarChart2,
  Hash, FileText, RefreshCw, Users, CheckSquare, Timer, AlertCircle, Mic, ArrowLeft,
  Trophy, Sparkles, Check, Save, ArrowRight
} from 'lucide-react'

/* ─── Field wrapper ──────────────────────────────────────────── */
/* ─── Field wrapper ──────────────────────────────────────────── */
const Field: React.FC<{
  label: string
  hint?: string
  error?: string
  icon?: React.ReactNode
  required?: boolean
  children: React.ReactNode
}> = ({ label, hint, error, icon, required, children }) => (
  <div className="flex flex-col gap-2">
    <label className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-450 dark:text-slate-400">
      {icon && <span className="text-[#9333ea] dark:text-purple-400">{icon}</span>}
      {label}
      {required && <span className="text-red-500 ml-0.5 font-bold">*</span>}
    </label>
    {children}
    {hint && !error && (
      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">{hint}</p>
    )}
    {error && (
      <p className="flex items-center gap-1.5 text-[11px] text-red-500 font-semibold mt-0.5">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
        {error}
      </p>
    )}
  </div>
)

/* ─── Styled input ───────────────────────────────────────────── */
const StyledInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }> = ({
  hasError, className = '', ...props
}) => (
  <input
    {...props}
    className={`
      w-full h-11 px-4 rounded-xl text-sm font-semibold
      bg-white dark:bg-zinc-900/60
      border transition-all duration-200 outline-none
      text-slate-800 dark:text-slate-100
      placeholder:text-slate-350 dark:placeholder:text-slate-600 shadow-2xs
      focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea]
      ${hasError
        ? 'border-red-400 dark:border-red-500 bg-red-50/40 dark:bg-red-950/20'
        : 'border-slate-200 dark:border-zinc-800/80 hover:border-slate-300 dark:hover:border-zinc-700'
      }
      ${className}
    `}
  />
)

/* ─── Styled select trigger ──────────────────────────────────── */
const selectCls = `
  w-full h-11 px-4 rounded-xl text-sm font-semibold text-left
  bg-white dark:bg-zinc-900/60
  border border-slate-200 dark:border-zinc-800/80
  text-slate-800 dark:text-slate-200 shadow-2xs
  hover:border-slate-300 dark:hover:border-zinc-700
  focus:ring-2 focus:ring-[#9333ea]/20 focus:border-[#9333ea]
  transition-all duration-200 cursor-pointer
`

/* ─── Toggle chip ────────────────────────────────────────────── */
const ToggleChip: React.FC<{
  id: string
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}> = ({ id, label, checked, onChange }) => (
  <label
    htmlFor={id}
    className={`
      flex items-center gap-3 px-4.5 py-3 rounded-xl border cursor-pointer
      text-sm font-semibold transition-all duration-250 select-none shadow-2xs
      ${checked
        ? 'bg-[#9333ea]/5 dark:bg-[#9333ea]/15 border-[#9333ea]/50 text-[#9333ea] dark:text-[#a855f7]'
        : 'bg-white dark:bg-zinc-900/40 border-slate-200/60 dark:border-zinc-800/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-zinc-700'
      }
    `}
  >
    <div
      className={`
        relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200
        ${checked ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-700'}
      `}
    >
      <div
        className={`
          absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-250
          ${checked ? 'translate-x-4.5' : 'translate-x-0.5'}
        `}
      />
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only"
      />
    </div>
    {label}
  </label>
)

/* ─── Section header ─────────────────────────────────────────── */
const SectionHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle: string }> = ({
  icon, title, subtitle,
}) => (
  <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-slate-100 dark:border-zinc-800/80">
    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-100/50 dark:border-purple-900/30 flex items-center justify-center flex-shrink-0">
      <span className="text-[#9333ea] dark:text-purple-400">{icon}</span>
    </div>
    <div>
      <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">{title}</h3>
      <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-0.5">{subtitle}</p>
    </div>
  </div>
)

/* ─── Panel wrapper ──────────────────────────────────────────── */
const Panel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-zinc-900/60 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800/85 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 ${className}`}>
    {children}
  </div>
)

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
const CreateInterviewForm = ({ interviewType = 'Live Voice Interview', onBack }: { interviewType?: string; onBack?: () => void }) => {
  const queryClient = useQueryClient()
  const [isPending, setIsPending] = useState(false)
  const [step, setStep] = useState(1)

  /* ── Interview config ── */
  const [type,             setType]             = useState('Technical')
  const [techStack,        setTechStack]        = useState('')
  const [experience,       setExperience]       = useState('0-1 years')
  const [difficulty,       setDifficulty]       = useState('Easy')
  const [numQuestions,     setNumQuestions]     = useState('5')
  const [interviewTitle,   setInterviewTitle]   = useState('')

  /* ── AI Voice specific ── */
  const [jobRole,          setJobRole]          = useState('')
  const [skills,           setSkills]           = useState('')
  const [recordingEnabled, setRecordingEnabled] = useState(true)
  const [transcriptEnabled,setTranscriptEnabled]= useState(true)
  const [techPercent,      setTechPercent]      = useState('60')
  const [behavPercent,     setBehavPercent]     = useState('20')
  const [hrPercent,        setHrPercent]        = useState('20')
  const [generationMode,   setGenerationMode]   = useState('standard')

  /* ── Scheduling ── */
  const [startDate,        setStartDate]        = useState('')
  const [endDate,          setEndDate]          = useState('')
  const [duration,         setDuration]         = useState('30')
  const [allowLateEntry,   setAllowLateEntry]   = useState('allow')
  const [recurring,        setRecurring]        = useState('none')
  const [accessTiming,     setAccessTiming]     = useState('window')
  const [autoSubmit,       setAutoSubmit]       = useState(true)
  const [showCountdown,    setShowCountdown]    = useState(true)

  /* ── Validation ── */
  const [errors, setErrors] = useState<Record<string, string>>({})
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

  const [minDateTime, setMinDateTime] = useState('')

  useEffect(() => {
    const tick = () => {
      const now  = new Date()
      const pad  = (n: number) => String(n).padStart(2, '0')
      setMinDateTime(
        `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
      )

      setErrors(prev => {
        const next = { ...prev }
        if (startDate) {
          const s = new Date(startDate); const n2 = new Date(); n2.setSeconds(0, 0); s.setSeconds(0, 0)
          if (s < n2)         next.startDate = 'Start date/time cannot be in the past.'
          else                delete next.startDate
        }
        if (startDate && endDate) {
          if (new Date(endDate) <= new Date(startDate)) next.endDate = 'End date must be after start date.'
          else                                          delete next.endDate
        }
        return next
      })
    }
    tick()
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [startDate, endDate])

  const validate = (): boolean => {
    const e: Record<string, string> = {}
    if (!techStack.trim())          e.techStack     = 'Tech stack is required.'
    if (!interviewTitle.trim())     e.title         = 'Interview title is required.'
    if (startDate) {
      const s = new Date(startDate); const now = new Date(); now.setMinutes(now.getMinutes() - 2)
      if (s < now)                  e.startDate     = 'Start date/time cannot be in the past.'
    }
    if (startDate && endDate && new Date(endDate) <= new Date(startDate))
                                    e.endDate       = 'End date must be after start date.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please fix the errors before submitting.')
      return
    }

    setIsPending(true)
    try {
      const currentUser = await getCurrentUser()
      const payload = {
        name:               interviewTitle,
        type,
        techStack,
        experience,
        difficultyLevel:    difficulty,
        noOfQuestions:      parseInt(numQuestions, 10),
        interviewType,
        jobRole:            interviewType === 'Live Voice Interview' ? jobRole : undefined,
        skills:             interviewType === 'Live Voice Interview' ? skills.split(',').map(s => s.trim()).filter(Boolean) : undefined,
        recordingEnabled:   interviewType === 'Live Voice Interview' ? recordingEnabled : undefined,
        transcriptEnabled:  interviewType === 'Live Voice Interview' ? transcriptEnabled : undefined,
        questionDistribution: interviewType === 'Live Voice Interview' ? {
          technical: parseInt(techPercent, 10) || 0,
          behavioral: parseInt(behavPercent, 10) || 0,
          hr: parseInt(hrPercent, 10) || 0
        } : undefined,
        generationMode:     interviewType === 'Live Voice Interview' ? generationMode : undefined,
        userId:             currentUser?.id ? String(currentUser.id) : undefined,
        startDate:          startDate ? new Date(startDate).toISOString() : null,
        endDate:            endDate   ? new Date(endDate).toISOString()   : null,
        duration:           parseInt(duration, 10),
        timeLimitPerQuestion: 0,
        autoSubmit,
        allowLateEntry,
        recurring,
        candidateAccessTiming: accessTiming,
        showCountdown,
        is_public:          isPublic,
        proctoring_enabled: proctoringEnabled,
        assigned_student_ids: selectedStudents,
        assigned_batch_ids: selectedBatches,
      }

      const res = await authenticatedFetch('interview/gemini/', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to create interview' }))
        throw new Error(err.error || 'Failed to create interview')
      }

      toast.success('Interview created successfully!', {
        duration: 3000,
        position: 'top-right',
        style: { background: '#f0fdf4', color: '#166534', borderRadius: '12px', fontSize: '14px' },
      })
      queryClient.refetchQueries({ queryKey: [QueryKeys.fetch_interview] })

      /* reset */
      setType('Technical'); setTechStack(''); setExperience('0-1 years')
      setDifficulty('Easy'); setNumQuestions('5'); setInterviewTitle('')
      setJobRole(''); setSkills('')
      setStartDate(''); setEndDate(''); setDuration('30')
      setAllowLateEntry('allow'); setRecurring('none'); setAccessTiming('window')
      setAutoSubmit(true); setShowCountdown(true); setErrors({})
      setIsPublic(false); setProctoringEnabled(false)
      setSelectedBatches([]); setSelectedStudents([])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'An error occurred. Please try again.')
    } finally {
      setIsPending(false)
    }
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6" noValidate>
      <input type="hidden" value={interviewType} />

      {/* ── Section title & Step Indicator ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-5 border-b border-slate-200/60 dark:border-zinc-800/80 mb-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Customize your interview
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Configure the interview format, difficulty, and scheduling settings below.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-6">
          {/* Step Indicator Tracker */}
          <div className="flex items-center gap-3.5 bg-slate-50 dark:bg-zinc-900/40 p-2 px-3 rounded-2xl border border-slate-100 dark:border-zinc-800/60">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4].map(s => (
                <div
                  key={s}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all duration-200
                    ${step === s 
                      ? 'bg-[#9333ea] text-white ring-4 ring-purple-100 dark:ring-purple-950/40' 
                      : step > s 
                        ? 'bg-[#9333ea]/15 text-[#9333ea] dark:text-purple-400' 
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    }`}
                >
                  {s}
                </div>
              ))}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">Step {step} of 4</span>
          </div>

          {onBack && (
            <Button
              type="button"
              onClick={onBack}
              variant="outline"
              className="h-10 px-4 rounded-xl text-xs font-bold border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-350 hover:bg-purple-50 dark:hover:bg-purple-950/20 hover:text-[#9333ea] dark:hover:text-purple-400 transition-all gap-1.5 bg-white dark:bg-zinc-900/60 shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Formats
            </Button>
          )}
        </div>
      </div>

      {/* ── 2-Column Main Content Layout ── */}
      <div className="flex flex-col xl:flex-row gap-6 w-full items-start">
        
        {/* Left Column: Form Steps (2/3 width) */}
        <div className="flex-1 space-y-6 w-full xl:max-w-[70%]">
          
          {/* STEP 1: Interview Configuration */}
          {step === 1 && (
            <Panel className="animate-in fade-in duration-300">
              <SectionHeader
                icon={<Layers className="w-4 h-4" />}
                title="Interview Configuration"
                subtitle="Define the interview type, stack, and difficulty"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                {/* Interview Type */}
                <Field label="Interview Type" icon={<Cpu className="w-3 h-3" />} required>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {['Technical', 'Behavioral', 'System Design', 'Mixed'].map(o => (
                          <SelectItem key={o} value={o}>{o}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Tech Stack */}
                <Field
                  label="Tech Stack / Focus Area"
                  icon={<Cpu className="w-3 h-3" />}
                  required
                  error={errors.techStack}
                  hint="e.g., React, Node.js, System Design"
                >
                  <StyledInput
                    type="text"
                    value={techStack}
                    onChange={e => { setTechStack(e.target.value); if (e.target.value.trim()) setErrors(p => { const n = {...p}; delete n.techStack; return n }) }}
                    placeholder="Enter tech stack or focus area"
                    hasError={!!errors.techStack}
                  />
                </Field>

                {/* Experience */}
                <Field label="Years of Experience" icon={<BarChart2 className="w-3 h-3" />} required>
                  <Select value={experience} onValueChange={setExperience}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {['0-1 years', '1-3 years', '3-5 years', '5-8 years', '8+ years'].map(o => (
                          <SelectItem key={o} value={o}>{o}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Difficulty */}
                <Field label="Difficulty Level" icon={<BarChart2 className="w-3 h-3" />} required>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {['Easy', 'Medium', 'Hard'].map(o => (
                          <SelectItem key={o} value={o}>{o}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Number of questions */}
                <Field label="Number of Questions" icon={<Hash className="w-3 h-3" />} required hint="Select the total number of questions">
                  <Select value={numQuestions} onValueChange={setNumQuestions}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {['5', '8', '10', '15'].map(o => (
                          <SelectItem key={o} value={o}>{o} Questions</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Interview title */}
                <Field
                  label="Interview Title"
                  icon={<FileText className="w-3 h-3" />}
                  required
                  hint="A unique name to identify this assessment"
                  error={errors.title}
                >
                  <StyledInput
                    type="text"
                    value={interviewTitle}
                    onChange={e => { setInterviewTitle(e.target.value); if (e.target.value.trim()) setErrors(p => { const n = {...p}; delete n.title; return n }) }}
                    placeholder="e.g., Google Frontend Tech Interview"
                    hasError={!!errors.title}
                  />
                </Field>
              </div>
            </Panel>
          )}

          {/* STEP 2: AI Voice Settings */}
          {step === 2 && (
            <Panel className="animate-in fade-in duration-300">
              <SectionHeader
                icon={<Mic className="w-4 h-4" />}
                title="AI Voice Interview Settings"
                subtitle="Configure the AI persona and specific role expectations"
              />
              
              {interviewType === 'Live Voice Interview' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                    <Field label="Target Job Role" icon={<FileText className="w-3 h-3" />} required error={!jobRole.trim() && hasErrors ? 'Job Role is required for AI Voice Interview' : ''}>
                      <StyledInput
                        type="text"
                        value={jobRole}
                        onChange={e => setJobRole(e.target.value)}
                        placeholder="e.g., Senior React Developer"
                      />
                    </Field>

                    <Field label="Required Skills" icon={<Cpu className="w-3 h-3" />} hint="Comma separated list of skills to test">
                      <StyledInput
                        type="text"
                        value={skills}
                        onChange={e => setSkills(e.target.value)}
                        placeholder="e.g., React, TypeScript, System Design"
                      />
                    </Field>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 block mb-3">Question Distribution (%)</label>
                    <div className="grid grid-cols-3 gap-4">
                      <Field label="Technical">
                        <StyledInput
                          type="number"
                          value={techPercent}
                          onChange={e => setTechPercent(e.target.value)}
                          placeholder="60"
                          min="0" max="100"
                        />
                      </Field>
                      <Field label="Behavioral">
                        <StyledInput
                          type="number"
                          value={behavPercent}
                          onChange={e => setBehavPercent(e.target.value)}
                          placeholder="20"
                          min="0" max="100"
                        />
                      </Field>
                      <Field label="HR">
                        <StyledInput
                          type="number"
                          value={hrPercent}
                          onChange={e => setHrPercent(e.target.value)}
                          placeholder="20"
                          min="0" max="100"
                        />
                      </Field>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 block mb-3">Question Generation Mode</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div
                        className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${generationMode === 'standard' ? 'border-[#9333ea] bg-[#9333ea]/5' : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'}`}
                        onClick={() => setGenerationMode('standard')}
                      >
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">Standard Mode <span className="text-[9px] bg-[#9333ea] text-white px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Recommended</span></h4>
                        <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 leading-relaxed">Generate all questions once during interview creation. Scalable and fast.</p>
                      </div>
                      <div
                        className={`p-4 border-2 rounded-2xl cursor-pointer transition-all ${generationMode === 'dynamic' ? 'border-[#9333ea] bg-[#9333ea]/5' : 'border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700'}`}
                        onClick={() => setGenerationMode('dynamic')}
                      >
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Dynamic AI Mode</h4>
                        <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 leading-relaxed">Generate follow-up questions dynamically during the interview. High AI token usage.</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap gap-3">
                    <ToggleChip
                      id="recordingEnabled"
                      label="Enable Audio Recording"
                      checked={recordingEnabled}
                      onChange={setRecordingEnabled}
                    />
                    <ToggleChip
                      id="transcriptEnabled"
                      label="Enable Transcript Generation"
                      checked={transcriptEnabled}
                      onChange={setTranscriptEnabled}
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-zinc-800/60 flex items-center justify-center mx-auto text-slate-400">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
                    AI Voice customization settings are only applicable for Live Voice Interview formats. You may proceed to the next step.
                  </p>
                </div>
              )}
            </Panel>
          )}

          {/* STEP 3: Timing & Scheduling */}
          {step === 3 && (
            <Panel className="animate-in fade-in duration-300">
              <SectionHeader
                icon={<Clock className="w-4 h-4" />}
                title="Timing &amp; Scheduling"
                subtitle="Set the interview window, duration, and access rules"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                {/* Start Date */}
                <Field
                  label="Start Date &amp; Time"
                  icon={<Calendar className="w-3 h-3" />}
                  hint="Leave blank for no scheduled start"
                  error={errors.startDate}
                >
                  <DateTimePicker
                    value={startDate}
                    min={minDateTime}
                    onChange={setStartDate}
                    hasError={!!errors.startDate}
                  />
                </Field>

                {/* End Date */}
                <Field
                  label="End Date &amp; Time"
                  icon={<Calendar className="w-3 h-3" />}
                  hint="Deadline by which students must finish"
                  error={errors.endDate}
                >
                  <DateTimePicker
                    value={endDate}
                    min={startDate || minDateTime}
                    onChange={setEndDate}
                    hasError={!!errors.endDate}
                  />
                </Field>

                {/* Duration */}
                <Field label="Interview Duration" icon={<Timer className="w-3 h-3" />} required>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {[
                          { v: '15',  l: '15 Minutes' },
                          { v: '30',  l: '30 Minutes' },
                          { v: '45',  l: '45 Minutes' },
                          { v: '60',  l: '1 Hour' },
                          { v: '90',  l: '1 Hour 30 Min' },
                          { v: '120', l: '2 Hours' },
                        ].map(({ v, l }) => (
                          <SelectItem key={v} value={v}>{l}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Late Entry Policy */}
                <Field label="Late Entry Policy" icon={<Users className="w-3 h-3" />}>
                  <Select value={allowLateEntry} onValueChange={setAllowLateEntry}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="allow">Allow Late Entry (anytime in window)</SelectItem>
                        <SelectItem value="restrict">Restrict (must start within 10 min)</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Recurring */}
                <Field label="Recurring Schedule" icon={<RefreshCw className="w-3 h-3" />}>
                  <Select value={recurring} onValueChange={setRecurring}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="none">One-time / Not Recurring</SelectItem>
                        <SelectItem value="daily">Daily Assessment</SelectItem>
                        <SelectItem value="weekly">Weekly Assessment</SelectItem>
                        <SelectItem value="monthly">Monthly Assessment</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>

                {/* Candidate Access */}
                <Field label="Candidate Access Window" icon={<Users className="w-3 h-3" />}>
                  <Select value={accessTiming} onValueChange={setAccessTiming}>
                    <SelectTrigger className={selectCls}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="window">Only during scheduled time window</SelectItem>
                        <SelectItem value="always">Always accessible once created</SelectItem>
                        <SelectItem value="10min">Allow entry 10 minutes early</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              {/* Toggle chips */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap gap-3">
                <ToggleChip
                  id="autoSubmit"
                  label="Auto-submit when time ends"
                  checked={autoSubmit}
                  onChange={setAutoSubmit}
                />
                <ToggleChip
                  id="showCountdown"
                  label="Show countdown before interview"
                  checked={showCountdown}
                  onChange={setShowCountdown}
                />
              </div>
            </Panel>
          )}

          {/* STEP 4: Proctoring & Mode Settings */}
          {step === 4 && (
            <Panel className="animate-in fade-in duration-300">
              <SectionHeader
                icon={<Users className="w-4 h-4" />}
                title="Proctoring &amp; Mode Settings"
                subtitle="Configure interview accessibility and security checks"
              />

              <div className="space-y-6">
                {/* Mode Select */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-450 dark:text-slate-500 mb-3">
                    Interview Accessibility Mode
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPublic(false)}
                      className={`flex flex-col items-start p-4.5 rounded-2xl border-2 text-left transition-all duration-200 ${!isPublic ? 'border-purple-600 bg-purple-50/40 dark:bg-purple-950/20' : 'border-slate-200/60 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 hover:border-slate-300 dark:hover:border-zinc-700'}`}
                    >
                      <span className="text-sm font-bold text-slate-800 dark:text-white">Private Interview</span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 leading-normal">Assign only to selected students or batches.</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPublic(true)}
                      className={`flex flex-col items-start p-4.5 rounded-2xl border-2 text-left transition-all duration-200 ${isPublic ? 'border-purple-600 bg-purple-50/40 dark:bg-purple-950/20' : 'border-slate-200/60 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 hover:border-slate-300 dark:hover:border-zinc-700'}`}
                    >
                      <span className="text-sm font-bold text-slate-800 dark:text-white">Public Interview</span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 leading-normal">Any registered student on the platform can view and enroll.</span>
                    </button>
                  </div>
                </div>

                {/* Target Selectors (Private only) */}
                {!isPublic && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-in fade-in duration-200">
                    {/* Batches Selection */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-450 dark:text-slate-500">
                        Assign to Batches
                      </label>
                      <div className="border border-slate-200/60 dark:border-zinc-800/80 rounded-2xl p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50/30 dark:bg-zinc-950/25">
                        {availableBatches.length === 0 ? (
                          <p className="text-xs text-slate-450 dark:text-slate-500 py-2 text-center">No batches found</p>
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
                                  className="rounded border-slate-300 text-[#9333ea] focus:ring-[#9333ea]/20"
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
                      <label className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-450 dark:text-slate-500">
                        Assign to Specific Students
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search students by name or email..."
                          value={studentSearch}
                          onChange={e => setStudentSearch(e.target.value)}
                          className="w-full h-9 px-3 mb-2 rounded-xl text-xs bg-slate-50 dark:bg-zinc-950/20 border border-slate-200 dark:border-zinc-800/80 outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:border-[#9333ea]"
                        />
                      </div>
                      <div className="border border-slate-200/60 dark:border-zinc-800/80 rounded-2xl p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50/30 dark:bg-zinc-950/25">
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
                                  className="rounded border-slate-300 text-[#9333ea] focus:ring-[#9333ea]/20"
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
                  <label className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none ${proctoringEnabled ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}>
                    <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${proctoringEnabled ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${proctoringEnabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                      <input type="checkbox" checked={proctoringEnabled} onChange={e => setProctoringEnabled(e.target.checked)} className="sr-only" />
                    </div>
                    <div>
                      <span className="block font-bold text-slate-800 dark:text-slate-200">Enable Basic Proctoring</span>
                      <span className="block text-[11px] text-slate-400 dark:text-slate-550 font-normal mt-0.5">Require camera and microphone permission check before student can start.</span>
                    </div>
                  </label>
                </div>
              </div>
            </Panel>
          )}

          {/* ── Tip Banner Callout ── */}
          <div className="flex items-center gap-3 p-4.5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100/30 dark:border-purple-900/30 text-[#9333ea] dark:text-purple-400 text-xs sm:text-sm font-semibold shadow-2xs">
            <Sparkles className="w-5 h-5 flex-shrink-0" />
            <p className="leading-snug">
              {step === 1 && "Tip: You can customize questions, duration, and AI interviewer settings in the next steps."}
              {step === 2 && "Tip: Set realistic HR/Technical percentage splits to ensure candidates are tested on all fronts."}
              {step === 3 && "Tip: Ensure the access window allows late entry if candidates have scheduling issues."}
              {step === 4 && "Tip: Turn on proctoring to track browser-switching, copy-paste block, and camera checks."}
            </p>
          </div>

          {/* ── Global error banner ── */}
          {hasErrors && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium">
                Please resolve the highlighted errors before submitting.
              </p>
            </div>
          )}

          {/* ── Navigation Button Actions ── */}
          <div className="flex items-center justify-between pt-4 gap-4">
            {step > 1 ? (
              <Button
                type="button"
                onClick={() => setStep(step - 1)}
                variant="outline"
                className="h-11 px-5 rounded-xl text-xs font-bold border-slate-200 dark:border-zinc-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all bg-transparent"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
              </Button>
            ) : <div />}

            <div className="flex items-center gap-3">
              <Button
                type="button"
                onClick={() => {
                  toast.success("Draft saved successfully.");
                }}
                variant="outline"
                className="h-11 px-5 rounded-xl text-xs font-bold border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-purple-650 transition-all bg-white dark:bg-zinc-900 shadow-sm"
              >
                <Save className="w-4 h-4 mr-1.5" /> Save as Draft
              </Button>

              {step < 4 ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (step === 1 && !techStack.trim()) {
                      setErrors(p => ({ ...p, techStack: 'Tech stack is required.' }))
                      return
                    }
                    if (step === 1 && !interviewTitle.trim()) {
                      setErrors(p => ({ ...p, title: 'Interview title is required.' }))
                      return
                    }
                    setStep(step + 1)
                  }}
                  className="bg-[#9333ea] hover:bg-[#7e22ce] text-white font-bold h-11 px-6 rounded-xl shadow-md shadow-purple-500/10 transition-all duration-200 flex items-center gap-1.5"
                >
                  Save &amp; Continue <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isPending || hasErrors}
                  className={`bg-[#9333ea] hover:bg-[#7e22ce] text-white font-bold h-11 px-6 rounded-xl shadow-md shadow-purple-500/10 transition-all duration-200 flex items-center gap-1.5 ${isPending || hasErrors ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isPending ? "Creating Interview..." : "Create Interview"} <Check className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Summary Sidebar (1/3 width) */}
        <div className="w-full xl:w-[30%] space-y-6 flex-shrink-0">
          
          {/* Card 1: Interview Summary Preview */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800/85 rounded-3xl p-5 shadow-sm space-y-5">
            <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100 dark:border-zinc-800/80">
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center text-[#9333ea] dark:text-purple-400">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">Interview Summary</h3>
                <p className="text-[11px] text-slate-450 dark:text-slate-500 font-semibold">Live preview of your interview</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {[
                { label: "Interview Type", val: type, isBadge: true, theme: "purple" },
                { label: "Tech Stack / Focus", val: techStack || "Not specified", isGray: !techStack },
                { label: "Experience", val: experience, isBadge: true, theme: "blue" },
                { label: "Difficulty", val: difficulty, isBadge: true, theme: "emerald" },
                { label: "Total Questions", val: `${numQuestions} Questions`, isBadge: true, theme: "orange" },
                { label: "Est. Duration", val: `~ ${parseInt(numQuestions) * 3} mins`, isBadge: true, theme: "purple" },
                { label: "Interview Title", val: interviewTitle || "Not specified", isGray: !interviewTitle },
              ].map(({ label, val, isBadge, theme, isGray }) => {
                const colors: Record<string, string> = {
                  purple: "bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300",
                  blue: "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300",
                  emerald: "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
                  orange: "bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300"
                };
                return (
                  <div key={label} className="flex items-center justify-between gap-4 text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">{label}</span>
                    {isBadge ? (
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wide ${colors[theme] || colors.purple}`}>
                        {val}
                      </span>
                    ) : (
                      <span className={`text-right truncate max-w-[150px] ${isGray ? 'text-slate-400 font-normal italic' : 'text-slate-800 dark:text-slate-200'}`}>
                        {val}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-start gap-2.5 text-[11px] text-purple-700 dark:text-purple-400 bg-purple-50/20 dark:bg-purple-950/15 p-3 rounded-2xl">
              <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p className="font-semibold leading-relaxed">
                Well configured interviews lead to better candidate insights.
              </p>
            </div>
          </div>

          {/* Card 2: AI Powered Features List */}
          <div className="bg-white dark:bg-zinc-900/60 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800/85 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center text-[#9333ea] dark:text-purple-400">
                <Cpu className="w-4 h-4 animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">AI Powered Interviews</h3>
                <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold leading-tight mt-0.5">Adapts dynamically &amp; evaluates in real-time</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {[
                "Smart follow-up questions",
                "Real-time evaluation",
                "Detailed performance insights",
              ].map(f => (
                <div key={f} className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                  </div>
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </form>
  )
}

export default CreateInterviewForm
