"use client";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Brain, Timer, ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import { apiFetch, authenticatedFetch } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { toast } from "sonner";
import InterviewLayout from "./InterviewLayout";

export default function AptitudeInterview({ interviewId: providedInterviewId }: { interviewId?: string }) {
  const navigate = useNavigate();
  const params = useParams();
  const queryClient = useQueryClient();
  const interviewHistoryRoute = '/dashboard?tab=interview_history';
  
  const [interviewData, setInterviewData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [interviewId, setInterviewId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [totalTime, setTotalTime] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  const timerRef = useRef<any>(null);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);
        const id = providedInterviewId || params.id || '';
        const res = await authenticatedFetch(`interview/get/${id}/`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch interview');
        
        const questions = data.questions && Array.isArray(data.questions) ? data.questions : (data.questions?.questions || []);
        setInterviewData({ ...data, questions });
        
        const totalSec = questions.length * 60;
        setTotalTime(totalSec);

        const timerKey = `aptitude_timer_${id}`;
        const stored = localStorage.getItem(timerKey);
        if (stored) {
          const endAt = parseInt(stored, 10) || 0;
          const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
          setTimeLeft(remaining > 0 ? remaining : totalSec);
        } else {
          const newEnd = Date.now() + totalSec * 1000;
          localStorage.setItem(timerKey, String(newEnd));
          setTimeLeft(totalSec);
        }

        try {
          const startRes = await apiFetch('/interview/session/start/', {
            method: 'POST',
            body: JSON.stringify({ interviewId: id }),
          });
          if (startRes.ok) {
            const startData = await startRes.json();
            if (startData && startData.sessionId) setSessionId(String(startData.sessionId));
          }
        } catch (e) {}
        
        setInterviewId(id);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [providedInterviewId, params.id]);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmit();
            return 0;
          }
          setElapsedTime(e => e + 1);
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft, submitted]);

  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);
    
    try {
      const questions = interviewData.questions;
      let correct = 0;
      questions.forEach((q: any) => {
        if (answers[q.id] === q.correctAnswer) correct++;
      });
      const finalScore = Math.round((correct / questions.length) * 100);
      setScore(finalScore);

      await apiFetch('/interview/submit/', {
        method: "POST",
        body: JSON.stringify({
          interviewId,
          totalScore: finalScore,
          sessionId,
          feedback: `Aptitude interview completed. Score: ${finalScore}%`,
        }),
      });

      localStorage.removeItem(`aptitude_timer_${interviewId}`);
      await queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] });
      toast.success("Interview submitted successfully!");
    } catch (e) {
      toast.error("Failed to submit results");
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (error) return <div className="h-screen flex items-center justify-center text-red-500">{error}</div>;

  const questions = interviewData.questions;
  const currentQuestion = questions[current];

  return (
    <InterviewLayout
      title={interviewData.name || "Aptitude Interview"}
      elapsedTime={elapsedTime}
      onEndSession={() => navigate(interviewHistoryRoute)}
    >
      <div className="flex flex-col gap-6 h-full max-w-4xl mx-auto w-full overflow-hidden">
        {/* Progress Bar */}
        <div className="space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
            <span>Progress</span>
            <span>{current + 1} of {questions.length} Questions</span>
          </div>
          <Progress value={((current + 1) / questions.length) * 100} className="h-2 bg-gray-100 dark:bg-gray-800" />
        </div>

        {/* Question Card */}
        <Card className="flex-1 rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-gray-900 flex flex-col overflow-hidden">
          <CardHeader className="p-8 border-b border-gray-50 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
                <Brain className="w-5 h-5 text-indigo-600" />
              </div>
              <Badge className="bg-indigo-50 text-indigo-600 border-indigo-100">Question {current + 1}</Badge>
            </div>
            <CardTitle className="text-2xl font-bold leading-relaxed text-gray-900 dark:text-white">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuestion.options?.map((option: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setAnswers({ ...answers, [currentQuestion.id]: option })}
                  className={`group relative p-6 rounded-3xl text-left transition-all border-2 flex items-center justify-between ${
                    answers[currentQuestion.id] === option
                      ? "border-indigo-600 bg-indigo-50/50 ring-4 ring-indigo-50"
                      : "border-gray-100 bg-gray-50/30 hover:border-indigo-200 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      answers[currentQuestion.id] === option ? "bg-indigo-600 text-white" : "bg-white text-gray-400 border border-gray-100"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className={`font-semibold ${answers[currentQuestion.id] === option ? "text-indigo-900" : "text-gray-700"}`}>
                      {option}
                    </span>
                  </div>
                  {answers[currentQuestion.id] === option && (
                    <CheckCircle className="w-6 h-6 text-indigo-600 animate-in zoom-in duration-300" />
                  )}
                </button>
              ))}
            </div>
          </CardContent>

          {/* Navigation Controls */}
          <div className="p-8 bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between shrink-0">
            <Button
              variant="outline"
              onClick={() => setCurrent(prev => Math.max(0, prev - 1))}
              disabled={current === 0}
              className="rounded-2xl px-6 h-12 gap-2 font-bold"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            {current === questions.length - 1 ? (
              <Button
                onClick={handleSubmit}
                disabled={submitted}
                className="rounded-2xl px-8 h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-100 gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Complete Interview
              </Button>
            ) : (
              <Button
                onClick={() => setCurrent(prev => Math.min(questions.length - 1, prev + 1))}
                className="rounded-2xl px-8 h-12 bg-gray-900 hover:bg-black text-white font-bold shadow-lg gap-2"
              >
                Next Question
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </InterviewLayout>
  );
}
