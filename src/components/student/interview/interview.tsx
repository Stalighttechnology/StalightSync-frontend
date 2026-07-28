"use client";

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Mic, MicOff, PhoneOff, VideoOff,
  MessageSquare, User, Bot, Sparkles,
  AlertCircle, CheckCircle2,
  Clock, Shield, Settings, Volume2,
  Activity, Zap, Info, Award, ChevronDown, ChevronUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { FetchMockInterviews } from "@/hooks/react-query/functions";
import { toast } from "sonner";
import Loader from "@/components/ui/loader";
import { getCurrentUser, apiFetch } from "@/lib/api";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES & INTERFACES
// ─────────────────────────────────────────────────────────────────────────────

interface InterViewData {
  id: string;
  name: string;
  questions?: string;
  apiKey?: string;
  difficulty?: string;
  duration?: number;
  role?: string;
  interviewType?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function InterviewPage({ interviewData: initialData }: { interviewData?: InterViewData }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  // State for Interview Data
  const [interviewData, setInterviewData] = useState<InterViewData | null>(initialData || null);
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(!initialData);

  // Flow State
  const [isSetupOpen, setIsSetupOpen] = useState(true);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [micEnabled, setMicEnabled] = useState(false);
  const [showTips, setShowTips] = useState(false);
  
  // Session State
  const [messages, setMessages] = useState<{ text: string; isUser: boolean; timestamp: Date }[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  // Refs
  const scrollRef = useRef<HTMLDivElement>(null);

  // Data Fetching
  const { data: allInterviews } = useQuery({
    queryKey: [QueryKeys.fetch_interview],
    queryFn: FetchMockInterviews,
  });

  useEffect(() => {
    const init = async () => {
      try {
        const user = await getCurrentUser();
        setUserData(user);

        if (id === 'mock-session') {
           // Handle transient mock session if needed
           setInterviewData({
             id: 'mock-session',
             name: 'Mock Interview Session',
             role: 'Candidate',
             difficulty: 'Medium',
             duration: 30
           });
        } else if (allInterviews) {
          const found = allInterviews.find((i: any) => String(i.id) === id);
          if (found) {
            setInterviewData({
              id: String(found.id),
              name: found.name,
              difficulty: found.difficultyLevel,
              duration: 30, // Default duration
              role: found.role,
              interviewType: found.interviewType
            });
          }
        }
      } catch (err) {
        console.error("Initialization error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [id, allInterviews]);

  // Live Session Hook
  const { connect, disconnect, connectionState, error, volume, quotaBlockedUntil, isQuotaBlocked, clearQuotaBlock } = useLiveSession(
    (text, isUser) => {
      setMessages(prev => [...prev, { text, isUser, timestamp: new Date() }]);
    }
  );

  // Effects
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (connectionState === "CONNECTED" && !sessionStartTime) {
      setSessionStartTime(new Date());
    }
    if (sessionStartTime) {
      timer = setInterval(() => {
        setElapsedTime(Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [connectionState, sessionStartTime]);

  // Handlers
  const requestMicPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicEnabled(true);
      toast.success("Microphone access granted");
    } catch (err) {
      setMicEnabled(false);
      toast.error("Please enable microphone access to proceed");
    }
  };

  const startCountdown = () => {
    if (!micEnabled) {
      requestMicPermission();
      return;
    }
    setIsCountingDown(true);
    let count = 3;
    const interval = setInterval(() => {
      count -= 1;
      setCountdown(count);
      if (count === 0) {
        clearInterval(interval);
        initiateSession();
      }
    }, 1000);
  };

  const initiateSession = async () => {
    if (!interviewData) return;
    setIsSetupOpen(false);
    setIsCountingDown(false);

    const params = {
      interviewId: interviewData.id,
      topic: interviewData.name,
      difficulty: interviewData.difficulty || "Medium",
      role: interviewData.role || "Candidate",
      apiKey: "" // Will be handled by the hook/backend
    };

    try {
      await connect(params);
    } catch (err) {
      console.error("Session start error:", err);
      toast.error("Failed to connect to the interview server");
    }
  };

  const handleHangUp = async () => {
    setIsCompleting(true);
    try {
      await disconnect();
      await queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] });
      await queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] });

      toast.success("Interview session completed");
      
      if (id === "mock-session") {
        navigate("/dashboard");
      } else {
        navigate(`/learn-practice/mock-interview/report/${id}`);
      }
    } catch (err) {
      console.error("Error ending session:", err);
      navigate("/dashboard");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getAvatarUrl = () => {
    if (!userData) return null;
    const pic = userData?.profile_picture_url || userData?.profilePictureUrl || userData?.image || userData?.profile_picture;
    if (!pic) return null;
    if (pic.startsWith('http')) return pic;
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
    const baseUrl = apiBaseUrl.replace(/\/api\/?$/, '');
    return `${baseUrl}${pic}`;
  };

  const avatarUrl = getAvatarUrl();

  const displayName = userData
    ? ((userData?.first_name && String(userData.first_name).trim())
        ? (userData?.last_name ? `${userData.first_name} ${userData.last_name}` : userData.first_name)
        : (userData?.name ? userData.name : (userData?.username ?? 'Candidate')))
    : "You";

  if (isLoading) return <Loader />;
  if (!interviewData) return <div className="p-8 text-center">Interview not found.</div>;

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER UI
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] dark:bg-gray-950 overflow-hidden font-sans">
      
      {/* QUOTA BLOCKED NOTIFICATION */}
      {isQuotaBlocked && quotaBlockedUntil && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] animate-in slide-in-from-top-10">
          <Card className="bg-rose-500 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4 border-none">
            <AlertCircle className="w-6 h-6" />
            <div className="flex flex-col">
              <p className="font-black text-sm uppercase tracking-widest">Quota Limit Reached</p>
              <p className="text-xs font-bold opacity-90">Please wait {Math.max(0, Math.ceil((quotaBlockedUntil - Date.now()) / 1000))}s or retry.</p>
            </div>
            <Button 
              size="sm" 
              onClick={() => clearQuotaBlock()} 
              className="bg-white text-rose-500 hover:bg-rose-50 rounded-xl font-bold border-none h-8"
            >
              Retry
            </Button>
          </Card>
        </div>
      )}

      {/* SETUP DIALOG */}
      <Dialog open={isSetupOpen} onOpenChange={(open) => {
        if (!open) {
          navigate(-1);
        }
      }}>
        <DialogContent className="sm:max-w-[500px] max-h-[92vh] overflow-y-auto bg-white/95 backdrop-blur-2xl border-indigo-100 shadow-2xl rounded-[2rem] p-0">
          <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
          
          <div className="p-6 md:p-7">
            <DialogHeader>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-[1.5rem] flex items-center justify-center border border-indigo-100 dark:border-indigo-800 shadow-inner">
                  <Award className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <DialogTitle className="text-2xl font-black text-center text-gray-900 dark:text-white tracking-tight">
                Ready for your Interview?
              </DialogTitle>
              <DialogDescription className="text-center text-gray-500 dark:text-gray-400 text-sm mt-1">
                Showcase your skills for <span className="font-bold text-indigo-600 dark:text-indigo-400">{interviewData.name}</span>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 my-5">
              {/* Mic Status */}
              <div className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${micEnabled ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/30' : 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800/30'}`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${micEnabled ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                    {micEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-gray-900 dark:text-white">Microphone Access</p>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                      {micEnabled ? 'System ready for recording' : 'Required for voice interaction'}
                    </p>
                  </div>
                </div>
                {!micEnabled && (
                  <Button size="sm" onClick={requestMicPermission} className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs h-8 px-3">
                    Allow
                  </Button>
                )}
                {micEnabled && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              </div>

              {/* Quick Tips Accordion */}
              <div className="border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
                <button 
                  onClick={() => setShowTips(!showTips)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    <span className="font-bold text-sm text-gray-700 dark:text-gray-200">Success Tips</span>
                  </div>
                  {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showTips && (
                  <div className="p-4 bg-white dark:bg-gray-900 space-y-2.5">
                    {[
                      "Speak clearly and stay on topic.",
                      "Ensure you are in a quiet environment.",
                      "Take a second to think before responding."
                    ].map((tip, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-gray-600 dark:text-gray-400">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                        {tip}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Metadata Cards */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Difficulty</p>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">{interviewData.difficulty || 'Medium'}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Duration</p>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">{interviewData.duration || 30} Mins</p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                className="w-full h-11 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-sm rounded-xl shadow-md transition-all transform hover:scale-[1.01] active:scale-95 disabled:opacity-50"
                disabled={isCountingDown}
                onClick={startCountdown}
              >
                {isCountingDown ? (
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 animate-spin" />
                    Starting in {countdown}...
                  </span>
                ) : "I'm Ready, Let's Go"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* COMPLETION OVERLAY */}
      {isCompleting && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] animate-in fade-in duration-500">
          <Card className="bg-white dark:bg-gray-900 p-10 rounded-[3rem] shadow-2xl text-center border-none max-w-md mx-4">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 bg-indigo-100 dark:bg-indigo-900/30 rounded-full animate-ping"></div>
              <div className="relative bg-white dark:bg-gray-800 rounded-full w-24 h-24 flex items-center justify-center shadow-lg border border-indigo-50 dark:border-indigo-800">
                <Sparkles className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              </div>
            </div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">Analyzing Session</h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">Please wait while we generate your personalized feedback report...</p>
          </Card>
        </div>
      )}

      {/* HEADER */}
      <header className="h-20 bg-white/70 backdrop-blur-md border-b border-gray-100 dark:bg-gray-950/70 dark:border-gray-800 flex items-center justify-between px-6 md:px-12 z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-indigo-200 dark:shadow-indigo-900/20 shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 dark:text-white truncate max-w-[150px] md:max-w-md tracking-tight uppercase">
              {interviewData.name}
            </h1>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full animate-pulse ${connectionState === "CONNECTED" ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{connectionState}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Time Elapsed</span>
            <span className="text-xl font-black tabular-nums text-indigo-600 dark:text-indigo-400">{formatTime(elapsedTime)}</span>
          </div>
          <Button
            variant="destructive"
            onClick={handleHangUp}
            className="rounded-2xl px-6 bg-rose-500 hover:bg-rose-600 text-white font-bold shadow-lg shadow-rose-100 dark:shadow-rose-900/10 flex items-center gap-2 group border-none"
          >
            <PhoneOff className="w-4 h-4 group-hover:animate-bounce" />
            <span className="hidden sm:inline">End Interview</span>
          </Button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col gap-6 max-w-[1600px] mx-auto w-full overflow-hidden">
        {/* MAIN CONTENT: DUAL AVATAR DESIGN FROM INTERVIEW-BODY */}
        <div className={`w-full flex-1 flex flex-col md:flex-row items-center justify-center gap-8 p-4 min-h-0 transition-all duration-700 ${messages.length > 0 ? 'scale-90 md:scale-95' : 'scale-100'}`}>
          
          {/* INTERVIEWER BOX */}
          <div className="flex flex-col items-center justify-center h-full max-h-[500px] w-full max-w-xl p-8 border-2 border-black rounded-[45px] bg-[#e7e9fb] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] relative transition-all duration-500">
            <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
              {volume > 0.05 && (
                <div className="absolute w-32 h-32 md:w-40 md:h-40 bg-[#f78c74]/45 rounded-full animate-ping" />
              )}
              <img
                src="/robot-orange.png"
                alt="Stalight Sync Interviewer"
                className="w-full h-full object-contain animate-pulse z-10 pointer-events-none"
              />
            </div>
            <div className="mt-6 flex flex-col items-center gap-2">
              <span className="text-2xl font-black text-[#1d243c] tracking-tight uppercase">Stalight Sync AI</span>
              <Badge className="bg-[#1d243c] text-white px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border-none">Interviewer</Badge>
            </div>

            {/* Speaking Indicator Bars */}
            {volume > 0.02 && (
              <div className="absolute bottom-10 flex items-end gap-1 h-12">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-[#1d243c]/80 rounded-full animate-wave"
                    style={{
                      height: `${20 + Math.random() * 60}%`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  ></div>
                ))}
              </div>
            )}
          </div>

          {/* CANDIDATE BOX */}
          <div className="hidden md:flex flex-col items-center justify-center h-full max-h-[500px] w-full max-w-xl p-8 border-2 border-black rounded-[45px] bg-[#e7e9fb] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] transition-all duration-500">
            <div className="relative w-40 h-40 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-white shadow-inner bg-white/50 flex items-center justify-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Candidate"
                  className="w-full h-full object-cover pointer-events-none"
                />
              ) : (
                <User className="w-20 h-20 text-[#1d243c]/40" />
              )}
              {volume > 0.1 && (
                <div className="absolute inset-0 bg-indigo-500/20 animate-pulse"></div>
              )}
            </div>
            <div className="mt-8 flex flex-col items-center gap-2">
              <span className="text-2xl font-black text-[#1d243c] tracking-tight uppercase">
                {displayName}
              </span>
              <Badge variant="outline" className="text-[#1d243c]/60 border-[#1d243c]/20 px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">Candidate (You)</Badge>
            </div>
          </div>
        </div>

        {/* TRANSCRIPTION AREA - Only shows when messages exist (Normal Flow) */}
        {messages.length > 0 && (
          <div className="w-full max-w-6xl mx-auto px-6 pb-6 animate-in slide-in-from-bottom-10 duration-700">
            <Card className="rounded-[2.5rem] border-2 border-black bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] overflow-hidden">
              <div className="p-4 bg-[#1d243c] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-white" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">Live Transcript</span>
                </div>
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse delay-75"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse delay-150"></div>
                </div>
              </div>
              <ScrollArea className="h-[150px] p-4" ref={scrollRef}>
                <div className="space-y-4">
                  {messages.map((m, i) => (
                    <div key={i} className={`flex gap-3 text-sm ${m.isUser ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-1 ${m.isUser ? 'bg-indigo-600 text-white' : 'bg-rose-600 text-white'}`}>
                        {m.isUser ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                      </div>
                      <div className={`p-4 rounded-2xl max-w-[80%] ${m.isUser ? 'bg-indigo-50 text-indigo-900 rounded-tr-none' : 'bg-gray-50 text-gray-900 rounded-tl-none'}`}>
                        <p className="font-bold leading-relaxed">{m.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          </div>
        )}

        {/* USER CONTROLS PANEL */}
        <div className="w-full max-w-xl mx-auto mb-8 px-6">
          <div className="bg-[#e7e9fb] rounded-full p-3 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-around">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`w-12 h-12 rounded-full border-2 border-black flex items-center justify-center transition-all ${isMuted ? 'bg-rose-500 text-white' : 'bg-white text-[#1d243c] hover:bg-white/80'}`}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <div className="h-8 w-px bg-black/20"></div>
            <button className="w-12 h-12 rounded-full border-2 border-black bg-white text-[#1d243c] hover:bg-white/80 flex items-center justify-center transition-all">
              <Settings className="w-5 h-5" />
            </button>
            <div className="h-8 w-px bg-black/20"></div>
            <button className="w-12 h-12 rounded-full border-2 border-black bg-white text-[#1d243c] hover:bg-white/80 flex items-center justify-center transition-all">
              <Info className="w-5 h-5" />
            </button>
          </div>
        </div>

      </main>

      {/* Global CSS for animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes wave {
          0%, 100% { transform: scaleY(1); opacity: 0.5; }
          50% { transform: scaleY(2); opacity: 1; }
        }
        .animate-wave {
          animation: wave 1.2s ease-in-out infinite;
        }
      ` }} />
    </div>
  );
}
