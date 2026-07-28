"use client";

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import { ChevronLeft, ChevronRight, CheckCircle, Sparkles, Loader2, Clock, Layers, FileText, Hash, BarChart2, Calendar, Timer, Users, RefreshCw, ArrowLeft, CheckCircle2, List, Trash2 } from 'lucide-react'
import { authenticatedFetch } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/hooks/react-query/keys'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { AssessmentTemplateSelector, AssessmentTemplate } from '@/components/shared/AssessmentTemplateSelector'

interface AptitudeQuestion {
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
  }
  correctAnswer: string
  explanation?: string
}

const AptitudeInterviewForm = ({ onBack }: { onBack?: () => void }) => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<'setup' | 'questions'>('setup')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)


  const [assignmentName, setAssignmentName] = useState('')
  const [numQuestions, setNumQuestions] = useState('5')
  const [difficultyLevel, setDifficultyLevel] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')

  const [questions, setQuestions] = useState<AptitudeQuestion[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showStartTimeModal, setShowStartTimeModal] = useState(false)

  // Timing & Scheduling Settings
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [duration, setDuration] = useState('30')
  const [autoSubmit, setAutoSubmit] = useState(true)
  const [allowLateEntry, setAllowLateEntry] = useState('allow')
  const [recurring, setRecurring] = useState('none')
  const [candidateAccessTiming, setCandidateAccessTiming] = useState('window')
  const [showCountdown, setShowCountdown] = useState(true)
  const [shuffleQuestions, setShuffleQuestions] = useState(true)
  const [shuffleAptitudeOptions, setShuffleAptitudeOptions] = useState(true)

  const [dateError, setDateError] = useState<string>('')
  const [minDateTime, setMinDateTime] = useState<string>('')

  // Proctoring & Mode states
  const [isPublic, setIsPublic] = useState(false)
  const [proctoringEnabled, setProctoringEnabled] = useState(false)
  
  const [availableBatches, setAvailableBatches] = useState<{ id: string; name: string }[]>([])
  const [availableStudents, setAvailableStudents] = useState<{ id: string; name: string; email: string }[]>([])
  const [selectedBatches, setSelectedBatches] = useState<string[]>([])
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])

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
    const updateMinTimeAndValidate = () => {
      const now = new Date()
      // format for datetime-local: YYYY-MM-DDThh:mm
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const currentDateTimeStr = `${year}-${month}-${day}T${hours}:${minutes}`
      setMinDateTime(currentDateTimeStr)

      setDateError('')
      
      if (startDate) {
        const selectedStart = new Date(startDate)
        now.setSeconds(0, 0)
        selectedStart.setSeconds(0, 0)
        if (selectedStart < now) {
          setDateError('Start date/time cannot be in the past.')
          return
        }
      }

      if (startDate && endDate) {
        const start = new Date(startDate)
        const end = new Date(endDate)
        if (end <= start) {
          setDateError('End date/time must be after start date.')
          return
        }
      }
    }

    updateMinTimeAndValidate()
    const interval = setInterval(updateMinTimeAndValidate, 60000)
    return () => clearInterval(interval)
  }, [startDate, endDate])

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
      
      setDifficultyLevel(data.difficulty || 'Medium')
      setDuration(config.duration?.toString() || data.duration?.toString() || '30')
      setAutoSubmit(config.auto_submit ?? true)
      setShuffleQuestions(config.shuffle_questions ?? true)
      setShuffleAptitudeOptions(config.shuffle_aptitude_options ?? true)
      
      // Load questions
      let loadedQuestions = []
      try {
        if (data.questions) {
          const qData = typeof data.questions === 'string' ? JSON.parse(data.questions) : data.questions;
          const qArray = Array.isArray(qData) ? qData : qData.questions || []
          loadedQuestions = qArray.map((q: any) => {
            let parsedOptions = { A: '', B: '', C: '', D: '' };
            if (Array.isArray(q.options)) {
              parsedOptions = {
                A: q.options[0] || '',
                B: q.options[1] || '',
                C: q.options[2] || '',
                D: q.options[3] || ''
              };
            } else if (q.options) {
              parsedOptions = {
                A: q.options.A || '',
                B: q.options.B || '',
                C: q.options.C || '',
                D: q.options.D || ''
              };
            }
            return {
              question: q.question || '',
              options: parsedOptions,
              correctAnswer: q.correctAnswer || 'A',
              explanation: q.explanation || '',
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


  const handleSetup = () => {
    let missing = false;
    if (!assignmentName.trim()) missing = true;
    if (!numQuestions) missing = true;
    if (!difficultyLevel) missing = true;
    if (!duration) missing = true;
    if (!startDate) missing = true;
    if (!endDate) missing = true;

    if (missing || dateError) {
      toast.error('Please fill in all required fields.')
      return
    }

    const count = Math.min(50, Math.max(1, parseInt(numQuestions, 10) || 1))

    if (questions.length > 0) {
      if (count < questions.length) {
        if (!window.confirm(`Reducing question count will remove Questions ${count + 1}–${questions.length}. Continue?`)) {
          return;
        }
        setQuestions(prev => prev.slice(0, count));
      } else if (count > questions.length) {
        const needed = count - questions.length;
        const padding = Array.from({ length: needed }, () => ({
          question: '',
          options: { A: '', B: '', C: '', D: '' },
          correctAnswer: 'A',
        }));
        setQuestions(prev => [...prev, ...padding]);
      }
    } else {
      const initialQuestions: AptitudeQuestion[] = Array.from({ length: count }, () => ({
        question: '',
        options: { A: '', B: '', C: '', D: '' },
        correctAnswer: 'A',
      }))
      setQuestions(initialQuestions)
    }

    setStep('questions')
    if (currentQuestionIndex >= count) setCurrentQuestionIndex(count - 1 >= 0 ? count - 1 : 0)
  }

  // ========================
  // 🔥 AI GENERATION FEATURE
  // ========================
  const handleGenerateWithAI = async () => {
    if (!assignmentName.trim()) {
      toast.error('Please enter an assignment name first')
      return
    }

    setIsGenerating(true)
    
    try {
      const response = await authenticatedFetch('/ai/generate-questions/', {
        method: 'POST',
        body: JSON.stringify({
          assignmentName,
          count: parseInt(numQuestions, 10),
          difficulty: difficultyLevel,
          interviewType: 'Aptitude'
        }),
      })

      if (!response.ok) {
        // If server responded 401, show a clear session-expired message
        if (response.status === 401) {
          toast.error('Session expired — please sign in again')
          // Optionally: redirect to sign-in
          // window.location.href = '/auth/login'
          setIsGenerating(false)
          return
        }

        const errorData = await response.json().catch(() => ({} as any))
        throw new Error(errorData.error || 'Failed to generate questions')
      }

      const data = await response.json()
      console.debug('AI generate-questions response:', data)
      
      if (!data.questions || !Array.isArray(data.questions)) {
        throw new Error('Invalid response format')
      }

      // Transform AI response to match our form structure
      const generatedQuestions: AptitudeQuestion[] = data.questions.map((q: any) => {
        // Normalize options: AI may return an array, an object, or undefined
        let optsArray: string[] = []
        if (Array.isArray(q.options)) {
          optsArray = q.options
        } else if (q.options && typeof q.options === 'object') {
          // If it's an object with numeric keys or A/B keys, try to extract values
          optsArray = Object.values(q.options).map((v: any) => (typeof v === 'string' ? v : String(v)))
        }

        // Ensure we have at least 4 entries to avoid reading undefined indexes
        while (optsArray.length < 4) optsArray.push('')

        const optionsObj: AptitudeQuestion['options'] = {
          A: optsArray[0] || '',
          B: optsArray[1] || '',
          C: optsArray[2] || '',
          D: optsArray[3] || ''
        }

        // Normalize correctAnswer: could be an index (0..3) or letter
        let correct = 'A'
        if (typeof q.correctAnswer === 'string') {
          correct = q.correctAnswer.trim().toUpperCase().slice(0,1)
        } else if (typeof q.correctAnswer === 'number') {
          const map = ['A','B','C','D']
          correct = map[q.correctAnswer] || 'A'
        }

        return {
          question: q.question || '',
          options: optionsObj,
          correctAnswer: ['A','B','C','D'].includes(correct) ? correct : 'A'
        }
      })

      setQuestions(generatedQuestions)
      setStep('questions')
      setCurrentQuestionIndex(0)
      
      toast.success(`Successfully generated ${generatedQuestions.length} questions!`, {
        description: 'You can review and edit them before submitting.'
      })

    } catch (err: any) {
      console.error('AI Generation Error:', err)
      toast.error('Failed to generate questions', {
        description: err.message || 'Please try again or create questions manually.'
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const updateQuestion = (field: keyof AptitudeQuestion, value: any) => {
    const updated = [...questions]
    ;(updated[currentQuestionIndex] as any)[field] = value
    setQuestions(updated)
  }

  const updateOption = (key: keyof AptitudeQuestion['options'], value: string) => {
    const updated = [...questions]
    updated[currentQuestionIndex].options[key] = value
    setQuestions(updated)
  }

  const validateCurrentQuestion = () => {
    const q = questions[currentQuestionIndex]

    if (!q.question.trim()) {
      toast.error('Question is required')
      return false
    }

    const hasOptions = Object.values(q.options).some(opt => opt.trim())
    if (!hasOptions) {
      toast.error('At least one option required')
      return false
    }

    return true
  }

  const handleNext = () => {
    if (!validateCurrentQuestion()) return
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmit = async () => {
    if (!validateCurrentQuestion()) return

    if (startDate && !isNaN(Date.parse(startDate))) {
      const start = new Date(startDate)
      const now = new Date()
      now.setMinutes(now.getMinutes() - 2) // 2-min clock skew buffer
      if (start < now) {
        toast.error("Start date and time cannot be in the past.")
        return
      }
    }

    if (startDate && endDate && !isNaN(Date.parse(startDate)) && !isNaN(Date.parse(endDate))) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      if (end <= start) {
        toast.error("End date (deadline) must be after the start date.")
        return
      }
    }

    setIsSubmitting(true)

    try {
      const payload = {
        name: assignmentName,
        description: `Aptitude test with ${questions.length} questions`,
        difficultyLevel,
        interviewType: 'Aptitude Round',
        startDate: (startDate && !isNaN(Date.parse(startDate))) ? new Date(startDate).toISOString() : null,
        endDate: (endDate && !isNaN(Date.parse(endDate))) ? new Date(endDate).toISOString() : null,
        duration: parseInt(duration, 10),
        timeLimitPerQuestion: 0,
        autoSubmit: autoSubmit,
        allowLateEntry: allowLateEntry,
        recurring: recurring,
        candidateAccessTiming: candidateAccessTiming,
        showCountdown: showCountdown,
        shuffle_questions: shuffleQuestions,
        shuffle_aptitude_options: shuffleAptitudeOptions,
        is_public: isPublic,
        proctoring_enabled: proctoringEnabled,
        assigned_student_ids: selectedStudents,
        assigned_batch_ids: selectedBatches,
        questions: questions.map((q, index) => ({
          id: (index + 1).toString(),
          question: q.question,
          options: Object.values(q.options),
          correctAnswer: q.correctAnswer,
          difficulty: difficultyLevel,
          type: 'aptitude'
        }))
      }

      const response = await authenticatedFetch('interview/create/', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error('Failed')

      toast.success('Aptitude Interview Created')
      queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] })

      setStep('setup')
      setAssignmentName('')
      setNumQuestions('5')
      setDifficultyLevel('Medium')
      setQuestions([])
      setCurrentQuestionIndex(0)
      setStartDate('')
      setEndDate('')
      setDuration('30')
      setAutoSubmit(true)
      setAllowLateEntry('allow')
      setRecurring('none')
      setCandidateAccessTiming('window')
      setShowCountdown(true)
      setShuffleQuestions(true)
      setShuffleAptitudeOptions(true)
      setIsPublic(false)
      setProctoringEnabled(false)
      setSelectedBatches([])
      setSelectedStudents([])

    } catch (err) {
      toast.error('Error creating aptitude interview')
    } finally {
      setIsSubmitting(false)
    }
  }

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
              Configure your aptitude assessment details, then generate or add questions.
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
              <List className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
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
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-[#9333ea]/10 dark:bg-[#9333ea]/20 flex items-center justify-center flex-shrink-0">
              <span className="text-[#9333ea]"><Layers className="w-4 h-4" /></span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Assignment Configuration</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Name, question count, and difficulty</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Assignment Name */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><FileText className="w-3 h-3" /></span>
                Assignment Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={assignmentName}
                onChange={e => setAssignmentName(e.target.value)}
                placeholder="e.g., Logical Reasoning Test 1"
                className="w-full h-10 px-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-300 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea]"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Displayed to students in their dashboard
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
              {/* Num questions */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                  <span className="text-[#9333ea]"><Hash className="w-3 h-3" /></span>
                  Number of Questions <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={numQuestions}
                  onChange={e => {
                    let v = parseInt(e.target.value || '1', 10)
                    if (v > 50) { toast.error('Maximum 50 questions allowed'); v = 50 }
                    if (v < 1) v = 1
                    setNumQuestions(String(v))
                  }}
                  placeholder="1 – 50"
                  className="w-full h-10 px-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea]"
                />
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  You can create up to 50 aptitude questions
                </p>
              </div>

              {/* Difficulty */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                  <span className="text-[#9333ea]"><BarChart2 className="w-3 h-3" /></span>
                  Difficulty Level <span className="text-red-400">*</span>
                </label>
                <Select value={difficultyLevel} onValueChange={(v: 'Easy'|'Medium'|'Hard') => setDifficultyLevel(v)}>
                  <SelectTrigger className="w-full h-10 rounded-xl text-sm font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] transition-all duration-200">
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
              </div>
            </div>
          </div>
        </div>

        {/* ── Panel 2: Timing & Scheduling ── */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-[#9333ea]/10 dark:bg-[#9333ea]/20 flex items-center justify-center flex-shrink-0">
              <span className="text-[#9333ea]"><Clock className="w-4 h-4" /></span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Timing &amp; Scheduling</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Set the assessment window, duration, and access rules</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
            {/* Start Date */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><Calendar className="w-3 h-3" /></span> Start Date &amp; Time
              </label>
              <DateTimePicker
                value={startDate}
                min={minDateTime}
                onChange={setStartDate}
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Leave blank for no scheduled start</p>
            </div>

            {/* End Date */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><Calendar className="w-3 h-3" /></span> End Date &amp; Time
              </label>
              <DateTimePicker
                value={endDate}
                min={startDate || minDateTime}
                onChange={setEndDate}
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">Deadline by which students must finish</p>
            </div>

            {/* Duration */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><Timer className="w-3 h-3" /></span> Interview Duration <span className="text-red-400">*</span>
              </label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="w-full h-10 rounded-xl text-sm font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] transition-all duration-200">
                  <SelectValue />
                </SelectTrigger>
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
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><Users className="w-3 h-3" /></span> Late Entry Policy
              </label>
              <Select value={allowLateEntry} onValueChange={setAllowLateEntry}>
                <SelectTrigger className="w-full h-10 rounded-xl text-sm font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] transition-all duration-200">
                  <SelectValue />
                </SelectTrigger>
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
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><RefreshCw className="w-3 h-3" /></span> Recurring Schedule
              </label>
              <Select value={recurring} onValueChange={setRecurring}>
                <SelectTrigger className="w-full h-10 rounded-xl text-sm font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] transition-all duration-200">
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
            </div>

            {/* Access Window */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                <span className="text-[#9333ea]"><Users className="w-3 h-3" /></span> Candidate Access Window
              </label>
              <Select value={candidateAccessTiming} onValueChange={setCandidateAccessTiming}>
                <SelectTrigger className="w-full h-10 rounded-xl text-sm font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] transition-all duration-200">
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
            </div>
          </div>

          {/* Toggle chips */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap gap-3">
            <label className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none ${autoSubmit ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}>
              <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${autoSubmit ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${autoSubmit ? 'translate-x-4' : 'translate-x-0.5'}`} />
                <input type="checkbox" checked={autoSubmit} onChange={e => setAutoSubmit(e.target.checked)} className="sr-only" />
              </div>
              Auto-submit when time ends
            </label>
            <label className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none ${showCountdown ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}>
              <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${showCountdown ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${showCountdown ? 'translate-x-4' : 'translate-x-0.5'}`} />
                <input type="checkbox" checked={showCountdown} onChange={e => setShowCountdown(e.target.checked)} className="sr-only" />
              </div>
              Show countdown before interview
            </label>
            <label className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none ${shuffleQuestions ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}>
              <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${shuffleQuestions ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${shuffleQuestions ? 'translate-x-4' : 'translate-x-0.5'}`} />
                <input type="checkbox" checked={shuffleQuestions} onChange={e => setShuffleQuestions(e.target.checked)} className="sr-only" />
              </div>
              Shuffle Question Order
            </label>
            <label className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all duration-200 select-none ${shuffleAptitudeOptions ? 'bg-[#9333ea]/8 dark:bg-[#9333ea]/15 border-[#9333ea]/40 text-[#9333ea] dark:text-[#a855f7]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`}>
              <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${shuffleAptitudeOptions ? 'bg-[#9333ea]' : 'bg-slate-200 dark:bg-slate-600'}`}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${shuffleAptitudeOptions ? 'translate-x-4' : 'translate-x-0.5'}`} />
                <input type="checkbox" checked={shuffleAptitudeOptions} onChange={e => setShuffleAptitudeOptions(e.target.checked)} className="sr-only" />
              </div>
              Shuffle Option Order
            </label>
          </div>
        </div>

        {/* ── Panel 3: Proctoring & Mode Settings ── */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-[#9333ea]/10 dark:bg-[#9333ea]/20 flex items-center justify-center flex-shrink-0">
              <span className="text-[#9333ea]"><Users className="w-4 h-4" /></span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Proctoring &amp; Mode Settings</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Configure interview accessibility and security checks</p>
            </div>
          </div>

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
                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 bg-slate-50/50 dark:bg-slate-900/50">
                    {availableStudents.length === 0 ? (
                      <p className="text-xs text-slate-400 dark:text-slate-500 py-2 text-center">No assignable students found</p>
                    ) : (
                      availableStudents.map(student => {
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
                      })
                    )}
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
        </div>

        {/* Error banner */}
        {dateError && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-400">
            <span className="w-4 h-4 flex-shrink-0 mt-0.5 rounded-full border-2 border-current flex items-center justify-center text-[10px] font-bold">!</span>
            <p className="text-sm font-medium">{dateError}</p>
          </div>
        )}

        {/* CTA */}
        <div className="flex justify-end mt-6 border-t border-slate-200 dark:border-slate-700/60 pt-6 pb-20">
          
          <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSetup}
            disabled={!assignmentName.trim() || !!dateError}
            className={`flex items-center justify-center h-11 px-6 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm
              ${!assignmentName.trim() || !!dateError
                ? 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
          >
            Create Manually <ChevronRight className="w-4 h-4 ml-1.5" />
          </button>
          
          <button
            type="button"
            onClick={handleGenerateWithAI}
            disabled={isGenerating || !assignmentName.trim() || !!dateError}
            className={`flex items-center justify-center h-11 px-6 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm
              ${isGenerating || !assignmentName.trim() || !!dateError
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-purple-500/25 hover:shadow-purple-500/40 hover:-translate-y-px'
              }`}
          >
            {isGenerating ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="mr-2 h-4 w-4" /> Generate with AI</>
            )}
          </button>
        </div>

        {isGenerating && (
          <div className="flex justify-end">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              🤖 AI is generating {numQuestions} {difficultyLevel.toLowerCase()} level questions...
            </p>
          </div>
        )}
        </div>

        <AssessmentTemplateSelector
          isOpen={isTemplateSelectorOpen}
          onClose={() => setIsTemplateSelectorOpen(false)}
          onSelect={handleTemplateSelect}
          type="aptitude"
        />
      </div>
    )
  }

  // ================= QUESTIONS STEP =================
  if (questions.length === 0) {
    return (
      <div className="w-full pb-6">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm text-center py-12">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
            <List className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-1">No Questions</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
            There are no questions to display. Please create questions manually or generate with AI.
          </p>
          <button
            onClick={() => setStep('setup')}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Setup
          </button>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="w-full space-y-5 pb-6">

      {/* Back to setup */}
      <button
        type="button"
        onClick={() => setStep('setup')}
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Setup
      </button>

      {/* Progress header */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-black text-slate-900 dark:text-white">{assignmentName}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Question {currentQuestionIndex + 1} of {questions.length}
              <span className="ml-2 text-[#9333ea] font-bold">{difficultyLevel}</span>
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
              onClick={() => setCurrentQuestionIndex(i)}
              title={`Question ${i + 1}`}
              className={`rounded-full transition-all duration-200 ${
                i === currentQuestionIndex
                  ? 'w-7 h-2.5 bg-[#9333ea]'
                  : i < currentQuestionIndex
                  ? 'w-2.5 h-2.5 bg-emerald-500 dark:bg-emerald-400'
                  : 'w-2.5 h-2.5 bg-slate-200 dark:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* ── Question panel ── */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-[#9333ea]/10 dark:bg-[#9333ea]/20 flex items-center justify-center flex-shrink-0">
            <span className="text-[#9333ea]"><List className="w-4 h-4" /></span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Question {currentQuestionIndex + 1}</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">Fill in the question and options</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Question Text */}
          <div>
            <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
              <span className="text-[#9333ea]"><FileText className="w-3 h-3" /></span> Question Text <span className="text-red-400">*</span>
            </label>
            <textarea
              value={currentQuestion.question}
              onChange={(e) => updateQuestion('question', e.target.value)}
              placeholder="Enter the aptitude question here..."
              rows={4}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium outline-none resize-y min-h-[100px] transition-all duration-200 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-300 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
            {Object.entries(currentQuestion.options).map(([key, val]) => (
              <div key={key}>
                <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
                  Option {key} {['A','B'].includes(key) && <span className="text-red-400">*</span>}
                </label>
                <textarea
                  value={val}
                  onChange={(e) => updateOption(key as any, e.target.value)}
                  placeholder={`Option ${key} text...`}
                  rows={2}
                  className="w-full py-2.5 px-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-300 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] resize-y min-h-[56px]"
                />
              </div>
            ))}
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-1.5">
              <span className="text-[#9333ea]"><CheckCircle2 className="w-3 h-3" /></span> Correct Answer <span className="text-red-400">*</span>
            </label>
            <Select
              value={currentQuestion.correctAnswer}
              onValueChange={(val) => updateQuestion('correctAnswer', val)}
            >
              <SelectTrigger className="w-full md:w-1/2 h-10 rounded-xl text-sm font-medium bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 focus:ring-2 focus:ring-[#9333ea]/25 focus:border-[#9333ea] transition-all duration-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {['A', 'B', 'C', 'D'].map(opt => (
                    <SelectItem key={opt} value={opt}>Option {opt}</SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className={`flex items-center gap-1.5 h-10 px-5 rounded-xl text-sm font-semibold border transition-all duration-200
            ${currentQuestionIndex === 0
              ? 'border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-600 cursor-not-allowed'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800'
            }`}
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {currentQuestionIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 h-10 px-6 rounded-xl text-sm font-bold bg-[#9333ea] hover:bg-[#7e22ce] text-white shadow-sm shadow-[#9333ea]/25 hover:shadow-[#9333ea]/40 hover:-translate-y-px transition-all duration-200"
          >
            Next Question <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex flex-col items-end">
            {dateError && (
              <div className="text-red-500 text-xs font-bold mb-2 uppercase tracking-wide">
                {dateError}
              </div>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !!dateError}
              className={`flex items-center gap-2 h-10 px-6 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm
                ${isSubmitting || !!dateError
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
          </div>
        )}
      </div>

      {/* Modals & Overlays */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-[#9333ea] border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-300 animate-pulse">
            Creating Assessment...
          </p>
        </div>
      )}

      {isFetchingTemplate && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-300 animate-pulse">
            Loading Template...
          </p>
        </div>
      )}

      <AssessmentTemplateSelector
        isOpen={isTemplateSelectorOpen}
        onClose={() => setIsTemplateSelectorOpen(false)}
        onSelect={handleTemplateSelect}
        type="aptitude"
      />
    </div>
  )
}

export default AptitudeInterviewForm
