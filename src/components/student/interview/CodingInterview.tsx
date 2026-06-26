"use client"

import { useState, useEffect, useRef } from "react";
import Editor from '@monaco-editor/react'
import { apiFetch, authenticatedFetch, executeCode } from '@/lib/api'
import { useNavigate, useParams } from "react-router-dom";
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CheckCircle, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react'
import { useProctoringContext } from '@/components/proctoring'
import { showProctoringToast } from '@/lib/proctoringToast'

const ExitConfirmationPopup = ({
  isOpen,
  onClose,
  onConfirm,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full p-6 text-center border border-gray-200 dark:border-gray-700">
        <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
          <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Exit Interview?</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          If you go back, your interview will be automatically submitted based on your latest saved drafts and test scores. Are you sure you want to exit?
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Cancel</Button>
          <Button onClick={onConfirm} className="w-full sm:w-auto !bg-red-600 hover:!bg-red-700 !text-white">Auto-Submit & Exit</Button>
        </div>
      </div>
    </div>
  );
};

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
            className={`w-40 h-40 bg-[#c084fc] rounded-full opacity-0 transition-all duration-500 ${showCheckmark ? 'opacity-20 scale-100' : 'scale-50'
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
              className={`relative w-20 h-20 transition-all duration-500 ${showCheckmark ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                }`}
            >
              <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-full animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-12 h-12 text-[#9333ea] font-bold" strokeWidth={3} />
              </div>
            </div>
          </div>

          <h2
            className={`text-3xl font-bold text-white transition-all duration-500 transform ${showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
          >
            {title}
          </h2>
        </div>

        <div className="px-8 py-8 text-center space-y-6">
          <div
            className={`transition-all duration-500 transform ${showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
          >
            <p className="text-2xl font-bold text-[#9333ea] mb-2">{subtitle}</p>
            <p className="text-gray-600">{message}</p>
          </div>

          <div
            className={`bg-[#f3e8ff] rounded-xl p-4 transition-all duration-500 transform ${showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            style={{
              transitionDelay: '100ms',
            }}
          >
            <div className="flex items-center justify-center gap-2 text-[#9333ea]">
              <div className="w-2 h-2 bg-[#9333ea] rounded-full" />
              <span className="font-medium">All test cases passed</span>
              <div className="w-2 h-2 bg-[#9333ea] rounded-full" />
            </div>
          </div>

          <div
            className={`space-y-3 transition-all duration-500 transform ${showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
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
                className="block w-full px-6 py-3 bg-white text-[#9333ea] font-semibold rounded-xl border border-[#e9d5ff] hover:bg-[#f3e8ff] transition-all duration-300"
              >
                {secondaryButtonText}
              </Link>
            ) : null}
            {secondaryButtonText && !secondaryActionHref && onSecondaryAction ? (
              <button
                onClick={onSecondaryAction}
                className="w-full px-6 py-3 bg-white text-[#9333ea] font-semibold rounded-xl border border-[#e9d5ff] hover:bg-[#f3e8ff] transition-all duration-300"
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

import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'

import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";

interface TestCase {
  input: string;
  output: string;
  expectedOutput?: string;
}

interface CodingChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleTestCases: TestCase[];
  hiddenTestCases: TestCase[];
}

interface CodingInterviewData {
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  experienceLevel: string;
  numberOfQuestions: number;
  role: string;
  challenges: CodingChallenge[];
}

interface InterviewResults {
  scores: number[];
  averageScore: number;
  passed: boolean;
  totalScore: number;
}

export default function CodingInterviewPage({ interviewId: providedInterviewId }: { interviewId?: string }) {
  const navigate = useNavigate();
  const params = useParams();
  const queryClient = useQueryClient();
  const interviewHistoryRoute = "/interview-history";
  const [interviewData, setInterviewData] = useState<CodingInterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [interviewId, setInterviewId] = useState<string>("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const proctoring = useProctoringContext();
  const [completionResults, setCompletionResults] = useState<InterviewResults | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const isSubmittingRef = useRef(false);
  const [questionScores, setQuestionScores] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [totalTime, setTotalTime] = useState<number | null>(null);
  const latestQuestionScoresRef = useRef<number[]>([]);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const fetchInterviewData = async () => {
      try {
        setLoading(true);
        const id = providedInterviewId || params.id || '';
        setInterviewId(id);
        const response = await authenticatedFetch(`interview/get/${id}/`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch interview data");
        }

        // Extract the coding interview data from the questions field
        if (data.questions && Array.isArray(data.questions)) {
          // Backend returns questions as an array directly, transform to expected structure
          setInterviewData({
            title: data.name || "Coding Interview",
            difficulty: data.difficulty_level || "Medium",
            experienceLevel: "Intermediate",
            numberOfQuestions: data.questions.length,
            role: data.role || "Developer",
            challenges: data.questions
          });
          // compute timer totals based on question types
          try {
            const aptitudeCount = (data.questions || []).filter((q: any) => q.type === 'aptitude').length;
            const codingCount = (data.questions || []).length - aptitudeCount;
            const calculatedTimeSec = (aptitudeCount * 60) + (codingCount * 15 * 60);
            const totalTimeSec = (data.duration_minutes || data.durationMinutes)
              ? (data.duration_minutes || data.durationMinutes) * 60
              : calculatedTimeSec;

            // Persist an absolute end timestamp so refresh/resume keeps remaining time
            try {
              if (typeof window !== 'undefined') {
                const timerKey = `interview_timer_${id}`;
                const stored = window.localStorage.getItem(timerKey);
                if (stored) {
                  const endAt = parseInt(stored, 10) || 0;
                  const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
                  if (remaining > 0) {
                    setTimeLeft(remaining);
                    setTotalTime(totalTimeSec);
                  } else {
                    const newEnd = Date.now() + totalTimeSec * 1000;
                    window.localStorage.setItem(timerKey, String(newEnd));
                    setTimeLeft(totalTimeSec);
                    setTotalTime(totalTimeSec);
                  }
                } else {
                  const newEnd = Date.now() + totalTimeSec * 1000;
                  window.localStorage.setItem(timerKey, String(newEnd));
                  setTimeLeft(totalTimeSec);
                  setTotalTime(totalTimeSec);
                }
              } else {
                setTimeLeft(totalTimeSec);
                setTotalTime(totalTimeSec);
              }
            } catch (e) {
              setTimeLeft(totalTimeSec);
              setTotalTime(totalTimeSec);
            }
            // start server session and store sessionId
            try {
              const startRes = await apiFetch('/interview/session/start/', {
                method: 'POST',
                body: JSON.stringify({ interviewId: id }),
              });
              if (startRes.ok) {
                const startData = await startRes.json();
                if (startData && startData.sessionId) setSessionId(String(startData.sessionId));
              }
            } catch (e) {
              // ignore start failures for now
            }
          } catch (e) {
            // ignore timer calc errors
          }
        } else {
          throw new Error("Invalid coding interview data structure - questions array not found");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInterviewData();
  }, [providedInterviewId, params.id]);

  const handleInterviewComplete = async (results: InterviewResults, autoSubmit?: boolean, reason?: string, skipCompletionScreen?: boolean) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    try {
      const challengeSubmissions =
        (interviewData?.challenges || []).map((challenge, index) => {
          const score = results.scores[index] || 0;
          const totalTests = challenge.hiddenTestCases?.length || 0;
          const passedTests = Math.round((score / 100) * totalTests);
          const submittedCode = index === currentChallengeIndex ? code : (challengeCodes[index] || "");

          return {
            problemId: challenge.id || String(index + 1),
            submitted_code: submittedCode,
            language,
            type: 'coding',
            status: score >= 70 ? 'passed' : 'submitted',
            problem_title: challenge.title || `Problem ${index + 1}`,
            problem_statement: challenge.description || "",
            passed_test_cases: passedTests,
            total_test_cases: totalTests,
            execution_result: score >= 70 ? 'Success' : (score > 0 ? 'Partial Success' : 'Failed')
          };
        }) || [];

      const violationsPayload = proctoring?.violations ? {
        totalViolations: proctoring.violations.totalViolations ?? 0,
        tabSwitches: proctoring.violations.tabSwitches ?? 0,
        windowBlurs: proctoring.violations.windowBlurs ?? 0,
        fullscreenExits: proctoring.violations.fullscreenExits ?? 0,
        copyAttempts: proctoring.violations.copyAttempts ?? 0,
        pasteAttempts: proctoring.violations.pasteAttempts ?? 0,
        rightClicks: proctoring.violations.rightClicks ?? 0,
        developerToolsAttempts: proctoring.violations.developerToolsAttempts ?? 0,
        pageRefreshAttempts: proctoring.violations.pageRefreshAttempts ?? 0,
        routeLeaveAttempts: proctoring.violations.routeLeaveAttempts ?? 0,
        permissionDenials: proctoring.violations.permissionDenials ?? 0,
        noiseAlerts: proctoring.violations.noiseAlerts ?? 0,
        multipleFaceAlerts: proctoring.violations.multipleFaceAlerts ?? 0,
        noFaceAlerts: proctoring.violations.noFaceAlerts ?? 0,
        partialFaceAlerts: proctoring.violations.partialFaceAlerts ?? 0,
        lookingAwayAlerts: proctoring.violations.lookingAwayAlerts ?? 0,
        mobilePhoneAlerts: proctoring.violations.mobilePhoneAlerts ?? 0,
        additionalPersonAlerts: proctoring.violations.additionalPersonAlerts ?? 0,
      } : null;

      const payload: Record<string, any> = {
        interviewId: interviewId,
        totalScore: results.averageScore,
        submissions: challengeSubmissions,
        feedback: `Coding interview completed. Average score: ${results.averageScore}%`,
        violations: violationsPayload,
      };
      if (sessionId) payload.sessionId = sessionId;
      if (autoSubmit) {
        payload.auto_submitted = true;
        if (reason) payload.termination_reason = reason;
      }

      let response = await apiFetch('/interview/submit/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        if (autoSubmit && response.status === 403 && err?.code === 'TIME_EXCEEDED') {
          const fallbackPayload = {
            interviewId: interviewId,
            totalScore: results.averageScore,
            submissions: challengeSubmissions,
            feedback: `Coding interview completed. Average score: ${results.averageScore}%`,
            violations: violationsPayload,
          };
          const fallbackResponse = await apiFetch('/interview/submit/', {
            method: 'POST',
            body: JSON.stringify(fallbackPayload),
          });
          if (!fallbackResponse.ok) {
            const retryErr = await fallbackResponse.json().catch(() => ({}));
            throw new Error(retryErr?.error || `Failed to save interview results: ${fallbackResponse.status}`);
          }
          response = fallbackResponse;
        } else {
          throw new Error(err?.error || `Failed to save interview results: ${response.status}`);
        }
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] }),
        queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] }),
      ]);

      if (!autoSubmit) {
        proctoring.completeSession();
      }

      // Exit fullscreen if active
      try {
        if (document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).mozFullScreenElement || (document as any).msFullscreenElement) {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if ((document as any).webkitExitFullscreen) {
            (document as any).webkitExitFullscreen();
          } else if ((document as any).msExitFullscreen) {
            (document as any).msExitFullscreen();
          }
        }
      } catch (err) {
        console.warn('Failed to exit fullscreen:', err);
      }

      if (skipCompletionScreen) {
        navigate(interviewHistoryRoute);
      } else {
        // Show completion screen with results for both manual and auto-submits.
        setCompletionResults(results);
        setShowCompletion(true);
      }

      // clear persisted timer key for this interview
      try {
        if (typeof window !== 'undefined') {
          const timerKey = `interview_timer_${interviewId}`;
          window.localStorage.removeItem(timerKey);
        }
      } catch (e) {
        // ignore
      }
    } catch (error) {
      console.error('Error saving interview results:', error);
      alert('Failed to save interview results. Please try again.');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const timerRef = useRef<any>(null);
  const hasStartedTimer = useRef(false);
  const hasTimedOutRef = useRef(false);

  useEffect(() => {
    latestQuestionScoresRef.current = questionScores;
  }, [questionScores]);

  // Helper to submit current attempt (used by proctoring wrapper for auto-submit)
  const submitCurrentCoding = async (autoSubmit?: boolean, reason?: string) => {
    const finalScores = latestQuestionScoresRef.current || [];
    const totalChallenges = interviewData?.challenges?.length || 0;
    const normalizedScores = Array.from({ length: totalChallenges }, (_, index) => finalScores[index] ?? 0);
    const overallScore = calculateOverallScore(normalizedScores);
    await handleInterviewComplete({ scores: normalizedScores, averageScore: overallScore, passed: overallScore >= 70, totalScore: overallScore }, autoSubmit, reason);
  };

  // Register auto-submit handler with proctoring wrapper
  useEffect(() => {
    proctoring.registerAutoSubmitHandler?.(submitCurrentCoding);
    return () => proctoring.registerAutoSubmitHandler?.(null);
  }, [proctoring, submitCurrentCoding]);

  const calculateQuestionScore = (passedCount: number, totalCount: number) => {
    if (totalCount <= 0) return 0;
    return Math.round((passedCount / totalCount) * 100);
  };

  const calculateOverallScore = (scores: number[]) => {
    if (!scores.length) return 0;
    const sum = scores.reduce((total, value) => total + (value || 0), 0);
    return Math.round(sum / scores.length);
  };

  useEffect(() => {
    if (timeLeft && timeLeft > 0 && !hasStartedTimer.current && !showCompletion) {
      hasStartedTimer.current = true;
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (!prev || prev <= 1) {
            if (hasTimedOutRef.current) {
              return 0;
            }
            hasTimedOutRef.current = true;

            // finalize interview on timeout using the normal submit flow
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }

            void (async () => {
              showProctoringToast('warning', '⏰ Time expired. Interview auto-submitted.');
              try {
                await submitCurrentCoding(true, 'timer_expired');
                proctoring.completeSession();
              } catch (err) {
                console.error('Auto-submit on timer expiry failed:', err);
              }
            })();

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    // Cleanup is handled by a separate unmount useEffect
  }, [timeLeft, showCompletion]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const formatTime = (seconds: number | null) => {
    if (!seconds || seconds <= 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Local editor state (must be declared unconditionally before any early returns)
  const [language, setLanguage] = useState<'python' | 'javascript'>('python')
  const [code, setCode] = useState<string>('')
  const [runOutput, setRunOutput] = useState<string>('')
  const [running, setRunning] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [fontSize, setFontSize] = useState<number>(14)
  const [output, setOutput] = useState<string>('Run the code to see results.')
  const [testResults, setTestResults] = useState(null as { passed: number; total: number } | null)
  const [isRunning, setIsRunning] = useState(false)
  const [allPassed, setAllPassed] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [challengeCodes, setChallengeCodes] = useState<Record<number, string>>({})
  const editorRef = useRef<any>(null)
  const codeChangeTimeoutRef = useRef<any>(null)

  useEffect(() => {
    // preload default code if provided
    if (interviewData && interviewData.challenges && interviewData.challenges[currentChallengeIndex]) {
      const first = interviewData.challenges[currentChallengeIndex]
      if (challengeCodes[currentChallengeIndex] !== undefined) {
        setCode(challengeCodes[currentChallengeIndex])
      } else if ((first as any).defaultCode) {
        setCode((first as any).defaultCode)
      } else {
        setCode(`# ${first.title}\n# Write your solution here`)
      }
      setRunOutput('')
      setTestResults(null)
      setAllPassed(false)
      setIsCompleted(false)
      setShowSuccessPopup(false)
      setOutput('Run the code to see results.')
    }
  }, [interviewData, currentChallengeIndex])

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor
  }

  const fetchHiddenTestCases = async (challengeId: string) => {
    if (currentChallenge.hiddenTestCases && currentChallenge.hiddenTestCases.length > 0) {
      return currentChallenge.hiddenTestCases;
    }
    if (providedInterviewId) {
      try {
        const res = await authenticatedFetch(`/interview/answers/${providedInterviewId}/`);
        if (res.ok) {
          const data = await res.json();
          const qid = String(challengeId);
          if (data.answers && data.answers[qid] && data.answers[qid].hiddenTestCases) {
            return data.answers[qid].hiddenTestCases;
          }
        }
      } catch (e) {
        console.error("Failed to fetch test cases", e);
      }
    }
    return [];
  };

  const handleCodeChange = (val: string | undefined) => {
    if (val !== undefined) {
      setCode(val)
      if (codeChangeTimeoutRef.current) clearTimeout(codeChangeTimeoutRef.current)
      codeChangeTimeoutRef.current = setTimeout(() => {
        setChallengeCodes(prev => ({ ...prev, [currentChallengeIndex]: val }))
      }, 1500)
    }
  }

  const handlePrevious = () => {
    if (currentChallengeIndex > 0) {
      setCurrentChallengeIndex(prev => prev - 1)
    }
  }

  const handleNext = () => {
    if (interviewData && currentChallengeIndex < interviewData.challenges.length - 1) {
      setCurrentChallengeIndex(prev => prev + 1)
    }
  }

  const runCode = async () => {
    setIsRunning(true)
    setOutput('Running code...')
    setTestResults(null)

    const challenge = currentChallenge
    const allTests = await fetchHiddenTestCases(challenge.id)
    if (!allTests.length) {
      setOutput('No testcases available')
      setIsRunning(false)
      return
    }

    const results: string[] = []
    let passed = 0

    for (let i = 0; i < allTests.length; i++) {
      const t = allTests[i]
      try {
        const runResult = await executeCode({
          language,
          code,
          input: t.input,
        })

        if (runResult.stderr) {
          results.push(`Test ${i + 1}: Error - ${runResult.stderr}`)
        } else {
          const actualOutput = (runResult.stdout || '').toString().trim()
          const expected = (t.output || t.expectedOutput || '').toString().trim()
          if (actualOutput === expected) {
            results.push(`Test ${i + 1}: PASSED`)
            passed++
          } else {
            results.push(`Test ${i + 1}: FAILED - Expected: "${expected}", Got: "${actualOutput}"`)
          }
        }
      } catch (err) {
        results.push(`Test ${i + 1}: Error - ${String(err)}`)
      }
    }

    setTestResults({ passed, total: allTests.length })
    setOutput(results.join('\n'))
    setAllPassed(passed === allTests.length)

    const questionScore = calculateQuestionScore(passed, allTests.length);
    const nextScores = [...questionScores];
    nextScores[currentChallengeIndex] = questionScore;
    setQuestionScores(nextScores);
    latestQuestionScoresRef.current = nextScores;
    setChallengeCodes(prev => ({ ...prev, [currentChallengeIndex]: code }));

    setIsRunning(false)
  }

  const submitCode = async () => {
    try {
      const challenge = currentChallenge
      const allTests = await fetchHiddenTestCases(challenge.id)
      const subs = [{ problemId: challenge.id || '1', code, language, status: allPassed ? 'passed' : 'partial' }]
      const passedCount = testResults?.passed || 0;
      const totalCount = allTests.length || 0;
      const questionScore = calculateQuestionScore(passedCount, totalCount);
      const nextScores = [...questionScores];
      nextScores[currentChallengeIndex] = questionScore;
      setQuestionScores(nextScores);
      setChallengeCodes(prev => ({ ...prev, [currentChallengeIndex]: code }));

      if (interviewData && currentChallengeIndex < interviewData.challenges.length - 1) {
        setCurrentChallengeIndex(prev => prev + 1);
      } else {
        const overallScore = calculateOverallScore(nextScores);
        handleInterviewComplete({
          scores: nextScores,
          averageScore: overallScore,
          passed: overallScore >= 70,
          totalScore: overallScore,
        });
      }
    } catch (e) {
      console.error('submit error', e)
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <div>Loading interview...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ color: "red", padding: "1rem", border: "1px solid red", borderRadius: "4px" }}>
          <strong>Error!</strong> {error}
        </div>
        <button
          onClick={() => navigate(interviewHistoryRoute)}
          style={{ marginTop: "1rem", padding: "0.5rem 1rem", backgroundColor: "#0070f3", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          Go to Interview History
        </button>
      </div>
    );
  }

  if (!interviewData) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ color: "orange", padding: "1rem", border: "1px solid orange", borderRadius: "4px" }}>
          <strong>No Data!</strong> No interview data found.
        </div>
        <button
          onClick={() => navigate(interviewHistoryRoute)}
          style={{ marginTop: "1rem", padding: "0.5rem 1rem", backgroundColor: "#0070f3", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          Go to Interview History
        </button>
      </div>
    );
  }

  if (currentChallengeIndex >= interviewData.challenges.length) {
    return (
      <div style={{ padding: "2rem" }}>
        <div style={{ color: "green", padding: "1rem", border: "1px solid green", borderRadius: "4px" }}>
          <strong>Interview Complete!</strong> All questions answered.
        </div>
        <button
          onClick={() => navigate(interviewHistoryRoute)}
          style={{ marginTop: "1rem", padding: "0.5rem 1rem", backgroundColor: "#0070f3", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          View Interview History
        </button>
      </div>
    );
  }

  const currentChallenge = interviewData.challenges[currentChallengeIndex];

  const aptitudeCount = interviewData?.challenges ? interviewData.challenges.filter((q: any) => q.type === 'aptitude').length : 0;
  const codingCount = interviewData?.challenges ? interviewData.challenges.length - aptitudeCount : 0;
  const aptitudeMinutes = aptitudeCount * 1;
  const codingMinutes = codingCount * 15;

  if (showCompletion && completionResults) {
    const totalViolations = proctoring.violations.totalViolations;
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-white to-purple-50/40 dark:from-[#0a0a12] dark:via-slate-950 dark:to-purple-950/10 p-4">
        <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-300">
          {/* Card */}
          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            {/* Gradient top bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#9333ea] via-purple-500 to-pink-500" />

            <div className="p-8 flex flex-col items-center">
              {/* Graphic Icon */}
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#9333ea] to-purple-700 shadow-lg shadow-purple-500/20 text-white mb-4">
                <CheckCircle className="h-7 w-7 text-white" />
              </div>

              {/* Title & Subtitle */}
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Interview Complete</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Your solutions have been successfully submitted.</p>

              {/* Score Display */}
              <div className="w-full mt-6 py-6 border-y border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Average Score</span>
                <span className="mt-1.5 text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#9333ea] to-pink-500 tracking-tighter">
                  {completionResults.averageScore}%
                </span>
                <span className={`mt-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${completionResults.averageScore >= 70
                    ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-800/40'
                    : 'text-[#9333ea] dark:text-purple-300 bg-purple-50 dark:bg-purple-950/20 border-purple-100 dark:border-purple-800/40'
                  }`}>
                  {completionResults.averageScore >= 70 ? '🎉 Passed the interview' : 'Keep practicing to improve'}
                </span>
              </div>

              {/* Proctoring Summary */}
              <div className="w-full mt-6">
                {totalViolations > 0 ? (
                  <div className="rounded-2xl border border-amber-200 dark:border-amber-900/30 bg-amber-50/60 dark:bg-amber-950/20 p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-400">Proctoring Summary</p>
                      <p className="text-xs text-amber-900 dark:text-amber-300 mt-1 leading-relaxed">
                        {totalViolations} policy violation{totalViolations > 1 ? 's' : ''} detected during your interview.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-400">Proctoring Summary</p>
                      <p className="text-xs text-emerald-900 dark:text-emerald-300 mt-1 leading-relaxed">
                        No policy violations were recorded. Excellent job maintaining integrity!
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => navigate(interviewHistoryRoute)}
                className="w-full mt-8 flex items-center justify-center gap-2 px-6 h-11 text-sm font-bold text-white bg-gradient-to-r from-[#9333ea] to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-xl transition-all duration-200 shadow-md shadow-purple-500/20 hover:scale-[1.01]"
              >
                View Interview History
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Coding Interview</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{interviewData.title || 'Interview Session'}</p>
          </div>
          <div>
            <Button variant="outline" className="cursor-pointer !bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700" onClick={() => setShowExitConfirm(true)}>Back to Interview History</Button>
          </div>
        </div>

        {/* Question Navigation */}
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border flex flex-wrap gap-2 items-center">
          <span className="text-sm font-medium mr-2 text-slate-700 dark:text-slate-300">Questions:</span>
          {interviewData.challenges.map((chal: any, idx: number) => {
            const isAttempted = challengeCodes[idx] !== undefined && challengeCodes[idx].trim().length > 0;
            const hasScore = questionScores[idx] !== undefined;
            let statusIcon = '❌';
            let statusText = 'Not Attempted';
            if (hasScore) {
              statusIcon = '✅';
              statusText = 'Saved';
            } else if (isAttempted) {
              statusIcon = '📝';
              statusText = 'Draft';
            }

            return (
              <Button
                key={idx}
                variant={currentChallengeIndex === idx ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrentChallengeIndex(idx)}
                className={`flex items-center gap-1.5 transition-all ${currentChallengeIndex === idx ? '!bg-blue-600 !text-white' : '!bg-white dark:!bg-gray-800 hover:!bg-gray-50'}`}
                title={statusText}
              >
                <span>{idx + 1}</span>
                <span className="text-xs">{statusIcon}</span>
              </Button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
          {/* Left Panel - Challenge Description */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{currentChallenge.title}</h2>
              {isCompleted && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  Completed
                </span>
              )}
            </div>

            <span className={`inline-flex w-fit mt-3 items-center px-3 py-1 rounded-full text-xs font-medium ${interviewData.difficulty === 'Easy' ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700' :
              interviewData.difficulty === 'Medium' ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-700' :
                'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700'
              }`}>
              {interviewData.difficulty}
            </span>

            <div className="space-y-4 mt-6">
              <div>
                <h3 className="font-semibold mb-2">Problem Explanation</h3>
                <p className="text-gray-700 dark:text-gray-300">{currentChallenge.description}</p>
                <p className="text-gray-700 dark:text-gray-300 mt-2"><strong>Constraints:</strong> {currentChallenge.constraints}</p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Sample Testcases</h3>
                <div>
                  <h3 className="font-semibold mb-3">Sample Testcases</h3>

                  <div className="space-y-4">
                    {(currentChallenge.sampleTestCases || []).map((t: any, i: number) => (

                      <div key={i} className="border rounded-lg bg-white dark:bg-gray-800 shadow-sm">

                        {/* INPUT */}
                        <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-b">
                          Input
                        </div>
                        <div className="px-3 py-2 font-mono text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900">
                          {t.input}
                        </div>

                        {/* OUTPUT */}
                        <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-t">
                          Output
                        </div>
                        <div className="px-3 py-2 font-mono text-sm text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-900">
                          {t.output || t.expectedOutput}
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {testResults && (
                <div>
                  <h3 className="font-semibold mb-2">Test Results</h3>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border">
                    <div className="text-sm">
                      <div className="space-y-1">
                        <p className="text-green-600 dark:text-green-400 font-medium">Passed: {testResults.passed}</p>
                        <p className="text-red-600 dark:text-red-400 font-medium">Failed: {testResults.total - testResults.passed}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-auto pt-6">
              <Button variant="outline" className="!bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700" onClick={() => setShowExitConfirm(true)}>Back to Interviews</Button>
            </div>
          </div>

          {/* Right Panel - Code Editor */}
          <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 bg-white p-4' : ''}`}>
            {/* Editor Header */}
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 pb-4 rounded-lg border-b">
              <div>
                <h2 className="text-lg font-semibold">Code Editor - Question {currentChallengeIndex + 1} of {interviewData.challenges.length}</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right mr-4">
                  <p className="text-xs text-slate-500">Time Remaining</p>
                  <p className="text-2xl font-bold text-rose-500">{formatTime(timeLeft)}</p>
                </div>
                {(language === 'python' || language === 'javascript') && (
                  <Button variant="outline" size="sm" className="!bg-gray-200 !text-black px-4 py-2 rounded transition hover:!bg-gray-300" onClick={() => setShowHint(!showHint)}>
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </Button>
                )}
                <Button variant="outline" size="sm" className="!bg-gray-200 !text-black px-4 py-2 rounded transition hover:!bg-gray-300" onClick={() => setIsFullscreen(!isFullscreen)}>
                  {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                </Button>
              </div>
            </div>

            {showHint && (
              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-3 mt-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">💡 <strong>Hint : </strong>A solution template has been loaded. Use this as a starting point.</p>
              </div>
            )}

            {/* Code Editor */}
            <div className={`bg-white dark:bg-gray-800 border rounded-lg overflow-hidden mt-4 ${isFullscreen ? 'h-[calc(100vh-120px)]' : ''}`}>
              <Editor
                key={`interview-${interviewId}-${language}`}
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
                {/* Output / Console Area */}
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-sm">Output</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="bg-black text-white border border-slate-700 p-4 rounded-md text-sm font-mono whitespace-pre-wrap break-words h-[220px] max-h-[220px] overflow-y-auto overflow-x-auto">
                      {output.split('\n').map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.includes('FAILED') || line.includes('Error')
                              ? 'text-red-400'
                              : line.includes('PASSED')
                                ? 'text-green-400'
                                : 'text-white'
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </pre>
                  </CardContent>
                </Card>

                {/* Bottom Controls */}
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between bg-white dark:bg-gray-800 p-4 rounded-lg border mt-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button variant="outline" onClick={handlePrevious} disabled={currentChallengeIndex === 0} className="px-4 py-2 rounded transition border-gray-300 hover:bg-gray-100 text-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Previous</Button>
                    <Button variant="outline" onClick={handleNext} disabled={!interviewData || currentChallengeIndex >= interviewData.challenges.length - 1} className="px-4 py-2 rounded transition border-gray-300 hover:bg-gray-100 text-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700">Next</Button>
                    <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2 hidden sm:block"></div>
                    <Button onClick={runCode} disabled={isRunning} className="!bg-blue-600 hover:!bg-blue-700 !text-white px-4 py-2 rounded transition">{isRunning ? 'Running...' : 'Run Code'}</Button>
                    <Button disabled={isRunning || code.trim().length === 0} onClick={submitCode} className="!bg-green-600 hover:!bg-green-700 !text-white px-4 py-2 rounded transition !border-green-600 disabled:!bg-slate-400 disabled:!text-white disabled:!border-slate-400 disabled:opacity-100">
                      {interviewData && currentChallengeIndex === interviewData.challenges.length - 1 ? 'Save and submit' : 'Save & Next'}
                    </Button>
                    {isCompleted && (
                      <Button variant="ghost" size="sm" className="!bg-gray-700 !text-white px-4 py-2 rounded transition hover:!bg-gray-800" onClick={() => { setCode(''); setAllPassed(false); setTestResults(null); setOutput('Run the code to see results.'); setIsCompleted(false); setShowSuccessPopup(false); }}>
                        Clear & Start Over
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setFontSize(Math.max(10, fontSize - 2))} className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">A-</button>
                      <span className="text-sm">{fontSize}px</span>
                      <button onClick={() => setFontSize(Math.min(24, fontSize + 2))} className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">A+</button>
                    </div>

                    <Select value={language} onValueChange={(v) => setLanguage(v as any)}>
                      <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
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
      {/* Success Popup */}
      <SubmissionSuccessPopup isOpen={showSuccessPopup} onClose={() => setShowSuccessPopup(false)} />
      {/* Exit Confirmation Popup */}
      <ExitConfirmationPopup 
        isOpen={showExitConfirm} 
        onClose={() => setShowExitConfirm(false)} 
        onConfirm={async () => {
          setShowExitConfirm(false);
          proctoring.completeSession();
          const finalScores = latestQuestionScoresRef.current || [];
          const totalChallenges = interviewData?.challenges?.length || 0;
          const normalizedScores = Array.from({ length: totalChallenges }, (_, index) => finalScores[index] ?? 0);
          const overallScore = calculateOverallScore(normalizedScores);
          await handleInterviewComplete({ scores: normalizedScores, averageScore: overallScore, passed: overallScore >= 70, totalScore: overallScore }, true, 'user_exited', true);
        }} 
      />
    </div>
  )
}

