"use client";

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, Brain, Send, User, Bot, Sparkles, MessageSquare } from "lucide-react";
import { authenticatedFetch, apiFetch } from "@/lib/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import InterviewLayout from "./InterviewLayout";

interface GeminiQuestion {
  id: string;
  question: string;
  type: string;
  difficulty: string;
  category: string;
  options?: string[];
  correctAnswer?: string;
}

interface InterviewResponse {
  questionId: string;
  question: string;
  answer: string;
}

export default function ChatInterview({ interviewId: providedInterviewId }: { interviewId?: string }) {
  const navigate = useNavigate();
  const params = useParams();
  
  const [interviewData, setInterviewData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState(0);
  const [responses, setResponses] = useState<InterviewResponse[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        setLoading(true);
        const id = providedInterviewId || params.id || '';
        const response = await authenticatedFetch(`interview/get/${id}/`);
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error || "Failed to fetch interview data");
        
        const interview = data.questions?.questions ? data.questions : data;
        setInterviewData(interview);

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
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [providedInterviewId, params.id]);

  useEffect(() => {
    const timer = setInterval(() => setElapsedTime(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSend = async () => {
    if (!currentAnswer.trim()) return;
    
    const question = interviewData.questions[current];
    const newResponses = [...responses, { questionId: question.id, question: question.question, answer: currentAnswer }];
    setResponses(newResponses);
    setCurrentAnswer("");

    if (current < interviewData.questions.length - 1) {
      setCurrent(current + 1);
    } else {
      handleSubmit(newResponses);
    }
  };

  const handleSubmit = async (finalResponses: InterviewResponse[]) => {
    setIsSubmitting(true);
    try {
      await apiFetch('/interview/submit/', {
        method: "POST",
        body: JSON.stringify({
          interviewId: providedInterviewId || params.id,
          totalScore: 0, // AI evaluation happens on backend usually
          sessionId,
          submissions: finalResponses,
          feedback: "Chat interview completed.",
        }),
      });
      toast.success("Interview completed!");
      navigate("/dashboard?tab=interview_history");
    } catch (e) {
      toast.error("Failed to submit results");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (error) return <div className="h-screen flex items-center justify-center text-red-500">{error}</div>;

  const questions = interviewData.questions;
  const currentQuestion = questions[current];

  return (
    <InterviewLayout
      title={interviewData.title || "Chat Interview"}
      elapsedTime={elapsedTime}
      onEndSession={() => navigate("/dashboard")}
      sidebar={
        <Card className="flex-1 rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-gray-900 flex flex-col overflow-hidden relative">
          <div className="p-6 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-gray-900 dark:text-white">Chat History</h2>
            </div>
            <Badge variant="outline" className="text-indigo-600 border-indigo-100 dark:text-indigo-400 dark:border-indigo-900">
              {responses.length} / {questions.length} Answered
            </Badge>
          </div>

          <ScrollArea className="flex-1 p-6" ref={scrollRef}>
            <div className="space-y-6">
              {responses.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-gray-400 space-y-3 opacity-50">
                  <Sparkles className="w-12 h-12" />
                  <p className="text-sm font-medium">Your conversation will appear here...</p>
                </div>
              ) : (
                responses.map((m, i) => (
                  <div key={i} className="space-y-4">
                    <div className="flex flex-col items-start">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Interviewer</span>
                      </div>
                      <div className="max-w-[85%] p-4 rounded-2xl text-sm font-medium bg-gray-50 border border-gray-100 rounded-tl-none">
                        {m.question}
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-2 mb-1.5 flex-row-reverse">
                        <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">You</span>
                      </div>
                      <div className="max-w-[85%] p-4 rounded-2xl text-sm font-medium bg-indigo-600 text-white rounded-tr-none shadow-sm">
                        {m.answer}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </Card>
      }
    >
      <div className="flex flex-col gap-6 h-full overflow-hidden">
        <div className="space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
            <span>Interview Progress</span>
            <span>{current + 1} of {questions.length}</span>
          </div>
          <Progress value={((current + 1) / questions.length) * 100} className="h-2 bg-indigo-50" />
        </div>

        <Card className="flex-1 rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-gray-900 flex flex-col overflow-hidden">
          <CardHeader className="p-8 border-b border-gray-50">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                <Brain className="w-5 h-5 text-indigo-600" />
              </div>
              <Badge className="bg-indigo-50 text-indigo-600 border-indigo-100">Question {current + 1}</Badge>
            </div>
            <CardTitle className="text-2xl font-bold leading-relaxed">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 p-8 flex flex-col gap-6">
            <div className="flex-1">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Your Answer</h3>
              <Textarea
                placeholder="Type your detailed response here..."
                className="flex-1 min-h-[200px] rounded-3xl border-gray-100 bg-gray-50/50 p-6 focus:ring-4 focus:ring-indigo-50 transition-all resize-none text-lg leading-relaxed"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
              />
            </div>
            
            <div className="flex justify-end gap-4">
              <Button
                onClick={handleSend}
                disabled={!currentAnswer.trim() || isSubmitting}
                className="rounded-2xl px-8 h-14 bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-100 gap-3"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {current === questions.length - 1 ? "Finish Interview" : "Next Question"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </InterviewLayout>
  );
}
