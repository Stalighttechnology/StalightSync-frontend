"use client";

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight, CheckCircle, Sparkles, Loader2, Clock } from 'lucide-react'
import { authenticatedFetch } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/hooks/react-query/keys'

interface AptitudeQuestion {
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
    E: string
  }
  correctAnswer: string
}

const AptitudeInterviewForm = () => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<'setup' | 'questions'>('setup')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

  const [assignmentName, setAssignmentName] = useState('')
  const [numQuestions, setNumQuestions] = useState('5')
  const [difficultyLevel, setDifficultyLevel] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')

  const [questions, setQuestions] = useState<AptitudeQuestion[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  // Timing & Scheduling Settings
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [duration, setDuration] = useState('30')
  const [timeLimitPerQuestion, setTimeLimitPerQuestion] = useState('0')
  const [autoSubmit, setAutoSubmit] = useState(true)
  const [allowLateEntry, setAllowLateEntry] = useState('allow')
  const [recurring, setRecurring] = useState('none')
  const [candidateAccessTiming, setCandidateAccessTiming] = useState('window')
  const [showCountdown, setShowCountdown] = useState(true)

  const [dateError, setDateError] = useState<string>('')
  const [minDateTime, setMinDateTime] = useState<string>('')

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
          const isToday = selectedStart.toDateString() === now.toDateString()
          if (isToday) {
            setDateError('Selected time has already passed.')
          } else {
            setDateError('Past dates are not allowed.')
          }
        }
      }
      
      if (endDate && startDate) {
        if (new Date(endDate) <= new Date(startDate)) {
          setDateError('End Date must be after Start Date.')
        }
      }
    }

    updateMinTimeAndValidate()
    const interval = setInterval(updateMinTimeAndValidate, 60000)
    return () => clearInterval(interval)
  }, [startDate, endDate])

  const handleSetup = () => {
    if (!assignmentName.trim()) {
      toast.error('Please enter an assignment name')
      return
    }

    const count = Math.min(10, Math.max(1, parseInt(numQuestions, 10) || 1))

    const initialQuestions: AptitudeQuestion[] = Array.from({ length: count }, () => ({
      question: '',
      options: { A: '', B: '', C: '', D: '', E: '' },
      correctAnswer: 'A',
    }))

    setQuestions(initialQuestions)
    setStep('questions')
    setCurrentQuestionIndex(0)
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
          D: optsArray[3] || '',
          E: '' // Keep E for form compatibility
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
          correctAnswer: ['A','B','C','D','E'].includes(correct) ? correct : 'A'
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
        timeLimitPerQuestion: parseInt(timeLimitPerQuestion, 10),
        autoSubmit: autoSubmit,
        allowLateEntry: allowLateEntry,
        recurring: recurring,
        candidateAccessTiming: candidateAccessTiming,
        showCountdown: showCountdown,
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
      setTimeLimitPerQuestion('0')
      setAutoSubmit(true)
      setAllowLateEntry('allow')
      setRecurring('none')
      setCandidateAccessTiming('window')
      setShowCountdown(true)

    } catch (err) {
      toast.error('Error creating aptitude interview')
    } finally {
      setIsSubmitting(false)
    }
  }

  // ================= SETUP STEP =================
  if (step === 'setup') {
    return (
      <div className='relative w-full'>
        <Card className="max-w-3xl mx-auto p-6">
          <CardHeader>
            <CardTitle>Assignment Setup</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div>
              <Label>Assignment Name</Label>
              <Input value={assignmentName} onChange={(e) => setAssignmentName(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label className='text-base font-semibold text-gray-900 dark:text-white'>
                  Number of Questions (Max 10)
                </Label>

                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={numQuestions}
                  onChange={(e) => {
                    let value = parseInt(e.target.value || "1", 10)

                    if (value > 10) {
                      toast.error("Maximum 10 questions allowed")
                      value = 10
                    }

                    if (value < 1) value = 1

                    setNumQuestions(String(value))
                  }}
                  className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  placeholder="Enter number (1-10)"
                />

                <p className="text-sm text-gray-500">
                  You can create up to 10 questions
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Label className='text-base font-semibold text-gray-900 dark:text-white'>
                  Difficulty Level
                </Label>
                <Select value={difficultyLevel} onValueChange={(value) => setDifficultyLevel(value as 'Easy' | 'Medium' | 'Hard')}>
                  <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Timing & Scheduling Settings */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Timing & Scheduling Settings
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Start Date & Time */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Start Date & Time
                  </Label>
                  <Input
                    type="datetime-local"
                    value={startDate}
                    min={minDateTime}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  />
                </div>

                {/* End Date & Time */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    End Date & Time
                  </Label>
                  <Input
                    type="datetime-local"
                    value={endDate}
                    min={startDate || minDateTime}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Duration */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Interview Duration
                  </Label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                      <SelectValue placeholder="Select Duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="15">15 Minutes</SelectItem>
                        <SelectItem value="30">30 Minutes</SelectItem>
                        <SelectItem value="45">45 Minutes</SelectItem>
                        <SelectItem value="60">60 Minutes</SelectItem>
                        <SelectItem value="90">90 Minutes</SelectItem>
                        <SelectItem value="120">120 Minutes</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Time Limit Per Question */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Time Limit Per Question (Minutes)
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={timeLimitPerQuestion}
                    onChange={(e) => setTimeLimitPerQuestion(e.target.value)}
                    className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                    placeholder="0 for no limit"
                  />
                </div>

                {/* Late Entry Selection */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Late Entry Policy
                  </Label>
                  <Select value={allowLateEntry} onValueChange={setAllowLateEntry}>
                    <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="allow">Allow Late Entry (anytime within window)</SelectItem>
                        <SelectItem value="restrict">Restrict Late Entry (must start within 10 min)</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Recurring Options */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Recurring Schedule
                  </Label>
                  <Select value={recurring} onValueChange={setRecurring}>
                    <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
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

                {/* Access Timing */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Candidate Access Window
                  </Label>
                  <Select value={candidateAccessTiming} onValueChange={setCandidateAccessTiming}>
                    <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="window">Only during scheduled time window</SelectItem>
                        <SelectItem value="always">Always accessible once created</SelectItem>
                        <SelectItem value="10min">Allowed to enter 10 minutes early</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Toggle checkboxes container */}
                <div className="flex flex-col justify-center gap-4 border border-gray-100 dark:border-gray-700 rounded-xl p-4 bg-gray-50/50 dark:bg-gray-800/30">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="autoSubmitCheckbox"
                      checked={autoSubmit}
                      onChange={(e) => setAutoSubmit(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <Label htmlFor="autoSubmitCheckbox" className="text-sm font-medium text-gray-700 dark:text-gray-200 cursor-pointer">
                      Enable auto-submit when time ends
                    </Label>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="showCountdownCheckbox"
                      checked={showCountdown}
                      onChange={(e) => setShowCountdown(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <Label htmlFor="showCountdownCheckbox" className="text-sm font-medium text-gray-700 dark:text-gray-200 cursor-pointer">
                      Show countdown preview before interview starts
                    </Label>
                  </div>
                </div>
              </div>
            </div>

            {/* ======================== */}
            {/* 🔥 ACTION BUTTONS        */}
            {/* ======================== */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                onClick={handleSetup}
                className="flex-1"
                variant="outline"
              >
                Create Manually →
              </Button>

              <Button 
                onClick={handleGenerateWithAI}
                disabled={isGenerating || !assignmentName.trim()}
                className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate with AI
                  </>
                )}
              </Button>
            </div>

            {isGenerating && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  🤖 AI is generating {numQuestions} {difficultyLevel.toLowerCase()} level questions...
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // ================= QUESTIONS STEP =================
  if (questions.length === 0) {
    return (
      <div className="relative w-full">
        <Card className="max-w-3xl mx-auto p-6">
          <CardHeader>
            <CardTitle>No Questions</CardTitle>
            <p>There are no questions to display. Please create questions manually or generate with AI.</p>
          </CardHeader>
          <CardContent>
            <div className="flex justify-end">
              <Button onClick={() => setStep('setup')}>Back to Setup</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className='relative w-full'>
      <Card className="max-w-4xl mx-auto p-6">
        <CardHeader>
          <CardTitle>{assignmentName}</CardTitle>
          <p>Question {currentQuestionIndex + 1} / {questions.length}</p>

          <div className="w-full bg-gray-200 h-2 mt-2">
            <div style={{ width: `${progress}%` }} className="bg-blue-600 h-2"></div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <Label>Question</Label>
            <Input
              value={currentQuestion.question}
              onChange={(e) => updateQuestion('question', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {Object.entries(currentQuestion.options).map(([key, val]) => (
              <div key={key}>
                <Label>Option {key}</Label>
                <Input
                  value={val}
                  onChange={(e) => updateOption(key as any, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div>
            <Label>Correct Answer</Label>
            <Select
              value={currentQuestion.correctAnswer}
              onValueChange={(val) => updateQuestion('correctAnswer', val)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {['A', 'B', 'C', 'D', 'E'].map(opt => (
                    <SelectItem key={opt} value={opt}>
                      Option {opt}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between mt-6">
            <Button onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
              <ChevronLeft /> Prev
            </Button>

            {currentQuestionIndex === questions.length - 1 ? (
              <div className="flex flex-col items-end">
                {dateError && (
                  <div className="text-red-500 text-sm font-medium mb-2">
                    {dateError}
                  </div>
                )}
                <Button 
                  onClick={handleSubmit} 
                  disabled={isSubmitting || !!dateError}
                  className={dateError ? 'bg-gray-400 cursor-not-allowed opacity-70' : ''}
                >
                  Submit
                </Button>
              </div>
            ) : (
              <Button onClick={handleNext}>
                Next <ChevronRight />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AptitudeInterviewForm
