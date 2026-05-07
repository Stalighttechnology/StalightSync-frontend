"use client";

import React from "react";
import { PhoneOff, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InterviewLayoutProps {
  title: string;
  connectionState?: string;
  elapsedTime: number;
  onEndSession: () => void;
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export default function InterviewLayout({ 
  title, 
  connectionState, 
  elapsedTime, 
  onEndSession, 
  children,
  sidebar 
}: InterviewLayoutProps) {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] dark:bg-gray-950 overflow-hidden font-sans">
      {/* Premium Header */}
      <header className="h-20 bg-white/70 backdrop-blur-md border-b border-gray-100 dark:bg-gray-900/70 dark:border-gray-800 flex items-center justify-between px-6 md:px-12 z-10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-indigo-200 shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate max-w-[200px] md:max-w-md">
              {title}
            </h1>
            {connectionState && (
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full animate-pulse ${connectionState === "CONNECTED" ? "bg-emerald-500" : "bg-amber-500"}`}></span>
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{connectionState}</span>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Time Elapsed</span>
            <span className="text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">{formatTime(elapsedTime)}</span>
          </div>
          <Button 
            variant="destructive" 
            onClick={onEndSession}
            className="rounded-full px-6 bg-rose-500 hover:bg-rose-600 text-white font-bold shadow-lg shadow-rose-100 flex items-center gap-2 group"
          >
            <PhoneOff className="w-4 h-4 group-hover:animate-bounce" />
            <span className="hidden sm:inline">End Session</span>
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col md:flex-row gap-6 p-6 md:p-8 max-w-[1600px] mx-auto w-full overflow-hidden">
        <div className={`w-full ${sidebar ? 'md:w-1/2' : 'w-full'} flex flex-col gap-6 h-full overflow-hidden`}>
          {children}
        </div>
        {sidebar && (
          <div className="w-full md:w-1/2 flex flex-col h-full overflow-hidden">
            {sidebar}
          </div>
        )}
      </main>
    </div>
  );
}
