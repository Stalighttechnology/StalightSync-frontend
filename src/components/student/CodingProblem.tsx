'use client'

import React, { useState, useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { Check } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SubmissionSuccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  message?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onSecondaryAction?: () => void;
  secondaryActionHref?: string;
}

const SubmissionSuccessPopup = ({
  isOpen,
  onClose,
  title = 'Problem Solved!',
  subtitle = 'Successfully Completed!',
  message = 'Your code has been saved and marked as completed. Great job!',
  primaryButtonText = 'Continue Coding',
  secondaryButtonText,
  onSecondaryAction,
  secondaryActionHref,
}: SubmissionSuccessPopupProps) => {
  const [showCheckmark, setShowCheckmark] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowCheckmark(false);
      const timer = setTimeout(() => setShowCheckmark(true), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div
            className={`w-40 h-40 bg-purple-400 rounded-full opacity-0 transition-all duration-500 ${
              showCheckmark ? 'opacity-20 scale-100' : 'scale-50'
            }`}
            style={{
              filter: 'blur(40px)',
            }}
          />
        </div>
      </div>

      <div className="relative z-10 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden max-w-md w-full">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 pt-8 pb-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 dark:bg-gray-700/10 rounded-full -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 dark:bg-gray-700/10 rounded-full -ml-12 -mb-12" />

          <div className="relative z-10 flex justify-center mb-4">
            <div
              className={`relative w-20 h-20 transition-all duration-500 ${
                showCheckmark ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
            >
              <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-full animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-12 h-12 text-purple-600 font-bold" strokeWidth={3} />
              </div>
            </div>
          </div>

          <h2
            className={`text-3xl font-bold text-white transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {title}
          </h2>
        </div>

        <div className="px-8 py-8 text-center space-y-6">
          <div
            className={`transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <p className="text-2xl font-bold text-purple-600 mb-2">{subtitle}</p>
            <p className="text-gray-600">{message}</p>
          </div>

          <div
            className={`bg-purple-50 rounded-xl p-4 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: '100ms',
            }}
          >
            <div className="flex items-center justify-center gap-2 text-purple-700">
              <div className="w-2 h-2 bg-purple-600 rounded-full" />
              <span className="font-medium">All test cases passed</span>
              <div className="w-2 h-2 bg-purple-600 rounded-full" />
            </div>
          </div>

          <div
            className={`space-y-3 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: '200ms',
            }}
          >
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              {primaryButtonText}
            </button>
            {secondaryButtonText && secondaryActionHref ? (
              <Link
                to={secondaryActionHref}
                onClick={onSecondaryAction}
                className="block w-full px-6 py-3 bg-white text-purple-700 font-semibold rounded-xl border border-purple-200 hover:bg-purple-50 transition-all duration-300"
              >
                {secondaryButtonText}
              </Link>
            ) : null}
            {secondaryButtonText && !secondaryActionHref && onSecondaryAction ? (
              <button
                onClick={onSecondaryAction}
                className="w-full px-6 py-3 bg-white text-purple-700 font-semibold rounded-xl border border-purple-200 hover:bg-purple-50 transition-all duration-300"
              >
                {secondaryButtonText}
              </button>
            ) : null}
            <p className="text-xs text-gray-500">
              You can code and submit again if you want to improve your solution
            </p>
          </div>
        </div>

        <div className="absolute top-0 right-0 w-1 h-20 bg-gradient-to-b from-purple-400 to-transparent" />
      </div>
    </div>
  );
};

import { authenticatedFetch, createProblemSubmission, executeCode, fetchProblemSubmissions, findLatestProblemSubmission, getProblemSubmissionKey, type SupportedExecutionLanguage } from '@/lib/api'
import { problemsData, type Problem } from '@/lib/problems-data'

interface TestCase {
  input: string
  expectedOutput: string
  description: string
}

function normalizeTokens(output: string): string[] {
  return output
    .replace(/\r/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort()
}

function judge(userOutput: string, expectedOutput: string): boolean {
  const userTokens = normalizeTokens(userOutput)
  const expectedTokens = normalizeTokens(expectedOutput)

  if (userTokens.length !== expectedTokens.length) return false

  for (let i = 0; i < userTokens.length; i++) {
    if (userTokens[i] !== expectedTokens[i]) return false
  }

  return true
}

export default function CodingProblemPage() {
  const params = useParams()
  const topic = params.topic as string
  const id = parseInt(params.id as string)
  const formattedTopicName = topic.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

  const [problem, setProblem] = useState<Problem | null>(null)
  const [loading, setLoading] = useState(true)
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState<SupportedExecutionLanguage>('python')
  const [output, setOutput] = useState('Run the code to see results.')
  const [isRunning, setIsRunning] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [testResults, setTestResults] = useState<{ passed: number; total: number } | null>(null)
  const [fontSize, setFontSize] = useState(14)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [allPassed, setAllPassed] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [submissionModal, setSubmissionModal] = useState<{
    open: boolean
    status: 'failed' | 'error' | 'success'
    title: string
    message?: string
  }>({
    open: false,
    status: 'failed',
    title: '',
  })
  const editorRef = useRef<any>(null)

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true)
        setProblem(null)
        setOutput('Run the code to see results.')
        setTestResults(null)
        setAllPassed(false)
        setIsCompleted(false)
        setShowHint(false)
        setShowSuccessPopup(false)
        setSubmissionModal(prev => ({ ...prev, open: false }))

        const topicProblems = problemsData[topic] || []
        const foundProblem = topicProblems.find((p: Problem) => p.id === id)
        if (foundProblem) {
          setProblem(foundProblem)

          const fullProblemId = getProblemSubmissionKey('coding', topic, id)
          const submissions = await fetchProblemSubmissions()
          const savedSubmission = findLatestProblemSubmission(submissions, fullProblemId)

          if (savedSubmission) {
            setCode(String(savedSubmission.code ?? ''))
            if (savedSubmission.language === 'python' || savedSubmission.language === 'javascript') {
              setLanguage(savedSubmission.language)
            }
            setIsCompleted(true)
            setOutput(
              savedSubmission.created_at
                ? `Submitted on ${new Date(savedSubmission.created_at).toLocaleString()}`
                : 'Previously submitted solution loaded.'
            )
            return
          }
          
          // Try to load previously saved code
          const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const savedCode = localStorage.getItem(`code-${slug}-${id}`)
          
          if (savedCode) {
            setCode(savedCode)
          } else if (language === 'javascript') {
            setCode(`const fs = require('fs');\n\n// Write your solution here\n`)
          } else {
            setCode('# Write your python code here')
          }
        }
      } catch (error) {
        console.error('Error fetching problem:', error)
      } finally {
        setLoading(false)
      }
    }

    if (topic && id) {
      fetchProblem()
    }
  }, [topic, id])

  useEffect(() => {
    const checkCompleted = async () => {
      try {
        const submissions = await fetchProblemSubmissions();
          const fullProblemId = getProblemSubmissionKey('coding', topic, id);
          const isSolved = submissions.some((sub: any) => sub.problem_id === fullProblemId);
          setIsCompleted(isSolved);
      } catch (error) {
        console.error('Error fetching submissions:', error);
      }
    };

    if (topic && id) {
      checkCompleted();
    }
  }, [topic, id])

  useEffect(() => {
    if (showHint && problem) {
       // Hints are currently not centralized in problemsData, but we can add a generic one
       const comment = language === 'python' ? '#' : '//'
       setCode(`${comment} Hint: Think about the ${problem.title} logic.\n${code}`)
    } else if (language === 'javascript' && problem && !showHint && !isCompleted) {
      setCode(`const fs = require('fs');\n\n// Write your solution here\n`)
    } else if (!problem) {
      setCode('')
    }
  }, [showHint, language, problem, isCompleted])

  const handleCodeChange = (value: string | undefined) => {
    const newCode = value || ''
    setCode(newCode)
    
    // Save code to localStorage
    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    localStorage.setItem(`code-${slug}-${id}`, newCode)
    
    // If code has been modified after successful submission, reset the passed state
    if (isCompleted && allPassed) {
      setAllPassed(false)
      setTestResults(null)
      setOutput('Run the code again to validate your changes.')
    }
  }

  const problemDetails = problem?.details || {
    explanation: 'Loading...',
    inputFormat: 'Loading...',
    outputFormat: 'Loading...',
    sampleInput: 'Loading...',
    sampleOutput: 'Loading...'
  }

  const testCases = problem?.testCases || []

  const submitCode = async () => {
    console.log('[submitCode] testResults:', testResults, 'allPassed:', allPassed)
    if (!testResults) {
      setSubmissionModal({
        open: true,
        status: 'failed',
        title: 'Run Test Cases First',
        message: 'Please run your code before submitting so we can validate the test cases.',
      })
      return
    }

    if (!allPassed) {
      setSubmissionModal({
        open: true,
        status: 'failed',
        title: 'Wrong Answer',
        message: 'Some test cases failed. Please fix them before submitting.',
      })
      return
    }

    setIsSubmitting(true)
    try {
      await createProblemSubmission({
        problemType: 'coding',
        topic,
        problemId: id,
        language,
        code,
        status: allPassed ? 'passed' : 'submitted',
      })

      const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      localStorage.setItem(`code-${slug}-${id}`, code)
      setIsCompleted(true)
      setShowSuccessPopup(true)
      
      setSubmissionModal({
        open: true,
        status: 'success',
        title: 'Success!',
        message: 'Your code has been submitted successfully.',
      })
    } catch (error) {
      console.error('Error submitting problem:', error)
      setSubmissionModal({
        open: true,
        status: 'error',
        title: 'Submission Error',
        message: error instanceof Error ? error.message : 'Failed to save your solution.',
      })
      const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      localStorage.setItem(`code-${slug}-${id}`, code)
    } finally {
      setIsSubmitting(false)
    }
  }

  const runCode = async () => {
    setIsRunning(true)
    setOutput('Running code...')
    setTestResults(null)

    const results: string[] = []
    let passedCount = 0

    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i]
      try {
        const runResult = await executeCode({
          language,
          code,
          input: testCase.input,
        })

        if (runResult.stderr) {
          results.push(`Test ${i + 1}: Error - ${runResult.stderr}`)
        } else {
          const userOutput = String(runResult.stdout || '').replace(/\r\n/g, '\n')
          const expectedOutput = testCase.expectedOutput.replace(/\r\n/g, '\n')
          const passed = judge(userOutput, expectedOutput)

          if (passed) {
            results.push(`Test ${i + 1}: PASSED`)
            passedCount++
          } else {
            results.push(`Test ${i + 1}: FAILED - Expected: "${expectedOutput.trim()}", Got: "${userOutput.trim()}"`)
          }
        }
      } catch (error) {
        results.push(`Test ${i + 1}: Error - ${error}`)
      }
    }

    setTestResults({ passed: passedCount, total: testCases.length })
    setOutput(results.join('\n'))
    const passedAll = passedCount === testCases.length
    setAllPassed(passedAll)
    console.log('[runCode] results:', results, 'passedCount:', passedCount, 'total:', testCases.length, 'allPassed:', passedAll)
    setIsRunning(false)
  }

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading problem...</p>
        </div>
      </div>
    )
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Problem Not Found</h1>
          <p className="text-gray-600 dark:text-gray-400">The requested problem could not be found.</p>
        </div>
      </div>
    )
  }

  const topicProblems = problemsData[topic] || []
  const currentProblemIndex = topicProblems.findIndex((p: Problem) => p.id === id)
  const nextProblem = currentProblemIndex >= 0 ? topicProblems[currentProblemIndex + 1] : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-gray-900 dark:to-gray-950">
      {problem?.solved && (
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 border-b border-purple-200 dark:border-purple-700 px-4 py-4">
          <div className="container mx-auto">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✓</span>
              <div>
                <p className="font-semibold text-purple-900 dark:text-purple-200">Previously Solved</p>
                <p className="text-sm text-purple-700 dark:text-purple-300">You can re-solve this problem to practice or improve your solution.</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Coding Problem</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{problem.title}</p>
          </div>
          <Link to={`/learn-practice/${topic}`}>
            <Button variant="outline" className="cursor-pointer !bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700">Back to {formattedTopicName}</Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{problem.title}</h2>
                {isCompleted && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                    Completed
                  </span>
                )}
              </div>
              <span className={`inline-flex w-fit mt-3 items-center px-3 py-1 rounded-full text-xs font-medium ${
                problem.difficulty === 'Easy' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700' :
                problem.difficulty === 'Medium' ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700' :
                'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700'
              }`}>
                {problem.difficulty}
              </span>

              <div className="space-y-4 mt-6">
                <div>
                  <h3 className="font-semibold mb-2">Problem Explanation</h3>
                  <p className="text-gray-700 dark:text-gray-300">{problemDetails.explanation}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Input Format</h4>
                    <p className="text-sm">{problemDetails.inputFormat}</p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Output Format</h4>
                    <p className="text-sm">{problemDetails.outputFormat}</p>
                  </div>
                </div>

                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                  <h4 className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">Sample Input</h4>
                  <pre className="text-sm font-mono">{problemDetails.sampleInput}</pre>
                </div>

                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800">
                  <h4 className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider mb-2">Sample Output</h4>
                  <pre className="text-sm font-mono">{problemDetails.sampleOutput}</pre>
                </div>

                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-fit text-blue-600 dark:text-blue-400 p-0 h-auto hover:bg-transparent"
                  onClick={() => setShowHint(!showHint)}
                >
                  {showHint ? 'Hide Hint' : 'Need a Hint?'}
                </Button>
              </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Language:</span>
                <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded uppercase">{language}</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="text-xs"
              >
                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </Button>
            </div>

            <div className={`bg-white dark:bg-gray-800 border rounded-lg overflow-hidden mt-4 ${isFullscreen ? 'h-[calc(100vh-120px)]' : ''}`}>
              <Editor
                key={`${topic}-${id}-${language}`}
                height={isFullscreen ? "100%" : "400px"}
                language={language}
                value={code}
                onChange={handleCodeChange}
                onMount={handleEditorDidMount}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </div>

            {!isFullscreen && (
              <>
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-sm">Output</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-black border border-slate-700 p-4 rounded-md text-sm font-mono whitespace-pre-wrap break-words max-h-[280px] overflow-y-auto">
                      {output.split('\n').map((line, i) => {
                        const lower = String(line).toLowerCase();
                        const isFailed = lower.includes('failed') || lower.includes('error');
                        const isPassed = lower.includes('passed');

                        return (
                          <div
                            key={i}
                            className={isFailed ? 'text-red-400' : 'text-white'}
                            style={
                              // Use a direct inline color for PASSED lines so parent styles can't override it.
                              isPassed && !isFailed ? { color: '#4ade80' } : undefined
                            }
                          >
                            {line}
                          </div>
                        )
                      })}
                    </pre>
                  </CardContent>
                </Card>

                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between bg-white dark:bg-gray-800 p-4 rounded-lg border mt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      onClick={runCode}
                      disabled={isRunning}
                      className="!bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                      {isRunning ? 'Running...' : 'Run Code'}
                    </Button>
                    <Button
                      disabled={isRunning || isSubmitting || code.trim().length === 0 || !allPassed}
                      onClick={submitCode}
                      className="!bg-green-600 hover:!bg-green-700 !text-white"
                      title={!allPassed ? 'Run tests and ensure all cases pass to submit' : undefined}
                    >
                      {isSubmitting
                        ? 'Submitting...'
                        : !allPassed
                        ? 'Run & Pass Tests to Submit'
                        : isCompleted
                        ? 'Submit Code'
                        : 'Save & Submit'}
                    </Button>
                    {isCompleted && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="!bg-gray-700 !text-white hover:!bg-gray-800"
                        onClick={() => {
                          setCode('')
                          setAllPassed(false)
                          setTestResults(null)
                          setOutput('Run the code to see results.')
                          setIsCompleted(false)
                          setShowSuccessPopup(false)
                        }}
                      >
                        Clear & Start Over
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setFontSize(Math.max(10, fontSize - 2))} className="text-gray-600 hover:text-gray-800">A-</button>
                      <span className="text-sm">{fontSize}px</span>
                      <button onClick={() => setFontSize(Math.min(24, fontSize + 2))} className="text-gray-600 hover:text-gray-800">A+</button>
                    </div>

                    <Select value={language} onValueChange={(value) => setLanguage(value as SupportedExecutionLanguage)}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <SubmissionSuccessPopup
        isOpen={showSuccessPopup}
        onClose={() => setShowSuccessPopup(false)}
        title="Coding Problem Solved!"
        subtitle="Code Executed Successfully!"
        message="Your code has been saved and marked as completed. Great job on this problem."
        primaryButtonText="Continue Coding"
        secondaryButtonText={nextProblem ? 'Next Question ->' : undefined}
        secondaryActionHref={nextProblem ? `/coding-problem/${topic}/${nextProblem.id}` : undefined}
        onSecondaryAction={nextProblem ? () => setShowSuccessPopup(false) : undefined}
      />

      {submissionModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))} />
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl border p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${submissionModal.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                  {submissionModal.status === 'failed' ? 'Wrong Answer' : 'Submission Error'}
                </div>
                {submissionModal.message && <div className="mt-3 text-sm text-gray-700">{submissionModal.message}</div>}
              </div>
              <button type="button" onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))} className="text-gray-500 hover:text-gray-800 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
