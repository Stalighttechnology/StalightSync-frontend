"use client";

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { DateTimePicker } from '@/components/ui/date-time-picker'
import { ChevronLeft, ChevronRight, CheckCircle, Sparkles, Loader2, Clock, Layers, FileText, Hash, BarChart2, Calendar, Timer, Users, RefreshCw, ArrowLeft, CheckCircle2, List, Trash2, Award, MinusCircle, PlusCircle, Save } from 'lucide-react'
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

const MARKING_STORAGE_KEY = 'aptitude_marking_scheme_draft'

const readSavedMarkingDraft = () => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(MARKING_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      return {
        positiveMarks: parsed.positiveMarks != null ? String(parsed.positiveMarks) : '1',
        enableNegativeMarking: Boolean(parsed.enableNegativeMarking),
        negativeMarks: parsed.negativeMarks != null ? String(parsed.negativeMarks) : '0',
        unansweredMarks: parsed.unansweredMarks != null ? String(parsed.unansweredMarks) : '0',
      }
    }
  } catch (e) {
    // ignore storage errors
  }
  return null
}

const AptitudeInterviewForm = ({ onBack }: { onBack?: () => void }) => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<'setup' | 'questions'>('setup')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)


  const [assignmentName, setAssignmentName] = useState('')
  const [numQuestions, setNumQuestions] = useState('5')
  const [difficultyLevel, setDifficultyLevel] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')

  // NEET-style configurable marking options (restored across refresh if saved)
  const [savedMarkingInit] = useState(() => readSavedMarkingDraft())
  const [positiveMarks, setPositiveMarks] = useState(savedMarkingInit?.positiveMarks ?? '1')
  const [enableNegativeMarking, setEnableNegativeMarking] = useState(savedMarkingInit?.enableNegativeMarking ?? false)
  const [negativeMarks, setNegativeMarks] = useState(savedMarkingInit?.negativeMarks ?? '0')
  const [unansweredMarks, setUnansweredMarks] = useState(savedMarkingInit?.unansweredMarks ?? '0')
  const [marksSaved, setMarksSaved] = useState(Boolean(savedMarkingInit))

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

  const [studentSearch, setStudentSearch] = useState('')
  const [batchSearch, setBatchSearch] = useState('')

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
      
      setDifficultyLevel(data.difficulty || data.difficulty_level || 'Medium')
      setDuration(config.duration?.toString() || data.duration?.toString() || data.duration_minutes?.toString() || '30')
      setAutoSubmit(config.auto_submit ?? data.auto_submit ?? true)
      setShuffleQuestions(config.shuffle_questions ?? data.shuffle_questions ?? true)
      setShuffleAptitudeOptions(config.shuffle_aptitude_options ?? data.shuffle_aptitude_options ?? true)

      const loadedPos = data.positive_marks ?? data.positiveMarks ?? config.positive_marks ?? 1
      const loadedNeg = Math.abs(Number(data.negative_marks ?? data.negativeMarks ?? config.negative_marks ?? 0)) || 0
      const loadedUnans = data.unanswered_marks ?? data.unansweredMarks ?? config.unanswered_marks ?? 0
      setPositiveMarks(String(Number(loadedPos) > 0 ? loadedPos : 1))
      setEnableNegativeMarking(loadedNeg > 0)
      setNegativeMarks(String(loadedNeg))
      setUnansweredMarks(String(loadedUnans))
      setMarksSaved(false)
      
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


  const getParsedMarking = () => {
    const pos = parseFloat(positiveMarks)
    const neg = enableNegativeMarking ? Math.abs(parseFloat(negativeMarks || '0')) : 0
    const unans = parseFloat(unansweredMarks || '0')
    return { pos, neg, unans }
  }

  const validateMarking = () => {
    const { pos, neg, unans } = getParsedMarking()
    if (!Number.isFinite(pos) || pos <= 0) {
      toast.error('Positive marks must be greater than 0.')
      return false
    }
    if (enableNegativeMarking && (!Number.isFinite(neg) || neg < 0)) {
      toast.error('Negative marks must be a valid number.')
      return false
    }
    if (!Number.isFinite(unans)) {
      toast.error('Unanswered marks must be a valid number.')
      return false
    }
    return true
  }

  const handleSaveMarks = () => {
    if (!validateMarking()) return
    const { pos, neg, unans } = getParsedMarking()
    const normalized = {
      positiveMarks: String(pos),
      enableNegativeMarking,
      negativeMarks: enableNegativeMarking ? String(neg) : '0',
      unansweredMarks: String(unans),
    }
    setPositiveMarks(normalized.positiveMarks)
    setNegativeMarks(normalized.negativeMarks)
    setUnansweredMarks(normalized.unansweredMarks)
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(MARKING_STORAGE_KEY, JSON.stringify(normalized))
      }
      setMarksSaved(true)
      toast.success('Marking scheme saved')
    } catch (e) {
      toast.error('Failed to save marking scheme')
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
    if (!validateMarking()) return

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
    if (!validateMarking()) return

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
    if (!validateMarking()) return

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
      const { pos, neg, unans } = getParsedMarking()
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
        positive_marks: pos,
        negative_marks: neg,
        unanswered_marks: unans,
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
      setPositiveMarks('1')
      setEnableNegativeMarking(false)
      setNegativeMarks('0')
      setUnansweredMarks('0')
      setMarksSaved(false)
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(MARKING_STORAGE_KEY)
        }
      } catch (e) {
        // ignore
      }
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
      <div className="w-full space-y-5 pb-6">
        {/* Page header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Assignment Setup
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              Configure your aptitude assessment details, then generate or add questions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsTemplateSelectorOpen(true);
              }}
              className="shrink-0 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850 h-10 px-4 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 shadow-sm transition-all"
            >
              <List className="w-4 h-4 mr-2 text-purple-600" />
              Use Existing
            </Button>
            {onBack && (
              <Button
                type="button"
                onClick={onBack}
                variant="outline"
                className="h-10 px-4 rounded-xl text-sm font-bold border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-purple-600 transition-all gap-2 bg-transparent shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Formats
              </Button>
            )}
          </div>
        </div>

        {/* ── Panel 1: Assignment Config ── */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-550/10 dark:bg-purple-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-purple-600"><Layers className="w-5 h-5" /></span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Assignment Configuration</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Name, question count, and difficulty</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Assignment Name */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <FileText className="w-3.5 h-3.5 text-purple-500" />
                Assignment Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={assignmentName}
                onChange={e => setAssignmentName(e.target.value)}
                placeholder="e.g., Logical Reasoning & Quantitative Aptitude Test 1"
                className="w-full h-11 px-4 rounded-xl text-sm font-medium outline-none transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 shadow-sm"
              />
              <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">
                Displayed to students in their dashboard
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Num questions */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                  <Hash className="w-3.5 h-3.5 text-purple-500" />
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
                  placeholder="e.g., 5"
                  className="w-full h-11 px-4 rounded-xl text-sm font-medium outline-none transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 shadow-sm"
                />
                <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">
                  You can create up to 50 aptitude questions
                </p>
              </div>

              {/* Difficulty */}
              <div>
                <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                  <BarChart2 className="w-3.5 h-3.5 text-purple-500" />
                  Difficulty Level <span className="text-red-400">*</span>
                </label>
                <Select value={difficultyLevel} onValueChange={(v: 'Easy'|'Medium'|'Hard') => setDifficultyLevel(v)}>
                  <SelectTrigger className="w-full h-11 rounded-xl text-sm font-medium bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-200 shadow-sm">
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

        {/* ── Panel 1B: Marking Scheme (NEET-style configurable marking) ── */}
        {(() => {
          const { pos, neg, unans } = getParsedMarking()
          const qCount = Math.min(50, Math.max(1, parseInt(numQuestions, 10) || 1))
          const validPos = Number.isFinite(pos) && pos > 0 ? pos : 0
          const validNeg = enableNegativeMarking && Number.isFinite(neg) ? neg : 0
          const validUnans = Number.isFinite(unans) ? unans : 0
          const maxTotal = Math.round(qCount * validPos * 100) / 100

          return (
            <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-550/10 dark:bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-600"><Award className="w-5 h-5" /></span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Marking Scheme</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Configure positive, negative (NEET-style), and unanswered marks</p>
                </div>
              </div>

              {/* Negative Marking Toggle */}
              <div className="mb-5">
                <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer text-sm font-semibold transition-all duration-200 select-none w-full sm:w-fit ${enableNegativeMarking ? 'bg-purple-600/8 dark:bg-purple-500/15 border-purple-600/40 text-purple-700 dark:text-purple-300' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300'}`}>
                  <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${enableNegativeMarking ? 'bg-purple-600' : 'bg-slate-200 dark:bg-slate-650'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${enableNegativeMarking ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    <input
                      type="checkbox"
                      checked={enableNegativeMarking}
                      onChange={e => {
                        const checked = e.target.checked
                        setEnableNegativeMarking(checked)
                        setMarksSaved(false)
                        if (checked && (parseFloat(negativeMarks || '0') === 0)) {
                          setNegativeMarks('1')
                        } else if (!checked) {
                          setNegativeMarks('0')
                        }
                      }}
                      className="sr-only"
                    />
                  </div>
                  <span>Enable Negative Marking for Wrong Answers</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Positive Marks */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-500" />
                    Correct Answer Marks <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-emerald-600">+</span>
                    <input
                      type="number"
                      min="0.25"
                      step="0.25"
                      value={positiveMarks}
                      onChange={e => {
                        setPositiveMarks(e.target.value)
                        setMarksSaved(false)
                      }}
                      placeholder="4"
                      className="w-full h-11 pl-8 pr-4 rounded-xl text-sm font-semibold outline-none transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 shadow-sm"
                    />
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">Marks awarded per right answer</p>
                </div>

                {/* Negative Marks */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                    <MinusCircle className="w-3.5 h-3.5 text-rose-500" />
                    Wrong Answer Deduction
                  </label>
                  <div className="relative">
                    <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold ${enableNegativeMarking ? 'text-rose-600' : 'text-slate-400'}`}>-</span>
                    <input
                      type="number"
                      min="0"
                      step="0.25"
                      disabled={!enableNegativeMarking}
                      value={enableNegativeMarking ? negativeMarks : '0'}
                      onChange={e => {
                        const raw = e.target.value.replace(/^-/, '')
                        setNegativeMarks(raw)
                        setMarksSaved(false)
                      }}
                      placeholder="1"
                      className={`w-full h-11 pl-8 pr-4 rounded-xl text-sm font-semibold outline-none transition-all duration-200 border shadow-sm ${
                        enableNegativeMarking
                          ? 'bg-slate-50/50 hover:bg-slate-50 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600'
                          : 'bg-slate-100/70 dark:bg-slate-900/40 text-slate-400 border-slate-200/70 dark:border-slate-700/60 cursor-not-allowed'
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">
                    {enableNegativeMarking ? `Deducts ${validNeg} mark${validNeg === 1 ? '' : 's'} per wrong answer` : 'No negative marking applied (0)'}
                  </p>
                </div>

                {/* Unanswered Marks */}
                <div>
                  <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    Unanswered Marks
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={unansweredMarks}
                    onChange={e => {
                      setUnansweredMarks(e.target.value)
                      setMarksSaved(false)
                    }}
                    placeholder="0"
                    className="w-full h-11 px-4 rounded-xl text-sm font-semibold outline-none transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 shadow-sm"
                  />
                  <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">Default 0 marks for skipped questions</p>
                </div>
              </div>

              {/* Live Marking Summary & Save Marks */}
              <div className="mt-5 pt-4 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40">
                    Correct: +{validPos}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/40">
                    Wrong: {validNeg > 0 ? `-${validNeg}` : '0'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-600/40">
                    Unanswered: {validUnans > 0 ? `+${validUnans}` : validUnans}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/30 px-3 py-1.5 rounded-lg border border-purple-200/60 dark:border-purple-800/40">
                    Max Score: {maxTotal} Marks ({qCount} × +{validPos})
                  </span>
                  <button
                    type="button"
                    onClick={handleSaveMarks}
                    className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg text-xs font-bold border transition-all duration-200 shadow-xs ${
                      marksSaved
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-purple-600 hover:bg-purple-700 border-purple-600 text-white'
                    }`}
                  >
                    {marksSaved ? (
                      <><CheckCircle2 className="w-3.5 h-3.5" /> Marks Saved</>
                    ) : (
                      <><Save className="w-3.5 h-3.5" /> Save Marks</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )
        })()}

        {/* ── Panel 2: Timing & Scheduling ── */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-550/10 dark:bg-purple-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-purple-600"><Clock className="w-5 h-5" /></span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Timing &amp; Scheduling</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Set the assessment window, duration, and access rules</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Start Date */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <Calendar className="w-3.5 h-3.5 text-purple-500" /> Start Date &amp; Time
              </label>
              <DateTimePicker
                value={startDate}
                min={minDateTime}
                onChange={setStartDate}
              />
              <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">Leave blank for no scheduled start</p>
            </div>

            {/* End Date */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <Calendar className="w-3.5 h-3.5 text-purple-500" /> End Date &amp; Time
              </label>
              <DateTimePicker
                value={endDate}
                min={startDate || minDateTime}
                onChange={setEndDate}
              />
              <p className="text-xs text-slate-400 dark:text-slate-550 mt-1.5 ml-0.5">Deadline by which students must finish</p>
            </div>

            {/* Duration */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <Timer className="w-3.5 h-3.5 text-purple-500" /> Interview Duration <span className="text-red-400">*</span>
              </label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="w-full h-11 rounded-xl text-sm font-medium bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-200 shadow-sm">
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
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <Users className="w-3.5 h-3.5 text-purple-500" /> Late Entry Policy
              </label>
              <Select value={allowLateEntry} onValueChange={setAllowLateEntry}>
                <SelectTrigger className="w-full h-11 rounded-xl text-sm font-medium bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-200 shadow-sm">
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
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <RefreshCw className="w-3.5 h-3.5 text-purple-500" /> Recurring Schedule
              </label>
              <Select value={recurring} onValueChange={setRecurring}>
                <SelectTrigger className="w-full h-11 rounded-xl text-sm font-medium bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-200 shadow-sm">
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
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <Users className="w-3.5 h-3.5 text-purple-500" /> Candidate Access Window
              </label>
              <Select value={candidateAccessTiming} onValueChange={setCandidateAccessTiming}>
                <SelectTrigger className="w-full h-11 rounded-xl text-sm font-medium bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 transition-all duration-200 shadow-sm">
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
          <div className="mt-6 pt-5 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap gap-3">
            {[
              { val: autoSubmit, set: setAutoSubmit, label: "Auto-submit when time ends" },
              { val: showCountdown, set: setShowCountdown, label: "Show countdown before interview" },
              { val: shuffleQuestions, set: setShuffleQuestions, label: "Shuffle Question Order" },
              { val: shuffleAptitudeOptions, set: setShuffleAptitudeOptions, label: "Shuffle Option Order" }
            ].map((chip, idx) => (
              <label key={idx} className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-semibold transition-all duration-200 select-none ${chip.val ? 'bg-purple-600/8 dark:bg-purple-500/15 border-purple-600/40 text-purple-700 dark:text-purple-300 shadow-xs' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-850 hover:border-slate-300 dark:hover:border-slate-600'}`}>
                <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${chip.val ? 'bg-purple-600' : 'bg-slate-200 dark:bg-slate-650'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${chip.val ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  <input type="checkbox" checked={chip.val} onChange={e => chip.set(e.target.checked)} className="sr-only" />
                </div>
                {chip.label}
              </label>
            ))}
          </div>
        </div>

        {/* ── Panel 3: Proctoring & Mode Settings ── */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-550/10 dark:bg-purple-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-purple-600"><Users className="w-5 h-5" /></span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Proctoring &amp; Mode Settings</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Configure interview accessibility and security checks</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Mode Select */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2.5">
                Interview Accessibility Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setIsPublic(false)}
                  className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all duration-200 shadow-xs ${!isPublic ? 'border-purple-600 bg-purple-600/5 dark:bg-purple-500/10' : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  <span className="text-sm font-bold text-slate-800 dark:text-white">Private Interview</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Assign only to selected students or batches.</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublic(true)}
                  className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all duration-200 shadow-xs ${isPublic ? 'border-purple-600 bg-purple-600/5 dark:bg-purple-500/10' : 'border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}`}
                >
                  <span className="text-sm font-bold text-slate-800 dark:text-white">Public Interview</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Any registered student on the platform can view and enroll.</span>
                </button>
              </div>
            </div>

            {/* Target Selectors (Private only) */}
            {!isPublic && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-350">
                {/* Batches Selection */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Assign to Batches
                  </label>
                  {availableBatches.length > 0 && (
                    <input
                      type="text"
                      placeholder="Search batches..."
                      value={batchSearch}
                      onChange={e => setBatchSearch(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg text-xs font-semibold outline-none transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 shadow-xs"
                    />
                  )}
                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 max-h-48 overflow-y-auto space-y-2.5 bg-slate-50/30 dark:bg-slate-900/40">
                    {(() => {
                      const list = availableBatches.filter(b => b.name.toLowerCase().includes(batchSearch.toLowerCase()));
                      if (list.length === 0) {
                        return <p className="text-xs text-slate-400 dark:text-slate-500 py-3 text-center font-medium">No batches found</p>;
                      }
                      return list.map(batch => {
                        const isChecked = selectedBatches.includes(batch.id)
                        return (
                          <label key={batch.id} className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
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
                              className="rounded border-slate-300 text-purple-600 focus:ring-purple-600 w-4 h-4 transition-all"
                            />
                            {batch.name}
                          </label>
                        )
                      });
                    })()}
                  </div>
                </div>

                {/* Students Selection */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                    Assign to Specific Students
                  </label>
                  {availableStudents.length > 0 && (
                    <input
                      type="text"
                      placeholder="Search students by name or email..."
                      value={studentSearch}
                      onChange={e => setStudentSearch(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg text-xs font-semibold outline-none transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-600/20 focus:border-purple-600 shadow-xs"
                    />
                  )}
                  <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 max-h-48 overflow-y-auto space-y-2.5 bg-slate-50/30 dark:bg-slate-900/40">
                    {(() => {
                      const list = availableStudents.filter(s =>
                        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
                        s.email.toLowerCase().includes(studentSearch.toLowerCase())
                      );
                      if (list.length === 0) {
                        return <p className="text-xs text-slate-400 dark:text-slate-500 py-3 text-center font-medium">No assignable students found</p>;
                      }
                      return list.map(student => {
                        const isChecked = selectedStudents.includes(student.id)
                        return (
                          <label key={student.id} className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none hover:text-purple-600 dark:hover:text-purple-400 transition-colors">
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
                              className="rounded border-slate-300 text-purple-600 focus:ring-purple-600 w-4 h-4 transition-all"
                            />
                            <span className="truncate">{student.name} <span className="text-slate-400 font-normal">({student.email})</span></span>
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
              <label className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border cursor-pointer text-sm font-semibold transition-all duration-200 select-none shadow-xs ${proctoringEnabled ? 'bg-purple-600/8 dark:bg-purple-500/15 border-purple-600/40 text-purple-750 dark:text-purple-300' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-550 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-655'}`}>
                <div className={`relative w-9 h-5 rounded-full flex-shrink-0 transition-colors duration-200 ${proctoringEnabled ? 'bg-purple-600' : 'bg-slate-200 dark:bg-slate-650'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${proctoringEnabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  <input type="checkbox" checked={proctoringEnabled} onChange={e => setProctoringEnabled(e.target.checked)} className="sr-only" />
                </div>
                <div>
                  <span className="block font-bold text-slate-800 dark:text-slate-200">Enable Basic Proctoring Check</span>
                  <span className="block text-[11px] text-slate-400 dark:text-slate-500 font-normal mt-0.5 leading-snug">Require camera and microphone permission validation before student can start the test.</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Error banner */}
        {dateError && (
          <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-red-550/8 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-450 shadow-xs">
            <span className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">!</span>
            <p className="text-sm font-semibold leading-relaxed">{dateError}</p>
          </div>
        )}

        {/* CTA Button Bar */}
        <div className="flex flex-col sm:flex-row justify-end items-center gap-3.5 mt-6 border-t border-slate-200/60 dark:border-slate-700/60 pt-6 pb-12">
          {isGenerating && (
            <p className="text-xs text-purple-600 dark:text-purple-400 font-bold animate-pulse text-right">
              🤖 AI is generating {numQuestions} {difficultyLevel.toLowerCase()} level questions...
            </p>
          )}

          <div className="flex gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleSetup}
              disabled={!assignmentName.trim() || !!dateError}
              className={`flex-1 sm:flex-none flex items-center justify-center h-11 px-6 rounded-xl text-sm font-bold transition-all duration-250 shadow-sm
                ${!assignmentName.trim() || !!dateError
                  ? 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-550 cursor-not-allowed'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 hover:border-slate-350 dark:hover:border-slate-600'
                }`}
            >
              Create Manually <ChevronRight className="w-4.5 h-4.5 ml-2" />
            </button>
            
            <button
              type="button"
              onClick={handleGenerateWithAI}
              disabled={isGenerating || !assignmentName.trim() || !!dateError}
              className={`flex-1 sm:flex-none flex items-center justify-center h-11 px-6 rounded-xl text-sm font-bold transition-all duration-250 shadow-sm
                ${isGenerating || !assignmentName.trim() || !!dateError
                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-purple-500/25 hover:shadow-purple-500/40 hover:-translate-y-px'
                }`}
            >
              {isGenerating ? (
                <><Loader2 className="mr-2 h-4.5 w-4.5 animate-spin" /> Generating...</>
              ) : (
                <><Sparkles className="mr-2 h-4.5 w-4.5" /> Generate with AI</>
              )}
            </button>
          </div>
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
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 hover:border-slate-350 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200"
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
    <div className="w-full space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Back to setup */}
      <button
        type="button"
        onClick={() => setStep('setup')}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 transition-colors uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Setup
      </button>

      {/* Progress header */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{assignmentName}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-bold mt-1 uppercase tracking-wider flex items-center gap-2 flex-wrap">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="text-purple-600 dark:text-purple-455">{difficultyLevel} Level</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="text-slate-500 dark:text-slate-400 normal-case">
                Marking: +{getParsedMarking().pos || 1} / {enableNegativeMarking && getParsedMarking().neg > 0 ? `-${getParsedMarking().neg}` : '0'} / {getParsedMarking().unans || 0}
              </span>
            </p>
          </div>
          <span className="text-3xl font-black text-purple-650 tracking-tight">{Math.round(progress)}%</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-750 rounded-full overflow-hidden mb-5">
          <div className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>

        {/* Dot navigation */}
        <div className="flex items-center gap-2 flex-wrap">
          {questions.map((q, i) => {
            const isCurrent = i === currentQuestionIndex;
            const isCompleted = q.question.trim() && Object.values(q.options).slice(0, 2).every(opt => opt.trim());
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (validateCurrentQuestion()) {
                    setCurrentQuestionIndex(i);
                  }
                }}
                title={`Question ${i + 1}`}
                className={`h-7 min-w-7 px-2 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center border ${
                  isCurrent
                    ? 'bg-purple-600 border-purple-600 text-white shadow-sm shadow-purple-600/20'
                    : isCompleted
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-250 dark:border-emerald-900/60 text-emerald-600 dark:text-emerald-400'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-slate-350 dark:hover:border-slate-600'
                }`}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Question panel ── */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-purple-550/10 dark:bg-purple-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-purple-600"><List className="w-5 h-5" /></span>
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Question Details</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Input question prompt and define multiple choices</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Question Text */}
          <div>
            <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2.5">
              <FileText className="w-3.5 h-3.5 text-purple-500" /> Question Text <span className="text-red-400">*</span>
            </label>
            <textarea
              value={currentQuestion.question}
              onChange={(e) => updateQuestion('question', e.target.value)}
              placeholder="Enter the aptitude question here..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium outline-none resize-y min-h-[100px] transition-all duration-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 focus:bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-650/20 focus:border-purple-600 shadow-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-purple-500" /> Options &amp; Correct Answer Selection <span className="text-red-400">*</span>
            </label>
            
            <p className="text-xs text-slate-450 dark:text-slate-500 mb-4 ml-0.5 font-medium leading-relaxed">
              Fill in each option. Click the option letter badge (e.g., <span className="font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/25 px-1.5 py-0.5 rounded">Option A</span>) to set it as the correct answer. The selected correct option is highlighted in green.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Object.entries(currentQuestion.options).map(([key, val]) => {
                const isCorrect = currentQuestion.correctAnswer === key;
                return (
                  <div
                    key={key}
                    className={`relative flex flex-col p-4 rounded-xl border-2 transition-all duration-250 ${
                      isCorrect
                        ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-700/60 bg-slate-50/30 dark:bg-slate-900/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <button
                        type="button"
                        onClick={() => updateQuestion('correctAnswer', key)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all duration-200 select-none ${
                          isCorrect
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 hover:bg-slate-50 hover:border-slate-300 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>Option {key}</span>
                        {isCorrect && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                      
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                        {['A','B'].includes(key) ? 'Required *' : 'Optional'}
                      </span>
                    </div>

                    <textarea
                      value={val}
                      onChange={(e) => updateOption(key as any, e.target.value)}
                      placeholder={`Enter text for option ${key}...`}
                      rows={2}
                      className="w-full py-2.5 px-3.5 rounded-xl text-sm font-medium outline-none transition-all duration-200 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-purple-650/25 focus:border-purple-600 resize-y min-h-[56px] shadow-xs"
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className={`flex items-center gap-1.5 h-11 px-5 rounded-xl text-sm font-bold border transition-all duration-200 shadow-xs
            ${currentQuestionIndex === 0
              ? 'border-slate-200 dark:border-slate-700 text-slate-300 dark:text-slate-650 cursor-not-allowed bg-slate-50/50 dark:bg-slate-850'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 hover:border-slate-350 bg-white dark:bg-slate-800'
            }`}
        >
          <ChevronLeft className="w-4.5 h-4.5" /> Previous
        </button>

        {currentQuestionIndex < questions.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 h-11 px-6 rounded-xl text-sm font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-sm shadow-purple-600/25 hover:-translate-y-px transition-all duration-200"
          >
            Next Question <ChevronRight className="w-4.5 h-4.5" />
          </button>
        ) : (
          <div className="flex flex-col items-end">
            {dateError && (
              <div className="text-red-500 text-xs font-bold mb-2.5 uppercase tracking-wider">
                {dateError}
              </div>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !!dateError}
              className={`flex items-center gap-2 h-11 px-6 rounded-xl text-sm font-bold transition-all duration-200 shadow-sm
                ${isSubmitting || !!dateError
                  ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25 hover:-translate-y-px'
                }`}
            >
              {isSubmitting ? (
                <><Loader2 className="w-4.5 h-4.5 animate-spin" /> Creating…</>
              ) : (
                <><CheckCircle2 className="w-4.5 h-4.5" /> Submit Assignment</>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Modals & Overlays */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm font-bold text-slate-700 dark:text-slate-200 animate-pulse">
            Creating Assessment...
          </p>
        </div>
      )}

      {isFetchingTemplate && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm font-bold text-slate-700 dark:text-slate-200 animate-pulse">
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
