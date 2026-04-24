"use client";

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Code, TestTube, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react'
import { authenticatedFetch } from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'
import { QueryKeys } from '@/hooks/react-query/keys'

interface TestCase {
  input: string
  expectedOutput: string
}

interface CodingQuestion {
  title: string
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  sampleInput: string
  sampleOutput: string
  constraints: string
  testCases: TestCase[]
}

const CodingInterviewForm = () => {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<'setup' | 'questions'>('setup')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  
  // Assignment details
  const [assignmentName, setAssignmentName] = useState('')
  const [numQuestions, setNumQuestions] = useState('5')
  const [difficultyLevel, setDifficultyLevel] = useState<'Easy' | 'Medium' | 'Hard'>('Medium')
  const [role, setRole] = useState('Software Engineer')
  
  const [questions, setQuestions] = useState<CodingQuestion[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSetup = () => {
    if (!assignmentName.trim()) {
      toast.error('Please enter an assignment name')
      return
    }

    const count = parseInt(numQuestions, 10)
    const initialQuestions: CodingQuestion[] = Array.from({ length: count }, () => ({
      title: '',
      description: '',
      difficulty: difficultyLevel,
      sampleInput: '',
      sampleOutput: '',
      constraints: '',
      testCases: [
        { input: '', expectedOutput: '' },
        { input: '', expectedOutput: '' },
        { input: '', expectedOutput: '' },
      ],
    }))
    setQuestions(initialQuestions)
    setStep('questions')
    setCurrentQuestionIndex(0)
  }

  const updateQuestion = (field: keyof CodingQuestion, value: string | TestCase[]) => {
    const updatedQuestions = [...questions]
    ;(updatedQuestions[currentQuestionIndex] as any)[field] = value
    setQuestions(updatedQuestions)
  }

  const updateTestCase = (testCaseIndex: number, field: keyof TestCase, value: string) => {
    const updatedQuestions = [...questions]
    updatedQuestions[currentQuestionIndex].testCases[testCaseIndex][field] = value
    setQuestions(updatedQuestions)
  }

  const addTestCase = () => {
    const updatedQuestions = [...questions]
    updatedQuestions[currentQuestionIndex].testCases.push({ input: '', expectedOutput: '' })
    setQuestions(updatedQuestions)
  }

  const removeTestCase = (testCaseIndex: number) => {
    if (questions[currentQuestionIndex].testCases.length <= 1) {
      toast.error('At least one test case is required')
      return
    }
    const updatedQuestions = [...questions]
    updatedQuestions[currentQuestionIndex].testCases.splice(testCaseIndex, 1)
    setQuestions(updatedQuestions)
  }

  const validateCurrentQuestion = () => {
    const q = questions[currentQuestionIndex]
    if (!q.title.trim()) {
      toast.error('Question title is required')
      return false
    }
    if (!q.description.trim()) {
      toast.error('Question description is required')
      return false
    }
    if (!q.sampleInput.trim() || !q.sampleOutput.trim()) {
      toast.error('Sample input and output are required')
      return false
    }
    
    const hasValidTestCase = q.testCases.some(tc => tc.input.trim() && tc.expectedOutput.trim())
    if (!hasValidTestCase) {
      toast.error('At least one complete test case is required')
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
    
    // Validate all questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.title.trim() || !q.description.trim()) {
        toast.error(`Question ${i + 1} is incomplete. Please fill all required fields.`)
        setCurrentQuestionIndex(i)
        return
      }
    }

    setIsSubmitting(true)

    try {
      const payload = {
        name: assignmentName.trim(),
        description: `${role} coding assessment with ${questions.length} questions`,
        role: role,
        difficultyLevel: difficultyLevel,
        interviewType: 'Coding Round',
        questions: questions.map((q, index) => ({
          id: (index + 1).toString(),
          title: q.title,
          description: q.description,
          difficulty: q.difficulty,
          inputFormat: 'Standard input',
          outputFormat: 'Standard output',
          constraints: q.constraints || 'No specific constraints',
          sampleTestCases: [
            { 
              input: q.sampleInput, 
              output: q.sampleOutput,
              explanation: `Sample test case for ${q.title}`
            }
          ],
          hiddenTestCases: q.testCases
            .filter((tc) => tc.input.trim() && tc.expectedOutput.trim())
            .map(tc => ({ input: tc.input, output: tc.expectedOutput })),
        })),
      }

      const response = await authenticatedFetch('interview/create/', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create interview' }))
        throw new Error(errorData.error || 'Failed to create interview')
      }

      const data = await response.json()

      toast.success(`Assignment "${assignmentName}" created successfully!`, {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#e7e9fb',
          color: '#065f46',
          padding: '14px 18px',
          borderRadius: '8px',
          fontSize: '15px',
        },
      })

      queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] })
      
      // Reset form
      setStep('setup')
      setAssignmentName('')
      setNumQuestions('5')
      setDifficultyLevel('Medium')
      setRole('Software Engineer')
      setQuestions([])
      setCurrentQuestionIndex(0)

    } catch (error) {
      console.error('Error creating coding interview:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create coding assignment')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Setup Step
  if (step === 'setup') {
    return (
      <div className='relative w-full overflow-hidden'>
        <Card className="flex flex-col w-full max-w-3xl mx-auto z-50 p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-2xl">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-dark dark:text-white text-2xl md:text-3xl font-bold">
              Assignment Setup
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Configure your coding assignment details
            </p>
          </CardHeader>

          <CardContent className="p-0 space-y-6">
            <div className="flex flex-col gap-2">
              <Label className='text-base font-semibold text-gray-900 dark:text-white'>
                Assignment Name <span className="text-red-500">*</span>
              </Label>
              <Input
                type="text"
                value={assignmentName}
                onChange={(e) => setAssignmentName(e.target.value)}
                className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                placeholder="e.g., Array Problems - Week 1, DSA Fundamentals"
                required
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                This name will be displayed to students in their dashboard
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <Label className='text-base font-semibold text-gray-900 dark:text-white'>Number of Questions (Max 10)</Label>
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
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  You can create up to 10 coding questions
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Label className='text-base font-semibold text-gray-900 dark:text-white'>Difficulty Level</Label>
                <Select value={difficultyLevel} onValueChange={(val) => setDifficultyLevel(val as 'Easy' | 'Medium' | 'Hard')}>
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

            <div className="flex flex-col gap-2">
              <Label className='text-base font-semibold text-gray-900 dark:text-white'>Target Role</Label>
              <Input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
                placeholder="e.g., Software Engineer, Backend Developer"
              />
            </div>

            <Button
              onClick={handleSetup}
              disabled={!assignmentName.trim()}
              className="w-full py-6 text-lg font-semibold bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white transition-all duration-300"
            >
              Continue to Add Questions →
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Questions Step with Pagination
  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className='relative w-full overflow-hidden'>
      <Card className="flex flex-col w-full max-w-5xl mx-auto z-50 p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-2xl">
        <CardHeader className="p-0 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-dark dark:text-white text-2xl md:text-3xl font-bold">
                {assignmentName}
              </CardTitle>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</div>
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{Math.round(progress)}%</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-blue-600 dark:bg-blue-500 h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Question Navigation Dots */}
          <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  index === currentQuestionIndex
                    ? 'bg-blue-600 dark:bg-blue-500 w-8'
                    : index < currentQuestionIndex
                    ? 'bg-green-500 dark:bg-green-600'
                    : 'bg-gray-300 dark:bg-gray-600'
                }`}
                title={`Question ${index + 1}`}
              />
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0 space-y-6">
          {/* Question Title */}
          <div className="flex flex-col gap-2">
            <Label className='text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
              <Code className="w-5 h-5" />
              Question Title <span className="text-red-500">*</span>
            </Label>
            <Input
              type="text"
              value={currentQuestion.title}
              onChange={(e) => updateQuestion('title', e.target.value)}
              className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white"
              placeholder="e.g., Two Sum, Reverse Linked List"
              required
            />
          </div>

          {/* Difficulty */}
          <div className="flex flex-col gap-2">
            <Label className='text-base font-semibold text-gray-900 dark:text-white'>Difficulty</Label>
            <Select 
              value={currentQuestion.difficulty} 
              onValueChange={(val) => updateQuestion('difficulty', val as 'Easy' | 'Medium' | 'Hard')}
            >
              <SelectTrigger className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Easy">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      Easy
                    </span>
                  </SelectItem>
                  <SelectItem value="Medium">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                      Medium
                    </span>
                  </SelectItem>
                  <SelectItem value="Hard">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      Hard
                    </span>
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Problem Description */}
          <div className="flex flex-col gap-2">
            <Label className='text-base font-semibold text-gray-900 dark:text-white'>
              Problem Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={currentQuestion.description}
              onChange={(e) => updateQuestion('description', e.target.value)}
              className="text-base bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white min-h-[120px]"
              placeholder="Describe the coding problem in detail. Include what the function should do, input parameters, and expected output..."
              required
            />
          </div>

          {/* Sample Input/Output */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label className='text-base font-semibold text-gray-900 dark:text-white'>
                Sample Input <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={currentQuestion.sampleInput}
                onChange={(e) => updateQuestion('sampleInput', e.target.value)}
                className="text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white min-h-[100px] font-mono"
                placeholder="[2, 7, 11, 15]&#10;target = 9"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label className='text-base font-semibold text-gray-900 dark:text-white'>
                Sample Output <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={currentQuestion.sampleOutput}
                onChange={(e) => updateQuestion('sampleOutput', e.target.value)}
                className="text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white min-h-[100px] font-mono"
                placeholder="[0, 1]"
                required
              />
            </div>
          </div>

          {/* Constraints */}
          <div className="flex flex-col gap-2">
            <Label className='text-base font-semibold text-gray-900 dark:text-white'>Constraints (Optional)</Label>
            <Textarea
              value={currentQuestion.constraints}
              onChange={(e) => updateQuestion('constraints', e.target.value)}
              className="text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white min-h-[80px] font-mono"
              placeholder="- 2 <= nums.length <= 10^4&#10;- -10^9 <= nums[i] <= 10^9&#10;- Only one valid answer exists"
            />
          </div>

          {/* Hidden Test Cases */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className='text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2'>
                <TestTube className="w-5 h-5" />
                Hidden Test Cases <span className="text-red-500">*</span>
              </Label>
              <Button
                type="button"
                onClick={addTestCase}
                variant="outline"
                size="sm"
                className="text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-600"
              >
                + Add Test Case
              </Button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              These test cases will be used to evaluate student submissions (not visible to students)
            </p>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
              {currentQuestion.testCases.map((testCase, testIndex) => (
                <div key={testIndex} className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Test Case {testIndex + 1}
                    </div>
                    {currentQuestion.testCases.length > 1 && (
                      <Button
                        type="button"
                        onClick={() => removeTestCase(testIndex)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <Label className='text-sm text-gray-600 dark:text-gray-400'>Input</Label>
                      <Textarea
                        value={testCase.input}
                        onChange={(e) => updateTestCase(testIndex, 'input', e.target.value)}
                        className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-500 text-gray-900 dark:text-white font-mono min-h-[80px]"
                        placeholder="Test input data..."
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label className='text-sm text-gray-600 dark:text-gray-400'>Expected Output</Label>
                      <Textarea
                        value={testCase.expectedOutput}
                        onChange={(e) => updateTestCase(testIndex, 'expectedOutput', e.target.value)}
                        className="text-sm bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-500 text-gray-900 dark:text-white font-mono min-h-[80px]"
                        placeholder="Expected output..."
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="button"
              onClick={() => setStep('setup')}
              variant="outline"
              className="px-6"
            >
              ← Back to Setup
            </Button>
            
            <div className="flex-1" />

            {currentQuestionIndex > 0 && (
              <Button
                type="button"
                onClick={handlePrevious}
                variant="outline"
                className="px-6"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
            )}

            {currentQuestionIndex < questions.length - 1 ? (
              <Button
                type="button"
                onClick={handleNext}
                className="px-6 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white"
              >
                Next Question
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 !bg-green-600 hover:!bg-green-700 dark:!bg-green-700 dark:hover:!bg-green-800 !text-white font-semibold"
              >
                {isSubmitting ? (
                  'Creating Assignment...'
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Submit Assignment
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CodingInterviewForm

