"use client";

import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mic, MicOff, PhoneOff, Video, VideoOff,
  MessageSquare, User, Bot, Sparkles,
  ChevronRight, AlertCircle, CheckCircle2,
  Clock, Shield, Settings, Volume2,
  Activity, Zap, Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { toast } from "sonner";

interface InterViewData {
  id: string;
  name: string;
  questions?: string;
  apiKey?: string;
  difficulty?: string;
  duration?: number;
  role?: string;
}

interface InterviewSessionProps {
  InterViewData: InterViewData;
  startInterview?: boolean;
}

export default function InterviewSession({ InterViewData, startInterview }: InterviewSessionProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // State
  const [isSetupOpen, setIsSetupOpen] = useState(true);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [micEnabled, setMicEnabled] = useState(false);
  const [messages, setMessages] = useState<{ text: string; isUser: boolean; timestamp: Date }[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Refs
  const scrollRef = useRef<HTMLDivElement>(null);

  // Live Session Hook
  const { connect, disconnect, connectionState, error, volume } = useLiveSession(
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
    setIsSetupOpen(false);
    setIsCountingDown(false);

    const params = {
      interviewId: InterViewData.id,
      topic: InterViewData.name,
      difficulty: InterViewData.difficulty || "Medium",
      role: InterViewData.role || "Candidate",
      apiKey: InterViewData.apiKey || ""
    };

    try {
      await connect(params);
    } catch (err) {
      console.error("Session start error:", err);
      toast.error("Failed to connect to the interview server");
    }
  };

  const handleHangUp = async () => {
    await disconnect();
    await queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] });

    const isMock = InterViewData.id === "mock-session";
    toast.success("Interview session completed");

    if (isMock) {
      navigate("/dashboard");
    } else {
      navigate(`/learn-practice/mock-interview/report/${InterViewData.id}`);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // UI Components
  const SetupDialog = () => (
    <Dialog open={isSetupOpen} onOpenChange={() => { }}>
      <DialogContent className="sm:max-w-[500px] bg-white/90 backdrop-blur-xl border-indigo-100 shadow-2xl rounded-3xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

        <DialogHeader className="pt-6">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100 animate-pulse">
              <Shield className="w-8 h-8 text-indigo-600" />
            </div>
          </div>
          <DialogTitle className="text-2xl font-bold text-center text-gray-900">Interview Readiness</DialogTitle>
          <DialogDescription className="text-center text-gray-500 px-4">
            We're preparing your AI-powered interview session for <span className="font-semibold text-indigo-600">{InterViewData.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-6 px-2">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${micEnabled ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                {micEnabled ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Microphone Status</p>
                <p className="text-xs text-gray-500">{micEnabled ? 'Ready for use' : 'Permission required'}</p>
              </div>
            </div>
            {!micEnabled && (
              <Button size="sm" onClick={requestMicPermission} variant="outline" className="rounded-full border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                Enable
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Difficulty</p>
              <p className="text-sm font-bold text-gray-900">{InterViewData.difficulty || 'Medium'}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Duration</p>
              <p className="text-sm font-bold text-gray-900">{InterViewData.duration || 30} Mins</p>
            </div>
          </div>
        </div>

        <DialogFooter className="pb-6">
          <Button
            className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50"
            disabled={!micEnabled || isCountingDown}
            onClick={startCountdown}
          >
            {isCountingDown ? `Starting in ${countdown}...` : "Begin Interview"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] dark:bg-gray-950 overflow-hidden font-sans">
      <SetupDialog />

      {/* Premium Header */}
      <header className="h-20 bg-white/70 backdrop-blur-md border-b border-gray-100 dark:bg-gray-900/70 dark:border-gray-800 flex items-center justify-between px-6 md:px-12 z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-indigo-200 shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate max-w-[200px] md:max-w-md">
              {InterViewData.name}
            </h1>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full animate-pulse ${connectionState === "CONNECTED" ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{connectionState}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Time Elapsed</span>
            <span className="text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">{formatTime(elapsedTime)}</span>
          </div>
          <Button
            variant="destructive"
            onClick={handleHangUp}
            className="rounded-full px-6 bg-rose-500 hover:bg-rose-600 text-white font-bold shadow-lg shadow-rose-100 flex items-center gap-2 group"
          >
            <PhoneOff className="w-4 h-4 group-hover:animate-bounce" />
            <span className="hidden sm:inline">End Session</span>
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 p-6 md:p-8 max-w-[1600px] mx-auto w-full overflow-hidden">

        {/* Left: Avatar & Visuals */}
        <div className="w-full md:w-1/2 flex flex-col gap-6 h-full">
          <Card className="flex-1 rounded-[2.5rem] overflow-hidden border-none shadow-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-800 relative group">
            {/* Visual Effects */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-black/40"></div>

            {/* Avatar Section */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
              <div className="relative">
                {/* Glow Ring */}
                <div className="absolute -inset-4 bg-white/20 rounded-full blur-2xl animate-pulse"></div>
                <div className="w-48 h-48 md:w-64 md:h-64 rounded-full bg-white/10 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-inner relative z-10">
                  <div className="w-40 h-40 md:w-56 md:h-56 rounded-full bg-gradient-to-tr from-white/20 to-white/40 flex items-center justify-center overflow-hidden border border-white/20">
                    <Bot className="w-24 h-24 md:w-32 md:h-32 text-white opacity-90 drop-shadow-lg" />
                  </div>

                  {/* Speaking Indicator */}
                  {volume > 0.05 && (
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-end gap-1 h-12">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className="w-1.5 bg-white/80 rounded-full animate-wave"
                          style={{
                            height: `${20 + Math.random() * 60}%`,
                            animationDelay: `${i * 0.1}s`
                          }}
                        ></div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-12 text-center text-white space-y-2 z-10">
                <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm px-4 py-1">AI Interviewer</Badge>
                <h3 className="text-3xl font-extrabold tracking-tight drop-shadow-md">Active Listening</h3>
                <p className="text-white/70 font-medium">Focus on clarity and conciseness</p>
              </div>
            </div>

            {/* Floating Info Cards */}
            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
              <div className="flex gap-3">
                <div className="bg-black/20 backdrop-blur-md border border-white/10 p-3 rounded-2xl flex flex-col items-center">
                  <Activity className="w-5 h-5 text-emerald-400 mb-1" />
                  <span className="text-[10px] text-white/60 font-bold uppercase tracking-tighter">Voice</span>
                </div>
                <div className="bg-black/20 backdrop-blur-md border border-white/10 p-3 rounded-2xl flex flex-col items-center">
                  <Volume2 className="w-5 h-5 text-blue-400 mb-1" />
                  <span className="text-[10px] text-white/60 font-bold uppercase tracking-tighter">Audio</span>
                </div>
              </div>
              <div className="bg-black/30 backdrop-blur-xl border border-white/20 px-4 py-2 rounded-2xl flex items-center gap-2">
                <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></div>
                <span className="text-xs font-bold text-white uppercase tracking-widest">Live Session</span>
              </div>
            </div>
          </Card>

          {/* User Controls Panel */}
          <div className="bg-white dark:bg-gray-900 rounded-[2rem] p-4 border border-gray-100 dark:border-gray-800 shadow-xl flex items-center justify-around">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isMuted ? 'bg-rose-50 text-rose-500' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
            >
              {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
            <button className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-400 cursor-not-allowed flex items-center justify-center">
              <VideoOff className="w-6 h-6" />
            </button>
            <button className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-all">
              <Settings className="w-6 h-6" />
            </button>
            <button className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-all">
              <Info className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Right: Transcription & Context */}
        <div className="w-full md:w-1/2 flex flex-col h-full overflow-hidden">
          <Card className="flex-1 rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-gray-900 flex flex-col overflow-hidden relative">
            <div className="p-6 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-600" />
                <h2 className="font-bold text-gray-900 dark:text-white">Live Transcription</h2>
              </div>
              <Badge variant="outline" className="text-indigo-600 border-indigo-100 dark:text-indigo-400 dark:border-indigo-900">Real-time</Badge>
            </div>

            <ScrollArea className="flex-1 p-6" ref={scrollRef}>
              <div className="space-y-6">
                {messages.length === 0 ? (
                  <div className="h-64 flex flex-col items-center justify-center text-gray-400 space-y-3 opacity-50">
                    <Sparkles className="w-12 h-12" />
                    <p className="text-sm font-medium">Waiting for session to start...</p>
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <div
                      key={i}
                      className={`flex flex-col ${m.isUser ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                    >
                      <div className={`flex items-center gap-2 mb-1.5 ${m.isUser ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${m.isUser ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'}`}>
                          {m.isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                          {m.isUser ? 'You' : 'Interviewer'} • {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div
                        className={`max-w-[85%] p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-sm ${m.isUser
                            ? 'bg-indigo-600 text-white rounded-tr-none'
                            : 'bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-700'
                          }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            {/* Bottom Suggestions/Tips */}
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/10 border-t border-indigo-50 dark:border-indigo-900/30 shrink-0">
              <div className="flex items-center gap-3 px-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <p className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold italic">
                  Tip: Speak naturally and take pauses to gather your thoughts.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>

      {/* Error Overlay */}
      {error && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-10">
          <Card className="bg-rose-50 border-rose-200 text-rose-700 p-4 rounded-2xl shadow-xl flex items-center gap-4">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-bold text-sm">Connection Error</p>
              <p className="text-xs opacity-80">{error}</p>
            </div>
            <Button size="sm" onClick={() => window.location.reload()} className="bg-rose-500 text-white hover:bg-rose-600 rounded-lg h-8">
              Retry
            </Button>
          </Card>
        </div>
      )}

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes wave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.5); }
        }
        .animate-wave {
          animation: wave 1s ease-in-out infinite;
        }
      ` }} />
    </div>
  );
}
