"use client";

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import Loader from '@/components/ui/loader'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/hooks/react-query/keys'
import { authenticatedFetch, getCurrentUser } from '@/lib/api'
import { Clock } from 'lucide-react'

type Question = {
  label: string
  name: string
  type: 'input' | 'select'
  placeholder?: string
  options?: string[]
  defaultOption?: string
}

const mockInterviewQuestions: (Question | Question[])[] = [
  {
    label: 'What type of interview would you like to practice?',
    name: 'type',
    type: 'select',
    options: ['Technical', 'Behavioral', 'System Design', 'Mixed'],
    defaultOption: 'Technical',
  },
  [
    {
      label: 'Which tech stack would you like to focus on?',
      name: 'techStack',
      type: 'input',
      placeholder: 'e.g., React, Node.js, Python',
    },
  ],
  [
    {
      label: 'How many years of experience do you have?',
      name: 'experience',
      type: 'select',
      options: ['0-1 years', '1-3 years', '3-5 years', '5-8 years', '8+ years'],
      defaultOption: '0-1 years',
    },
    {
      label: 'Preferred difficulty level?',
      name: 'difficultyLevel',
      type: 'select',
      options: ['Easy', 'Medium', 'Hard'],
      defaultOption: 'Easy',
    },
  ],
  [
    {
      label: 'Number of questions?',
      name: 'numberOfQuestions',
      type: 'select',
      options: ['5', '8', '10', '15'],
      defaultOption: '5',
    },
    {
      label: 'Interview Title',
      name: 'name',
      type: 'input',
      placeholder: 'e.g., Google Frontend Tech Interview',
    },
  ],
]

const CreateInterviewForm = ({ interviewType = 'Live Voice Interview' }: { interviewType?: string }) => {
  const [isPending, setIsPending] = useState(false)
  const queryClient = useQueryClient()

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsPending(true)

    try {
      const formData = new FormData(event.currentTarget)
      const currentUser = await getCurrentUser()
      const numberOfQuestionsStr = formData.get('numberOfQuestions') as string
      const noOfQuestions = numberOfQuestionsStr ? parseInt(numberOfQuestionsStr, 10) : 0

      const payload = {
        name: formData.get('name'),
        type: formData.get('type'),
        techStack: formData.get('techStack'),
        experience: formData.get('experience'),
        difficultyLevel: formData.get('difficultyLevel'),
        noOfQuestions: Number.isNaN(noOfQuestions) ? 0 : noOfQuestions,
        interviewType,
        userId: currentUser?.id ? String(currentUser.id) : undefined,
        startDate: startDate || null,
        endDate: endDate || null,
        duration: parseInt(duration, 10),
        timeLimitPerQuestion: parseInt(timeLimitPerQuestion, 10),
        autoSubmit: autoSubmit,
        allowLateEntry: allowLateEntry,
        recurring: recurring,
        candidateAccessTiming: candidateAccessTiming,
        showCountdown: showCountdown,
      }

      const response = await authenticatedFetch('interview/gemini/', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create interview' }))
        throw new Error(errorData.error || 'Failed to create interview')
      }

      toast.success('Interview Created Successfully!', {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#e7e9fb',
          color: '#065f46',
          padding: '14px 18px',
          borderRadius: '8px',
          fontSize: '15px',
        },
        className: 'shadow-lg',
      })
      queryClient.refetchQueries({ queryKey: [QueryKeys.fetch_interview] })
      event.currentTarget.reset()
      setStartDate('')
      setEndDate('')
      setDuration('30')
      setTimeLimitPerQuestion('0')
      setAutoSubmit(true)
      setAllowLateEntry('allow')
      setRecurring('none')
      setCandidateAccessTiming('window')
      setShowCountdown(true)
    } catch (error) {
      console.error('Create interview error:', error)
      toast.error(error instanceof Error ? error.message : 'Error occurred, please try again')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className='relative w-full overflow-hidden'>
      <Card className="flex flex-col w-full max-w-4xl z-50 p-4 bg-transparent border-none shadow-none">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-dark dark:text-white text-xl md:text-2xl text-center md:text-left">
            Customize your interview to suit your needs.
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <input type="hidden" name="interviewType" value={interviewType} />
            {mockInterviewQuestions.map((item, index) => {
              if (Array.isArray(item)) {
                return (
                  <section key={index} className="flex flex-col gap-4 md:flex-row md:gap-6 w-full">
                    {item.map((question, subIndex) => (
                      <div key={`${index}-${subIndex}`} className="flex flex-col justify-between w-full md:flex-1 gap-2">
                        <Label className='leading-5 text-gray-900 dark:text-white' htmlFor={question.name}>{question.label}</Label>
                        {question.type === 'input' ? (
                          <Input
                            type="text"
                            name={question.name}
                            className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                            placeholder={question.placeholder || ''}
                            required
                          />
                        ) : (
                          question.type === 'select' && Array.isArray(question.options) && (
                            <Select name={question.name} required defaultValue={question.defaultOption}>
                              <SelectTrigger className="w-full bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                                <SelectValue placeholder={question.defaultOption} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  {question.options.map((option, i) => (
                                    <SelectItem key={i} value={option}>
                                      {option}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          )
                        )}
                      </div>
                    ))}
                  </section>
                )
              }

              const question = item
              return (
                <section key={index} className="flex flex-col justify-between gap-2 w-full">
                  <Label className='leading-5 text-gray-900 dark:text-white' htmlFor={question.name}>{question.label}</Label>
                  {question.type === 'input' ? (
                    <Input
                      type="text"
                      name={question.name}
                      className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                      placeholder={question.placeholder || ''}
                      required
                    />
                  ) : (
                    question.type === 'select' &&
                    Array.isArray(question.options) && (
                      <Select name={question.name} required defaultValue={question.defaultOption}>
                        <SelectTrigger className="w-full bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                          <SelectValue placeholder={question.options[0]} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {question.options.map((option, i) => (
                              <SelectItem key={i} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )
                  )}
                </section>
              )
            })}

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
                    onChange={(e) => setStartDate(e.target.value)}
                    className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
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
                    onChange={(e) => setEndDate(e.target.value)}
                    className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Duration */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Interview Duration
                  </Label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger className="w-full bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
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
                    className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                    placeholder="0 for no limit"
                  />
                </div>

                {/* Late Entry Selection */}
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-semibold text-gray-900 dark:text-white">
                    Late Entry Policy
                  </Label>
                  <Select value={allowLateEntry} onValueChange={setAllowLateEntry}>
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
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
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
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
                    <SelectTrigger className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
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

            <Button
              type="submit"
              className="p-4 text-base md:text-lg flex font-medium hover:bg-[#cfd5f0] dark:hover:bg-gray-700 transition-all duration-300 hover:text-black dark:hover:text-white w-full md:w-auto bg-blue-600 dark:bg-blue-700 text-white dark:text-white"
            >
              {isPending ? (
                <span className='flex-1'>
                  Creating your Interview , Please Wait ...
                </span>
              ) : (
                <span className='flex-1'>
                  Create Interview
                </span>
              )}

              {isPending && (
                <div className="flex w-10 relative items-center justify-center">
                  <Loader />
                </div>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default CreateInterviewForm

