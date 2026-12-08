"use client";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, ChevronLeft, ChevronRight, AlertCircle, ShieldCheck, ArrowRight } from "lucide-react";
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

        // ── If already completed, show completion screen immediately (survives refresh) ──
        if (mounted && (data.is_completed || data.isCompleted)) {
          const savedScore = data.totalScore ?? data.total_score ?? null;
          setScore(savedScore !== null ? Math.round(Number(savedScore)) : 0);
          setSubmitted(true);
          setLoading(false);
          return;
        }
        
        const fetchedQuestions = data.questions && Array.isArray(data.questions) ? data.questions : (data.questions?.questions || []);
        let aptCount = fetchedQuestions.filter((q: any) => q.type === 'aptitude').length;
        if (aptCount === 0 && fetchedQuestions.length > 0) {
          aptCount = fetchedQuestions.length;
        }

        let serverEndMs: number | null = null;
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
            if (startData && startData.endAt) {
              serverEndMs = new Date(startData.endAt).getTime();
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
            const timerKey = `aptitude_timer_${id}`;
            if (serverEndMs) {
              const remaining = Math.max(0, Math.round((serverEndMs - Date.now()) / 1000));
              setTimeLeft(remaining);
              if (typeof window !== 'undefined') window.localStorage.setItem(timerKey, String(serverEndMs));
            } else if (typeof window !== 'undefined') {
              const stored = window.localStorage.getItem(timerKey);
              if (stored) {
                const endAt = parseInt(stored, 10) || 0;
                const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
                setTimeLeft(remaining);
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
              await submit(true, 'timer_expired');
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

  const submit = async (autoSubmit?: boolean, reason?: string) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    
    const id = (interviewData?.id) || providedInterviewId || params.id || null;
    if (id) {
        try {
            const ansRes = await authenticatedFetch(`interview/answers/${id}/`);
            if (ansRes.ok) {
                const ansData = await ansRes.json();
                if (ansData && ansData.answers) {
                    questions.forEach((q, i) => {
                        const qid = String(q.id ?? i);
                        if (ansData.answers[qid]) {
                            q.correctAnswer = ansData.answers[qid].correctAnswer;
                            q.correct_answer_text = ansData.answers[qid].correct_answer_text;
                        }
                    });
                }
            }
        } catch(e) {
            console.error("Failed to fetch answers before submit", e);
        }
    }

    const posMarks = Number(interviewData?.positive_marks ?? interviewData?.positiveMarks ?? 1) || 1;
    const negMarks = Math.abs(Number(interviewData?.negative_marks ?? interviewData?.negativeMarks ?? 0)) || 0;
    const unansMarks = Number(interviewData?.unanswered_marks ?? interviewData?.unansweredMarks ?? 0) || 0;

    const evaluateQuestion = (question: any, index: number) => {
      const userKey = answers[getQuestionKey(question, index)];
      let isCorrect = false;
      let selectedText = '';
      const normalizedUserKey = userKey ? String(userKey).trim().toUpperCase() : '';
      const normalizedCorrectAnswer = question?.correctAnswer ? String(question.correctAnswer).trim().toUpperCase() : '';

      if (userKey) {
        if (question.correctAnswer && question.options && typeof question.options === 'object' && !Array.isArray(question.options)) {
          if (normalizedUserKey === normalizedCorrectAnswer) isCorrect = true;
          selectedText = question.options[userKey] || '';
        } else if (Array.isArray(question.options)) {
          const idx = (userKey || '').charCodeAt(0) - 65;
          const selectedOpt = question.options[idx];
          let originalLetter = userKey;

          if (selectedOpt && typeof selectedOpt === 'object' && 'id' in selectedOpt) {
            originalLetter = String.fromCharCode(65 + selectedOpt.id);
            selectedText = selectedOpt.text || '';
          } else {
            selectedText = typeof selectedOpt === 'object' ? selectedOpt.text : String(selectedOpt || '');
          }

          if (/^[A-Z]$/.test(normalizedCorrectAnswer) && originalLetter === normalizedCorrectAnswer) {
            isCorrect = true;
          }
          const normalize = (value: any) => (value || '').toString().trim().toLowerCase();
          if (!isCorrect && normalize(selectedText) === normalize(question.correct_answer_text || question.correctAnswer)) {
            isCorrect = true;
          }
        } else {
          selectedText = userKey;
          const normalize = (value: any) => (value || '').toString().trim().toLowerCase();
          if (normalize(selectedText) === normalize(question.correct_answer_text || question.correctAnswer)) {
            isCorrect = true;
          }
        }
      }

      const marksAwarded = !userKey
        ? unansMarks
        : isCorrect
          ? posMarks
          : (negMarks > 0 ? -negMarks : 0);

      return { userKey, isCorrect, selectedText, marksAwarded };
    };

    const scorableQuestions = questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => question?.options && question?.correctAnswer !== undefined);

    let earnedScore = 0;
    const maxScore = scorableQuestions.length * posMarks;

    scorableQuestions.forEach(({ question, index }) => {
      earnedScore += evaluateQuestion(question, index).marksAwarded;
    });

    const percent = maxScore > 0 ? Math.round(Math.max(0, Math.min(100, (earnedScore / maxScore) * 100))) : 0;

    try {
      if (id) {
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

        const questionSubmissions = questions.map((question: any, index: number) => {
          const key = getQuestionKey(question, index);
          const { userKey, isCorrect, selectedText, marksAwarded } = evaluateQuestion(question, index);

          return {
            problemId: key,
            code: answers[key] || "", 
            language: "text",
            status: userKey ? (isCorrect ? "correct" : "wrong") : "unanswered",
            question_text: question.question || `Question ${index + 1}`,
            options: Array.isArray(question.options) 
              ? question.options.map((opt: any) => typeof opt === 'object' && opt !== null ? opt.text : opt)
              : question.options || [],
            student_answer: selectedText || answers[key] || "",
            correct_answer: question.correctAnswer || "",
            correct_answer_text: question.correct_answer_text || question.correctAnswer || "",
            is_correct: isCorrect,
            marks_awarded: Math.round(marksAwarded * 100) / 100,
            selected_option_label: userKey || "",
            selected_option_text: selectedText || answers[key] || "",
            correct_option_label: question.correctAnswer || "",
            correct_option_text: question.correct_answer_text || question.correctAnswer || ""
          };
        });

        const payload: Record<string, any> = {
          interviewId: id,
          score: Math.round(earnedScore * 100) / 100,
          maxScore: Math.round(maxScore * 100) / 100,
          totalScore: percent,
          aptitude_score: percent,
          violations: violationsPayload,
          submissions: questionSubmissions,
        };
        if (sessionId) payload.sessionId = sessionId;
        if (autoSubmit) {
          payload.auto_submitted = true;
          if (reason) payload.termination_reason = reason;
        }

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
              violations: violationsPayload,
              submissions: questionSubmissions,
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

      // Programmatically exit fullscreen mode
      try {
        if (document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).mozFullScreenElement || (document as any).msFullscreenElement) {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if ((document as any).webkitExitFullscreen) {
            (document as any).webkitExitFullscreen();
          } else if ((document as any).mozCancelFullScreen) {
            (document as any).mozCancelFullScreen();
          } else if ((document as any).msExitFullscreen) {
            (document as any).msExitFullscreen();
          }
        }
      } catch (err) {
        console.warn('Exit fullscreen failed on submit:', err);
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

  const clearOption = (questionKey: string) => {
    setAnswers(prev => {
      const nextAnswers = { ...prev };
      delete nextAnswers[questionKey];
      return nextAnswers;
    });
  };

  const posMarksDisplay = Number(interviewData?.positive_marks ?? interviewData?.positiveMarks ?? 1) || 1;
  const negMarksDisplay = Math.abs(Number(interviewData?.negative_marks ?? interviewData?.negativeMarks ?? 0)) || 0;
  const unansMarksDisplay = Number(interviewData?.unanswered_marks ?? interviewData?.unansweredMarks ?? 0) || 0;

  const next = () => { if (current < questions.length - 1) setCurrent(current + 1); };
  const prev = () => { if (current > 0) setCurrent(current - 1); };


  if (submitted && score !== null) {
    return (
      <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 flex items-center justify-center p-4">
        <Card className="max-w-md w-full rounded-2xl shadow-lg border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden text-center p-8 animate-in fade-in zoom-in-95 duration-200">
          <CardContent className="space-y-5 p-0">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center border border-emerald-200/70 dark:border-emerald-800/40">
                <CheckCircle className="w-9 h-9 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Assessment Submitted!
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Thank you for completing the assessment. Your responses have been recorded and sent for evaluation.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <Button
                onClick={() => navigate(interviewHistoryRoute)}
                className="w-full h-10 rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
              >
                View Interview History
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-slate-50/70 py-6 sm:py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl px-4 space-y-5">
        {/* Header with Timer */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <div className="flex flex-col gap-4 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Aptitude Assessment
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <span className="text-emerald-600 dark:text-emerald-400">+{posMarksDisplay}</span>
                  <span>/</span>
                  <span className={negMarksDisplay > 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-500"}>
                    {negMarksDisplay > 0 ? `-${negMarksDisplay}` : "0"}
                  </span>
                  <span>/</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {unansMarksDisplay > 0 ? `+${unansMarksDisplay}` : unansMarksDisplay} Unanswered
                  </span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Question {current + 1} of {questions.length}
              </h1>
            </div>

            <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 self-start sm:self-auto shrink-0">
              <Clock className="h-4 w-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 leading-none">
                  Time Remaining
                </p>
                <p className={`text-2xl font-extrabold tabular-nums leading-tight mt-0.5 ${timeColor}`}>
                  {formatTime(timeLeft)}
                </p>
              </div>
            </div>
          </div>

          {/* Full-width Progress + Question Navigator */}
          <div className="px-5 sm:px-6 pb-4 pt-1 space-y-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/40 dark:bg-slate-900/40">
            <div className="flex items-center gap-3 pt-3">
              <Progress value={progress} className="h-2 flex-1" />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                {Math.round(progress)}%
              </span>
            </div>
            {questions.length > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {questions.map((item, idx) => {
                  const isCurrent = idx === current;
                  const isAnswered = Boolean(answers[getQuestionKey(item, idx)]);
                  return (
                    <button
                      key={getQuestionKey(item, idx)}
                      type="button"
                      onClick={() => setCurrent(idx)}
                      className={`h-7 min-w-[28px] px-2 rounded-lg text-xs font-bold transition-all ${
                        isCurrent
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : isAnswered
                            ? 'bg-primary/15 text-primary border border-primary/30 hover:bg-primary/20'
                            : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Question Card */}
        <Card className="rounded-2xl border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-5">
            <div className="flex items-start gap-3.5">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold shrink-0 mt-0.5">
                {current + 1}
              </div>
              <CardTitle className="text-base sm:text-lg font-bold leading-relaxed text-slate-900 dark:text-slate-100 break-words">
                {q.question}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 bg-white dark:bg-slate-900">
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
                  opts = q.options.map((v: any, i: number) => {
                    if (typeof v === 'object' && v !== null && 'id' in v) {
                      return { key: String.fromCharCode(65 + i), text: String(v.text) };
                    }
                    return { key: String.fromCharCode(65 + i), text: String(v) };
                  });
                } else if (typeof q.options === 'string') {
                  const parts = q.options.split(/\r?\n/).map((s: string) => s.trim()).filter(Boolean);
                  opts = parts.map((v: string, i: number) => ({ key: String.fromCharCode(65 + i), text: v }));
                }

                return opts.map((optObj, idx) => {
                  const isSelected = answers[getQuestionKey(q, current)] === optObj.key;
                  return (
                    <label
                      key={optObj.key || idx}
                      className={`flex cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-3.5 transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/5 dark:bg-primary/10 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-primary/40 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${getQuestionKey(q, current)}`}
                        value={optObj.key}
                        checked={isSelected}
                        onChange={() => selectOption(getQuestionKey(q, current), optObj.key)}
                        className="sr-only"
                      />
                      <span
                        className={`flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {optObj.key}
                      </span>
                      <span className={`text-sm font-medium flex-1 ${isSelected ? 'text-slate-900 dark:text-white font-semibold' : 'text-slate-700 dark:text-slate-300'}`}>
                        {optObj.text}
                      </span>
                    </label>
                  );
                });
              })()}
            </div>
            {answers[getQuestionKey(q, current)] && (
              <div className="mt-4 flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => clearOption(getQuestionKey(q, current))}
                  className="text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                >
                  Clear Selection (Leave Unanswered)
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Button
            onClick={prev}
            disabled={current === 0}
            variant="outline"
            className="h-10 px-5 rounded-xl font-semibold text-xs border-slate-200 dark:border-slate-700"
          >
            <ChevronLeft className="mr-1.5 h-4 w-4" />
            Previous
          </Button>

          {current < questions.length - 1 ? (
            <Button
              onClick={next}
              className="h-10 px-6 rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
            >
              Next
              <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() => submit()}
              className="h-10 px-6 rounded-xl font-semibold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              Submit Assessment
              <CheckCircle className="ml-1.5 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}