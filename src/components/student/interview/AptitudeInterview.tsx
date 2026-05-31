"use client";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { apiFetch, authenticatedFetch } from "@/lib/api";
import { useProctoringContext } from "@/components/proctoring";
import { showProctoringToast } from "@/lib/proctoringToast";
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";

export default function AptitudeInterviewPage({ interviewId: providedInterviewId }: { interviewId?: string }) {
  const navigate = useNavigate();
  const params = useParams();
  const queryClient = useQueryClient();
  const interviewHistoryRoute = '/interview-history';
  const [interviewData, setInterviewData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [totalTime, setTotalTime] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const hasTimedOutRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const proctoring = useProctoringContext();
  const questions: any[] = interviewData?.questions || [];

  const formatTime = (seconds: number | null) => {
    if (!seconds || seconds <= 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  useEffect(() => {
    let mounted = true;
    const fetchInterview = async () => {
      try {
        setLoading(true);
        const id = providedInterviewId || params.id || '';
        const res = await authenticatedFetch(`interview/get/${id}/`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch interview');
        const questions = data.questions && Array.isArray(data.questions) ? data.questions : (data.questions?.questions || []);
        if (mounted) setInterviewData({ ...data, questions });
        
        const fetchedQuestions = data.questions && Array.isArray(data.questions) ? data.questions : (data.questions?.questions || []);
        let aptCount = fetchedQuestions.filter((q: any) => q.type === 'aptitude').length;
        if (aptCount === 0 && fetchedQuestions.length > 0) {
          aptCount = fetchedQuestions.length;
        }

        try {
          const startRes = await apiFetch('/interview/session/start/', {
            method: 'POST',
            body: JSON.stringify({ interviewId: id }),
          });
          if (startRes.ok) {
            const startData = await startRes.json();
            if (startData && startData.sessionId) {
              setSessionId(String(startData.sessionId));
            }
          }
          setInterviewId(String(id));
        } catch (e) {
          // ignore
        }
        const totalSec = (data.duration_minutes || data.durationMinutes)
          ? (data.duration_minutes || data.durationMinutes) * 60
          : aptCount * 60;
        if (mounted) {
          setTotalTime(totalSec);
          try {
            if (typeof window !== 'undefined') {
              const timerKey = `aptitude_timer_${id}`;
              const stored = window.localStorage.getItem(timerKey);
              if (stored) {
                const endAt = parseInt(stored, 10) || 0;
                const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
                if (remaining > 0) {
                  setTimeLeft(remaining);
                } else {
                  const newEnd = Date.now() + totalSec * 1000;
                  window.localStorage.setItem(timerKey, String(newEnd));
                  setTimeLeft(totalSec);
                }
              } else {
                const newEnd = Date.now() + totalSec * 1000;
                window.localStorage.setItem(timerKey, String(newEnd));
                setTimeLeft(totalSec);
              }
            } else {
              setTimeLeft(totalSec);
            }
          } catch (e) {
            setTimeLeft(totalSec);
          }
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchInterview();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || submitted) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (!prev || prev <= 1) {
          if (hasTimedOutRef.current) {
            return 0;
          }
          hasTimedOutRef.current = true;

          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }

          void (async () => {
            showProctoringToast('warning', '⏰ Time expired. Interview auto-submitted.');
            try {
              await submit(true);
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

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [timeLeft, submitted]);

  const submit = async (autoSubmit?: boolean) => {
    const scorableQuestions = questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => question?.options && question?.correctAnswer !== undefined);

    let earnedScore = 0;
    const perQuestionWeight = scorableQuestions.length ? 100 / scorableQuestions.length : 0;

    scorableQuestions.forEach(({ question, index }) => {
      const userKey = answers[getQuestionKey(question, index)];
      if (!userKey) return;
      const normalizedUserKey = String(userKey).trim().toUpperCase();
      const normalizedCorrectAnswer = String(question.correctAnswer).trim().toUpperCase();

      if (question.correctAnswer && question.options && typeof question.options === 'object' && !Array.isArray(question.options)) {
        if (normalizedUserKey === normalizedCorrectAnswer) {
          earnedScore += perQuestionWeight;
        }
        return;
      }

      if (Array.isArray(question.options) && /^[A-Z]$/.test(normalizedCorrectAnswer)) {
        if (normalizedUserKey === normalizedCorrectAnswer) {
          earnedScore += perQuestionWeight;
        }
        return;
      }

      let selectedText = '';
      if (question.options && typeof question.options === 'object' && !Array.isArray(question.options)) {
        selectedText = question.options[userKey] || '';
      } else if (Array.isArray(question.options)) {
        const idx = (userKey || '').charCodeAt(0) - 65;
        selectedText = question.options[idx] || '';
      }

      const normalize = (value: any) => (value || '').toString().trim().toLowerCase();
      if (normalize(selectedText) === normalize(question.correctAnswer)) {
        earnedScore += perQuestionWeight;
      }
    });

    const percent = Math.round(Math.max(0, Math.min(100, earnedScore)));

    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    try {
      const id = (interviewData?.id) || providedInterviewId || params.id || null;
      if (id) {
        const payload: Record<string, any> = {
          interviewId: id,
          totalScore: percent,
          aptitude_score: percent,
        };
        if (sessionId) payload.sessionId = sessionId;

        let submitRes = await apiFetch('/interview/submit/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        if (!submitRes.ok) {
          const err = await submitRes.json().catch(() => ({}));
          if (autoSubmit && submitRes.status === 403 && err?.code === 'TIME_EXCEEDED') {
            const fallbackPayload = {
              interviewId: id,
              totalScore: percent,
              aptitude_score: percent,
            };
            const fallbackRes = await apiFetch('/interview/submit/', {
              method: 'POST',
              body: JSON.stringify(fallbackPayload),
            });
            if (!fallbackRes.ok) {
              const retryErr = await fallbackRes.json().catch(() => ({}));
              throw new Error(retryErr?.error || `Failed to submit interview: ${fallbackRes.status}`);
            }
          } else {
            throw new Error(err?.error || `Failed to submit interview: ${submitRes.status}`);
          }
        }

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] }),
          queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] }),
        ]);
      }

      setScore(percent);
      setSubmitted(true);
      if (!autoSubmit) {
        proctoring.completeSession();
      }
    } catch (e) {
      console.error('Error submitting aptitude interview:', e);
      if (autoSubmit) {
        throw e;
      }
      return;
    } finally {
      isSubmittingRef.current = false;
    }

    try {
      if (typeof window !== 'undefined') {
        const resolved = (params as any);
        const id = (interviewData?.id) || (resolved?.id) || null;
        if (id) {
          const timerKey = `aptitude_timer_${id}`;
          window.localStorage.removeItem(timerKey);
        }
      }
    } catch (e) {
      // ignore
    }
  };

  // Register auto-submit handler with proctoring wrapper so it can call
  // submit(autoSubmit=true) when user exits fullscreen intentionally.
  useEffect(() => {
    proctoring.registerAutoSubmitHandler?.(submit);
    return () => {
      proctoring.registerAutoSubmitHandler?.(null);
    };
  }, [proctoring, submit]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 dark:border-slate-800 dark:border-t-blue-400" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Loading interview...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4 dark:from-slate-950 dark:to-slate-900">
        <Card className="w-full max-w-md border-rose-200 dark:border-rose-800">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950/30">
                <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">Error Loading Interview</h3>
              <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (!interviewData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <p className="text-sm text-slate-600 dark:text-slate-400">No interview data available</p>
      </div>
    );
  }
  
  if (questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4 dark:from-slate-950 dark:to-slate-900">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/30">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">No Questions Found</h3>
              <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">This interview does not have any questions assigned.</p>
              <Button onClick={() => navigate(interviewHistoryRoute)}>Go Back</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const q = questions[current];
  const progress = ((current + 1) / Math.max(questions.length, 1)) * 100;
  const timePercentage = totalTime ? ((totalTime - timeLeft!) / totalTime) * 100 : 0;
  const timeColor = timePercentage > 80 ? 'text-rose-600 dark:text-rose-400' : timePercentage > 50 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300';

  const getQuestionKey = (question: any, index: number) => {
    return String(
      question?.id ??
      question?.questionId ??
      question?.question_id ??
      `question-${index}`
    );
  };

  const selectOption = (questionKey: string, optionKey: string) => {
    setAnswers(prev => ({ ...prev, [questionKey]: optionKey }));
  };

  const next = () => { if (current < questions.length - 1) setCurrent(current + 1); };
  const prev = () => { if (current > 0) setCurrent(current - 1); };


  if (submitted && score !== null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4 dark:from-slate-950 dark:to-slate-900">
        <Card className="w-full max-w-2xl border-slate-200 shadow-2xl dark:border-slate-700">
          <CardHeader className="border-b border-slate-100 bg-gradient-to-br from-emerald-50 to-white dark:border-slate-800 dark:from-emerald-950/20 dark:to-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Assessment Complete</CardTitle>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Your responses have been submitted</p>
                </div>
              </div>
              <Badge className="h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 px-6 text-lg font-bold text-white shadow-lg">
                {score}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="mb-8 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/50">
              <p className="text-lg font-medium text-slate-900 dark:text-slate-100">
                You scored <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{score}%</span> on this assessment
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {score >= 70 ? '🎉 Great job! You passed the assessment.' : 'Keep practicing to improve your score.'}
              </p>
            </div>
            <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Proctoring Summary</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {proctoring.violations.totalViolations > 0
                  ? `${proctoring.violations.totalViolations} policy violation${proctoring.violations.totalViolations > 1 ? 's' : ''} detected during your interview.`
                  : 'No policy violations were recorded during your interview.'}
              </p>
            </div>
            <div className="flex justify-center">
              <Button 
                onClick={() => navigate(interviewHistoryRoute)} 
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 text-white shadow-lg hover:from-blue-700 hover:to-blue-800"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                View Interview History
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 dark:from-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-4xl px-4">
        {/* Header with Timer */}
        <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Aptitude Assessment</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                Question {current + 1} of {questions.length}
              </h1>
              <div className="flex items-center gap-2">
                <Progress value={progress} className="h-2 w-48" />
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{Math.round(progress)}%</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-slate-400" />
              <div className="text-right">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Time Remaining</p>
                <p className={`text-3xl font-bold tabular-nums ${timeColor}`}>{formatTime(timeLeft)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Question Card */}
        <Card className="mb-6 border-slate-200 shadow-lg dark:border-slate-700">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-lg leading-relaxed text-slate-900 dark:text-slate-100">{q.question}</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-3">
              {(() => {
                let opts: { key: string; text: string }[] = [];
                if (q.options && typeof q.options === 'object' && !Array.isArray(q.options)) {
                  try {
                    opts = Object.entries(q.options).map(([k, v]) => ({ key: String(k), text: String(v) }));
                  } catch (e) {
                    opts = [];
                  }
                } else if (Array.isArray(q.options)) {
                  opts = q.options.map((v: any, i: number) => ({ key: String.fromCharCode(65 + i), text: String(v) }));
                } else if (typeof q.options === 'string') {
                  const parts = q.options.split(/\r?\n/).map((s: string) => s.trim()).filter(Boolean);
                  opts = parts.map((v: string, i: number) => ({ key: String.fromCharCode(65 + i), text: v }));
                }

                return opts.map((optObj, idx) => {
                  const isSelected = answers[getQuestionKey(q, current)] === optObj.key;
                  return (
                    <label 
                      key={optObj.key || idx} 
                      className={`flex cursor-pointer items-start gap-4 rounded-xl border-2 p-4 transition-all hover:border-blue-300 hover:bg-blue-50 dark:hover:border-blue-700 dark:hover:bg-blue-950/20 ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50 dark:border-blue-600 dark:bg-blue-950/30' 
                          : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${getQuestionKey(q, current)}`}
                        value={optObj.key}
                        checked={isSelected}
                        onChange={() => selectOption(getQuestionKey(q, current), optObj.key)}
                        className="mt-1 h-4 w-4 flex-shrink-0 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <span className={`text-sm font-medium ${isSelected ? 'text-blue-900 dark:text-blue-100' : 'text-slate-900 dark:text-slate-100'}`}>
                          <span className="font-semibold">{optObj.key}.</span> {optObj.text}
                        </span>
                      </div>
                    </label>
                  );
                });
              })()}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Button 
            onClick={prev} 
            disabled={current === 0} 
            variant="outline"
            size="lg"
            className="border-slate-200 dark:border-slate-700"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>
          
          {current < questions.length - 1 ? (
            <Button 
              onClick={next} 
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg hover:from-blue-700 hover:to-blue-800"
            >
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button 
              onClick={() => submit()} 
              size="lg"
              className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-lg hover:from-emerald-700 hover:to-emerald-800"
            >
              Submit Assessment
              <CheckCircle className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}