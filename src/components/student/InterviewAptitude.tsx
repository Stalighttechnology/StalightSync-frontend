"use client";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import { apiFetch, authenticatedFetch } from "@/lib/api";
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
        // unify questions
        const questions = data.questions && Array.isArray(data.questions) ? data.questions : (data.questions?.questions || []);
        if (mounted) setInterviewData({ ...data, questions });
        // set timer based on question counts (1 min per aptitude question)
        const fetchedQuestions = data.questions && Array.isArray(data.questions) ? data.questions : (data.questions?.questions || []);
        let aptCount = fetchedQuestions.filter((q: any) => q.type === 'aptitude').length;
        // If no explicit type flags found, assume all questions are aptitude
        if (aptCount === 0 && fetchedQuestions.length > 0) {
          aptCount = fetchedQuestions.length;
        }

        // start server session for this aptitude interview (store sessionId)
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
        const totalSec = aptCount * 60; // 1 minute per aptitude question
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

  // start countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (!prev || prev <= 1) {
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          // auto-submit when time ends
          submit();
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
  }, [timeLeft]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading aptitude interview...</div>;
  if (error) return <div className="flex items-center justify-center min-h-screen text-red-500">Error: {error}</div>;
  if (!interviewData) return <div className="flex items-center justify-center min-h-screen">No interview data</div>;

  const questions: any[] = interviewData.questions || [];
  
  if (questions.length === 0) {
    return <div className="flex items-center justify-center min-h-screen flex-col gap-4">
      <div className="text-xl font-bold text-gray-700">No questions found</div>
      <p className="text-gray-500">This aptitude interview does not have any questions assigned to it.</p>
      <Button onClick={() => navigate(interviewHistoryRoute)}>Go Back</Button>
    </div>;
  }

  const q = questions[current];
  const progress = ((current + 1) / Math.max(questions.length, 1)) * 100;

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

  const posMarks = Number(interviewData?.positive_marks ?? interviewData?.positiveMarks ?? 1) || 1;
  const negMarks = Math.abs(Number(interviewData?.negative_marks ?? interviewData?.negativeMarks ?? 0)) || 0;
  const unansMarks = Number(interviewData?.unanswered_marks ?? interviewData?.unansweredMarks ?? 0) || 0;

  const next = () => { if (current < questions.length - 1) setCurrent(current + 1); };
  const prev = () => { if (current > 0) setCurrent(current - 1); };

  const submit = async () => {
    const evaluateQuestion = (question: any, index: number) => {
      const userKey = answers[getQuestionKey(question, index)];
      let isCorrect = false;
      let selectedText = '';
      const correctText = question.correct_answer_text || question.correctAnswer || '';
      const normalize = (value: any) => (value || '').toString().trim().toLowerCase();

      if (userKey) {
        if (question.options && typeof question.options === 'object' && !Array.isArray(question.options)) {
          selectedText = question.options[userKey] || '';
        } else if (Array.isArray(question.options)) {
          const idx = (userKey || '').charCodeAt(0) - 65;
          const selectedOpt = question.options[idx];
          selectedText = selectedOpt && typeof selectedOpt === 'object' ? selectedOpt.text : String(selectedOpt || '');
        } else {
          selectedText = userKey;
        }

        if (normalize(selectedText) === normalize(correctText)) {
          isCorrect = true;
        }
      }

      const marksAwarded = !userKey
        ? unansMarks
        : isCorrect
          ? posMarks
          : (negMarks > 0 ? -negMarks : 0);

      return { userKey, isCorrect, selectedText, correctText, marksAwarded };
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
    setScore(percent);
    setSubmitted(true);
    
    try {
      const id = (interviewData?.id) || providedInterviewId || params.id || null;
      if (id) {
        const questionSubmissions = questions.map((question: any, index: number) => {
          const key = getQuestionKey(question, index);
          const { userKey, isCorrect, selectedText, correctText, marksAwarded } = evaluateQuestion(question, index);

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
            is_correct: isCorrect,
            marks_awarded: Math.round(marksAwarded * 100) / 100,
            selected_option_label: userKey || "",
            selected_option_text: selectedText || "",
            correct_option_label: question.correctAnswer || "",
            correct_option_text: correctText || ""
          };
        });

        const submitRes = await apiFetch('/interview/submit/', {
          method: 'POST',
          body: JSON.stringify({
            interviewId: id,
            score: Math.round(earnedScore * 100) / 100,
            maxScore: Math.round(maxScore * 100) / 100,
            totalScore: percent,
            aptitude_score: percent,
            sessionId,
            submissions: questionSubmissions
          }),
        });

        if (!submitRes.ok) {
          const err = await submitRes.json().catch(() => ({}));
          throw new Error(err?.error || `Failed to submit interview: ${submitRes.status}`);
        }

        // Refresh attend-interview + history tables on dashboard
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] }),
          queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] }),
        ]);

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

        navigate(interviewHistoryRoute);
      }
    } catch (e) {
      console.error('Error submitting aptitude interview:', e);
    }
    // Optionally: you could POST results to backend here to persist
    // clear persisted timer
    try {
      if (typeof window !== 'undefined') {
        const resolved = (params as any);
        // params may be a promise; try to read id from interviewData if available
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

  if (submitted && score !== null) {
    return (
      <div className="container mx-auto p-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Aptitude Results</span>
              <Badge className="!bg-[#1d243c] !text-white">Score: {score}%</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">You scored <strong>{score}%</strong> on the aptitude section.</p>
            <div className="text-right">
              <Button onClick={() => navigate(interviewHistoryRoute)} className="inline-flex items-center !bg-[#1d243c] hover:!bg-black !text-white">
                <CheckCircle className="mr-2" /> Go To Interview History
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <div className="mb-4 bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-2">
          <div>
            <div className="text-sm text-gray-600">Question</div>
            <div className="font-semibold">{current + 1} of {questions.length}</div>
            <div className="text-xs text-gray-500 mt-0.5">
              +{posMarks} Correct · {negMarks > 0 ? `-${negMarks}` : '0'} Wrong · {unansMarks > 0 ? `+${unansMarks}` : unansMarks} Unanswered
            </div>
          </div>
          <div className="w-1/2">
            <Progress value={progress} />
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500">Time Remaining</div>
            <div className="font-mono font-semibold text-lg">{formatTime(timeLeft)}</div>
          </div>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{q.question}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(() => {
              // Build options array of { key, text } preserving keys when provided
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

              return opts.map((optObj, idx) => (
                <label key={optObj.key || idx} className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name={`q-${getQuestionKey(q, current)}`}
                    value={optObj.key}
                    checked={answers[getQuestionKey(q, current)] === optObj.key}
                    onChange={() => selectOption(getQuestionKey(q, current), optObj.key)}
                  />
                  <span>{optObj.key}. {optObj.text}</span>
                </label>
              ));
            })()}
          </div>
          {answers[getQuestionKey(q, current)] && (
            <div className="mt-4 flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={() => clearOption(getQuestionKey(q, current))} className="text-xs text-gray-500 hover:text-red-600">
                Clear Selection
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button onClick={prev} disabled={current === 0} variant="outline" className="!bg-white hover:!bg-gray-100 !text-gray-900 !border-gray-300">Previous</Button>
        {current < questions.length - 1 ? (
          <Button onClick={next} className="!bg-[#1d243c] hover:!bg-black !text-white">Next</Button>
        ) : (
          <Button onClick={submit} className="!bg-green-600 hover:!bg-green-700 !text-white">Submit</Button>
        )}
      </div>
    </div>
  );
}
