'use client'

import React, { useState, useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { Check, Sun, Moon } from 'lucide-react'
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div
            className={`w-32 h-32 bg-[#c084fc] rounded-full opacity-0 transition-all duration-500 ${
              showCheckmark ? 'opacity-20 scale-100' : 'scale-50'
            }`}
            style={{
              filter: 'blur(30px)',
            }}
          />
        </div>
      </div>

      <div className="relative z-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-w-[380px] w-full animate-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 pt-6 pb-5 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 dark:bg-gray-700/10 rounded-full -mr-14 -mt-14" />
          <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 dark:bg-gray-700/10 rounded-full -ml-10 -mb-10" />

          <div className="relative z-10 flex justify-center mb-3">
            <div
              className={`relative w-14 h-14 transition-all duration-500 ${
                showCheckmark ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
            >
              <div className="absolute inset-0 bg-white dark:bg-slate-900 rounded-full animate-pulse shadow-md" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-8 h-8 text-[#9333ea] dark:text-[#a855f7] font-bold" strokeWidth={3.5} />
              </div>
            </div>
          </div>

          <h2
            className={`text-xl font-extrabold text-white transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
            {title}
          </h2>
        </div>

        <div className="px-6 py-6 text-center space-y-4">
          <div
            className={`transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
            <p className="text-base font-bold text-[#9333ea] dark:text-[#c084fc] mb-1">{subtitle}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-1">{message}</p>
          </div>

          <div
            className={`bg-purple-50 dark:bg-purple-950/20 rounded-xl p-3 border border-purple-100/30 dark:border-purple-900/20 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
            style={{
              transitionDelay: '100ms',
            }}
          >
            <div className="flex items-center justify-center gap-2 text-[#9333ea] dark:text-[#c084fc]">
              <div className="w-1.5 h-1.5 bg-[#9333ea] dark:bg-[#c084fc] rounded-full" />
              <span className="font-bold text-xs">All test cases passed</span>
              <div className="w-1.5 h-1.5 bg-[#9333ea] dark:bg-[#c084fc] rounded-full" />
            </div>
          </div>

          <div
            className={`space-y-2.5 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
            style={{
              transitionDelay: '200ms',
            }}
          >
            <button
              onClick={onClose}
              className="w-full h-10 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs rounded-xl hover:shadow-md transition-all duration-200 transform hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              {primaryButtonText}
            </button>
            {secondaryButtonText && secondaryActionHref ? (
              <Link
                to={secondaryActionHref}
                onClick={onSecondaryAction}
                className="flex items-center justify-center w-full h-10 bg-white dark:bg-slate-800 text-[#9333ea] dark:text-[#c084fc] font-bold text-xs rounded-xl border border-purple-100 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-slate-700/50 transition-all duration-200"
              >
                {secondaryButtonText}
              </Link>
            ) : null}
            {secondaryButtonText && !secondaryActionHref && onSecondaryAction ? (
              <button
                onClick={onSecondaryAction}
                className="w-full h-10 bg-white dark:bg-slate-800 text-[#9333ea] dark:text-[#c084fc] font-bold text-xs rounded-xl border border-purple-100 dark:border-slate-700 hover:bg-purple-50 dark:hover:bg-slate-700/50 transition-all duration-200 cursor-pointer"
              >
                {secondaryButtonText}
              </button>
            ) : null}
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              You can code and submit again if you want to improve your solution
            </p>
          </div>
        </div>

        <div className="absolute top-0 right-0 w-1 h-16 bg-gradient-to-b from-purple-400 to-transparent" />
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
  const [fullscreenTheme, setFullscreenTheme] = useState<'dark' | 'light'>('light')
  const isLightMode = isFullscreen && fullscreenTheme === 'light'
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
      setSubmissionModal(prev => ({ ...prev, open: false }))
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans pb-12">
      {problem?.solved && (
        <div className="bg-purple-50/80 dark:bg-purple-950/20 border-b border-purple-100 dark:border-purple-900/40 px-6 py-3.5 transition-all duration-300">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <Check className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" strokeWidth={3} />
            <div>
              <p className="font-semibold text-sm text-purple-900 dark:text-purple-200">Previously Solved</p>
              <p className="text-xs text-purple-700/80 dark:text-purple-400/80">You have completed this challenge. You can re-solve this problem to practice or improve your solution.</p>
            </div>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
              <span>Coding Practice</span>
              <span>•</span>
              <span>{formattedTopicName}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-slate-900 dark:text-white">{problem.title}</h1>
          </div>
          <Link to={`/learn-practice/${topic}`}>
            <Button variant="outline" className="cursor-pointer !bg-white hover:!bg-slate-50 !text-slate-700 !border-slate-200 hover:!border-purple-500 hover:!text-purple-600 dark:!bg-slate-900 dark:!text-slate-300 dark:!border-slate-800 dark:hover:!bg-slate-800 dark:hover:!text-white transition-all duration-200 rounded-xl px-5 py-2.5 font-semibold shadow-sm">
              ← Back to {formattedTopicName}
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Column: Problem details */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-md p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Problem Description</h2>
                <div className="flex gap-2">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                    problem.difficulty === 'Easy' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50' :
                    problem.difficulty === 'Medium' ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/50' :
                    'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/50'
                  }`}>
                    {problem.difficulty}
                  </span>
                  {isCompleted && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50">
                      Completed
                    </span>
                  )}
                </div>
              </div>

              <div className="text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-medium">
                {problemDetails.explanation}
              </div>
              
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Input Format</h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{problemDetails.inputFormat}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/60">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Output Format</h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{problemDetails.outputFormat}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  <div className="p-4 bg-slate-950 dark:bg-slate-950 rounded-xl border border-slate-800 text-slate-100 font-mono">
                    <h4 className="text-[10px] font-bold text-[#ff59f9] uppercase tracking-widest mb-2 font-sans">Sample Input</h4>
                    <pre className="text-xs leading-normal whitespace-pre-wrap">{problemDetails.sampleInput}</pre>
                  </div>

                  <div className="p-4 bg-slate-950 dark:bg-slate-950 rounded-xl border border-slate-800 text-slate-100 font-mono">
                    <h4 className="text-[10px] font-bold text-[#22c55e] uppercase tracking-widest mb-2 font-sans">Sample Output</h4>
                    <pre className="text-xs leading-normal whitespace-pre-wrap">{problemDetails.sampleOutput}</pre>
                  </div>
                </div>

                <div className="pt-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 p-0 h-auto hover:bg-transparent font-bold text-xs gap-1.5 cursor-pointer"
                    onClick={() => setShowHint(!showHint)}
                  >
                    💡 {showHint ? 'Hide Hint' : 'Need a Hint?'}
                  </Button>
                </div>
              </div>
          </div>
 
          {/* Right Column: Code Editor & Execution */}
          <div className="flex flex-col gap-4">
            {/* Integrated IDE Container */}
            <div className={`overflow-hidden shadow-lg flex ${
              isFullscreen
                ? 'fixed inset-0 z-50 h-screen w-screen rounded-none border-none flex-row'
                : 'bg-slate-950 border border-slate-800 rounded-2xl flex-col'
            } ${isLightMode ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'}`}>
              
              {/* Fullscreen Description Panel (Left Side) */}
              {isFullscreen && (
                <div className={`w-full md:w-[45%] h-full border-r overflow-y-auto p-6 flex flex-col gap-5 shadow-sm ${
                  isLightMode
                    ? 'border-slate-300 bg-white text-slate-800'
                    : 'border-slate-850 bg-slate-900/40 text-slate-300'
                }`}>
                  <div className={`flex items-center justify-between border-b pb-4 ${isLightMode ? 'border-slate-150' : 'border-slate-800'}`}>
                    <div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${isLightMode ? 'text-purple-650' : 'text-purple-400'}`}>{formattedTopicName}</span>
                      <h2 className={`text-xl font-extrabold mt-1 ${isLightMode ? 'text-slate-900' : 'text-white'}`}>{problem.title}</h2>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      isLightMode
                        ? problem.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-700 border-emerald-205' : problem.difficulty === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-205' : 'bg-rose-50 text-rose-700 border-rose-205'
                        : problem.difficulty === 'Easy' ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/30' : problem.difficulty === 'Medium' ? 'bg-amber-950/20 text-amber-400 border-amber-900/30' : 'bg-rose-950/20 text-rose-400 border-rose-900/30'
                    }`}>
                      {problem.difficulty}
                    </span>
                  </div>

                  <div className={`text-sm leading-relaxed whitespace-pre-wrap font-medium ${isLightMode ? 'text-slate-700' : 'text-slate-300'}`}>
                    {problemDetails.explanation}
                  </div>

                  <div className={`space-y-4 pt-4 border-t ${isLightMode ? 'border-slate-150' : 'border-slate-800'}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className={`p-3 rounded-xl border ${isLightMode ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950/50 border-slate-800 text-slate-350'}`}>
                        <h4 className={`text-[9px] font-bold uppercase tracking-widest mb-1.5 ${isLightMode ? 'text-slate-400' : 'text-slate-500'}`}>Input Format</h4>
                        <p className="text-xs font-medium leading-relaxed">{problemDetails.inputFormat}</p>
                      </div>
                      <div className={`p-3 rounded-xl border ${isLightMode ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950/50 border-slate-800 text-slate-350'}`}>
                        <h4 className={`text-[9px] font-bold uppercase tracking-widest mb-1.5 ${isLightMode ? 'text-slate-400' : 'text-slate-500'}`}>Output Format</h4>
                        <p className="text-xs font-medium leading-relaxed">{problemDetails.outputFormat}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <div className={`p-3 rounded-xl border font-mono ${isLightMode ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-100'}`}>
                        <h4 className={`text-[9px] font-bold uppercase tracking-widest mb-1 font-sans ${isLightMode ? 'text-purple-600' : 'text-[#ff59f9]'}`}>Sample Input</h4>
                        <pre className="text-xs leading-normal whitespace-pre-wrap">{problemDetails.sampleInput}</pre>
                      </div>

                      <div className={`p-3 rounded-xl border font-mono ${isLightMode ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-100'}`}>
                        <h4 className={`text-[9px] font-bold uppercase tracking-widest mb-1 font-sans ${isLightMode ? 'text-emerald-600' : 'text-[#22c55e]'}`}>Sample Output</h4>
                        <pre className="text-xs leading-normal whitespace-pre-wrap">{problemDetails.sampleOutput}</pre>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Editor + Console Panel (Right Side) */}
              <div className={`flex flex-col flex-1 h-full ${isFullscreen ? 'h-screen overflow-hidden' : ''} ${isLightMode ? 'bg-slate-50' : 'bg-slate-950'}`}>
                
                {/* IDE Header */}
                <div className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none shrink-0 border-b ${isLightMode ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'}`}>
                  <div className="flex items-center gap-3">
                    {/* Language Selector */}
                    <Select value={language} onValueChange={(value) => setLanguage(value as SupportedExecutionLanguage)}>
                      <SelectTrigger className={`w-32 font-bold text-xs h-8 focus:ring-0 focus:outline-none ${isLightMode ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50' : 'bg-slate-950 border-slate-800 text-slate-200'}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={`rounded-xl ${isLightMode ? 'bg-white border-slate-300 text-slate-700' : 'bg-slate-900 border-slate-800 text-slate-200'}`}>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Font Size controls */}
                    <div className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border ${isLightMode ? 'bg-white border-slate-300' : 'bg-slate-950/60 border-slate-800/80'}`}>
                      <button onClick={() => setFontSize(Math.max(10, fontSize - 2))} className={`${isLightMode ? 'text-slate-500 hover:text-slate-800' : 'text-slate-400 hover:text-white'} text-[10px] font-black select-none px-1`}>A-</button>
                      <span className={`text-[10px] font-bold select-none ${isLightMode ? 'text-slate-600' : 'text-slate-350'}`}>{fontSize}px</span>
                      <button onClick={() => setFontSize(Math.min(24, fontSize + 2))} className={`${isLightMode ? 'text-slate-500 hover:text-slate-800' : 'text-slate-400 hover:text-white'} text-[10px] font-black select-none px-1`}>A+</button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isCompleted && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`rounded-lg px-3 h-8 text-xs font-bold border cursor-pointer ${isLightMode ? 'bg-white hover:bg-slate-50 text-slate-600 border-slate-300' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700/60'}`}
                        onClick={() => {
                          setCode('')
                          setAllPassed(false)
                          setTestResults(null)
                          setOutput('Run the code to see results.')
                          setIsCompleted(false)
                          setShowSuccessPopup(false)
                        }}
                      >
                        Clear & Restart
                      </Button>
                    )}

                    {isFullscreen && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setFullscreenTheme(fullscreenTheme === 'light' ? 'dark' : 'light')}
                        className={`h-8 w-8 p-0 border rounded-lg cursor-pointer flex items-center justify-center transition-colors duration-200 ${
                          isLightMode
                            ? 'text-slate-600 hover:text-slate-850 bg-white hover:bg-slate-50 border-slate-300'
                            : 'text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 border-slate-800/60'
                        }`}
                        title={fullscreenTheme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
                      >
                        {fullscreenTheme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      </Button>
                    )}
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setIsFullscreen(!isFullscreen)}
                      className={`text-xs font-bold px-3 h-8 border rounded-lg cursor-pointer ${isLightMode ? 'text-slate-600 hover:text-slate-800 bg-white hover:bg-slate-50 border-slate-300' : 'text-slate-400 hover:text-white bg-slate-800/40 hover:bg-slate-800 border-slate-800/60'}`}
                    >
                      {isFullscreen ? 'Exit Fullscreen' : '💻 Fullscreen'}
                    </Button>
                  </div>
                </div>

                {/* Editor Content Area (Split Editor vs Console if Fullscreen) */}
                <div className={`flex flex-1 min-h-0 ${isFullscreen ? 'flex-row' : 'flex-col'}`}>
                  <div className="relative flex-1 min-h-0">
                    <Editor
                      key={`${topic}-${id}-${language}`}
                      height={isFullscreen ? "100%" : "400px"}
                      language={language}
                      value={code}
                      onChange={handleCodeChange}
                      onMount={handleEditorDidMount}
                      theme={isLightMode ? "light" : "vs-dark"}
                      options={{
                        minimap: { enabled: false },
                        fontSize,
                        lineNumbers: 'on',
                        roundedSelection: true,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                        padding: { top: 10 }
                      }}
                    />
                  </div>

                  {/* If fullscreen, render the output drawer directly inside the split editor pane */}
                  {isFullscreen && (
                    <div className={`w-[35%] border-l flex flex-col h-full shrink-0 ${isLightMode ? 'border-slate-300 bg-white' : 'border-slate-800 bg-slate-950'}`}>
                      <div className={`px-4 py-2.5 border-b flex items-center justify-between shrink-0 ${isLightMode ? 'bg-slate-100 border-slate-300' : 'bg-slate-900 border-slate-800'}`}>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isLightMode ? 'text-slate-500' : 'text-slate-400'}`}>Execution Output</span>
                        <div className="flex gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                          <div className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                          <div className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
                        </div>
                      </div>
                      <pre className={`p-4 text-xs font-mono whitespace-pre-wrap break-words overflow-y-auto flex-1 leading-relaxed ${isLightMode ? 'bg-white text-slate-800' : 'bg-slate-950 text-slate-100'}`}>
                        {output.split('\n').map((line, i) => {
                          const lower = String(line).toLowerCase();
                          const isFailed = lower.includes('failed') || lower.includes('error');
                          const isPassed = lower.includes('passed');

                          return (
                            <div
                              key={i}
                              className={isFailed ? (isLightMode ? 'text-red-600 font-semibold' : 'text-red-400') : (isLightMode ? 'text-slate-700' : 'text-slate-350')}
                              style={
                                isPassed && !isFailed ? { color: isLightMode ? '#16a34a' : '#22c55e', fontWeight: 'bold' } : undefined
                              }
                            >
                              {line}
                            </div>
                          )
                        })}
                      </pre>
                    </div>
                  )}
                </div>

                {/* Editor Bottom Actions */}
                <div className={`border-t px-4 py-2.5 flex items-center justify-between select-none shrink-0 ${isLightMode ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-100'}`}>
                  <div>
                    {testResults ? (
                      <span className={`text-xs font-bold ${allPassed ? (isLightMode ? 'text-emerald-600' : 'text-emerald-500') : (isLightMode ? 'text-rose-600' : 'text-rose-500')}`}>
                        {testResults.passed} / {testResults.total} Tests Passed
                      </span>
                    ) : (
                      <span className={`text-xs font-semibold uppercase tracking-wider ${isLightMode ? 'text-slate-400' : 'text-slate-450'}`}>
                        Ready
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={runCode}
                      disabled={isRunning}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs h-8 px-4 shadow-sm cursor-pointer"
                    >
                      {isRunning ? 'Running...' : 'Run Code'}
                    </Button>
                    <Button
                      disabled={isRunning || isSubmitting || code.trim().length === 0 || !allPassed}
                      onClick={submitCode}
                      className={`rounded-lg font-bold text-xs h-8 px-4 shadow-sm cursor-pointer transition-colors duration-200 ${
                        isLightMode
                          ? 'bg-purple-650 hover:bg-purple-750 text-white disabled:bg-slate-200 disabled:text-slate-400'
                          : 'bg-purple-600 hover:bg-purple-700 text-white disabled:bg-slate-800 disabled:text-slate-500'
                      }`}
                      title={!allPassed ? 'Run tests and ensure all cases pass to submit' : undefined}
                    >
                      {isSubmitting
                        ? 'Submitting...'
                        : !allPassed
                        ? 'Run & Pass Tests'
                        : 'Submit Solution'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Console Output Terminal */}
            {!isFullscreen && (
              <Card className="rounded-2xl border border-slate-200 dark:border-slate-800/80 overflow-hidden shadow-md">
                <div className="bg-slate-900 dark:bg-slate-950 px-5 py-3 border-b border-slate-150 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">Execution Output</span>
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" />
                    <div className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
                  </div>
                </div>
                <CardContent className="p-0 bg-slate-950">
                  <pre className="p-5 text-xs font-mono text-slate-100 whitespace-pre-wrap break-words max-h-[180px] overflow-y-auto min-h-[80px] leading-relaxed">
                    {output.split('\n').map((line, i) => {
                      const lower = String(line).toLowerCase();
                      const isFailed = lower.includes('failed') || lower.includes('error');
                      const isPassed = lower.includes('passed');

                      return (
                        <div
                          key={i}
                          className={isFailed ? 'text-red-400' : 'text-slate-350'}
                          style={
                            isPassed && !isFailed ? { color: '#22c55e', fontWeight: 'bold' } : undefined
                          }
                        >
                          {line}
                        </div>
                      )
                    })}
                  </pre>
                </CardContent>
              </Card>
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
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))} />
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 z-10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${submissionModal.status === 'failed' ? 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800/40' : 'bg-orange-50 dark:bg-orange-950/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/40'}`}>
                  {submissionModal.status === 'failed' ? 'Wrong Answer' : 'Submission Error'}
                </div>
                {submissionModal.message && <div className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{submissionModal.message}</div>}
              </div>
              <button type="button" onClick={() => setSubmissionModal(prev => ({ ...prev, open: false }))} className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
