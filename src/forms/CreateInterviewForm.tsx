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
      label: 'What role are you focusing on?',
      name: 'role',
      type: 'input',
      placeholder: 'e.g., Frontend Developer, Data Scientist',
    },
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
        role: formData.get('role'),
        techStack: formData.get('techStack'),
        experience: formData.get('experience'),
        difficultyLevel: formData.get('difficultyLevel'),
        noOfQuestions: Number.isNaN(noOfQuestions) ? 0 : noOfQuestions,
        interviewType,
        userId: currentUser?.id ? String(currentUser.id) : undefined,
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

