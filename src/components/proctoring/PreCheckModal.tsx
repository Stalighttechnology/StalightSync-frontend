/**
 * PreCheckModal
 * Shows the Secure Interview Pre-Check as a popup dialog.
 * The user grants permissions here, then clicks "Start Interview"
 * which navigates to the actual interview page.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video, Mic, ShieldCheck, AlertCircle, X, ArrowRight, CheckCircle2
} from 'lucide-react';

interface PreCheckModalProps {
  interviewId: string;
  interviewName: string;
  isOpen: boolean;
  onClose: () => void;
  proctoringEnabled?: boolean;
}

type PermState = 'not_requested' | 'checking' | 'granted' | 'denied';

export const PreCheckModal: React.FC<PreCheckModalProps> = ({
  interviewId,
  interviewName,
  isOpen,
  onClose,
  proctoringEnabled = true,
}) => {
  const navigate = useNavigate();
  const [camPerm, setCamPerm] = useState<PermState>('not_requested');
  const [micPerm, setMicPerm] = useState<PermState>('not_requested');
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [hasReadGuidelines, setHasReadGuidelines] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const bothGranted = proctoringEnabled ? (camPerm === 'granted' && micPerm === 'granted') : true;

  useEffect(() => {
    // If the content is small enough that there is no scrollbar, auto-enable
    if (scrollRef.current) {
      if (scrollRef.current.scrollHeight <= scrollRef.current.clientHeight + 5) {
        setHasReadGuidelines(true);
      }
    }
  }, [isOpen]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setHasReadGuidelines(true);
    }
  };

  const handleAllowPermissions = useCallback(async () => {
    setError(null);
    setIsChecking(true);
    setCamPerm('checking');
    setMicPerm('checking');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      // Stop tracks immediately — ProctoringWrapper will re-request inside the interview
      stream.getTracks().forEach((t) => t.stop());
      setCamPerm('granted');
      setMicPerm('granted');
    } catch (err: any) {
      const msg = String(err?.message || err || '');
      if (msg.includes('video') || msg.toLowerCase().includes('camera')) {
        setCamPerm('denied');
        setMicPerm('denied');
      } else if (msg.includes('audio') || msg.toLowerCase().includes('mic')) {
        setCamPerm('granted');
        setMicPerm('denied');
      } else {
        setCamPerm('denied');
        setMicPerm('denied');
      }
      setError(
        'Camera and microphone permissions are required. Please allow access in the browser prompt and try again.'
      );
    } finally {
      setIsChecking(false);
    }
  }, []);

  const handleStartInterview = useCallback(async () => {
    // Attempt to request fullscreen immediately on user gesture to prevent browser block
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if ((elem as any).webkitRequestFullscreen) {
        await (elem as any).webkitRequestFullscreen();
      } else if ((elem as any).mozRequestFullScreen) {
        await (elem as any).mozRequestFullScreen();
      } else if ((elem as any).msRequestFullscreen) {
        await (elem as any).msRequestFullscreen();
      }
    } catch (err) {
      console.warn('Failed to enter fullscreen from modal gesture:', err);
    }

    onClose();
    navigate(`/interview/${interviewId}`, { state: { prechecked: true } });
  }, [navigate, interviewId, onClose]);

  if (!isOpen) return null;

  // ── Permission Card ───────────────────────────────────────────────────────
  const PermissionCard = ({
    icon: Icon,
    label,
    state,
  }: {
    icon: React.ElementType;
    label: string;
    state: PermState;
  }) => {
    const isGranted  = state === 'granted';
    const isDenied   = state === 'denied';
    const isChecking = state === 'checking';

    const borderClass = isGranted
      ? 'border-emerald-200 dark:border-emerald-800'
      : isDenied
      ? 'border-red-200 dark:border-red-800'
      : 'border-slate-200 dark:border-slate-700';

    const bgClass = isGranted
      ? 'bg-emerald-50 dark:bg-emerald-900/10'
      : isDenied
      ? 'bg-red-50 dark:bg-red-900/10'
      : 'bg-slate-50 dark:bg-slate-800/30';

    const iconColor = isGranted
      ? 'text-emerald-600 dark:text-emerald-400'
      : isDenied
      ? 'text-red-600 dark:text-red-400'
      : 'text-slate-500 dark:text-slate-400';

    const statusText = isGranted ? 'Granted' : isDenied ? 'Denied' : isChecking ? 'Checking...' : 'Not requested';

    return (
      <div className={`flex items-center p-4 rounded-xl border transition-colors ${borderClass} ${bgClass}`}>
        <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white dark:bg-slate-900 border ${borderClass} shadow-sm mr-3`}>
          {isChecking ? (
            <span className="h-4 w-4 rounded-full border-2 border-t-transparent border-indigo-600 dark:border-indigo-400 animate-spin" />
          ) : (
            <Icon className={`h-5 w-5 ${iconColor}`} />
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{statusText}</p>
        </div>
        <div>
          {isGranted && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          {isDenied && <AlertCircle className="h-5 w-5 text-red-500" />}
        </div>
      </div>
    );
  };

  const steps = [
    proctoringEnabled ? { num: 1, text: <>Click <span className="font-semibold text-slate-900 dark:text-slate-100">Allow Permissions</span> to enable camera and microphone.</> } : null,
    { num: proctoringEnabled ? 2 : 1, text: <>Once ready, click <span className="font-semibold text-slate-900 dark:text-slate-100">Start Interview</span> to begin.</> },
    { num: proctoringEnabled ? 3 : 2, text: 'Stay focused on this window throughout the interview.' },
  ].filter(Boolean) as { num: number; text: React.ReactNode }[];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="fixed inset-0 z-[201] flex items-center justify-center p-2 sm:p-6">
        <div
          className="w-full max-w-md max-h-[92vh] sm:max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-4 py-4 sm:px-6 sm:pt-6 sm:pb-4 border-b border-slate-100 dark:border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-500/10">
                <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">
                  {proctoringEnabled ? "Secure Pre-Check" : "Ready to Start?"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-[240px]">
                  {interviewName}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-5 sm:space-y-6 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800"
          >
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {proctoringEnabled 
                ? "Complete the system pre-check to begin your secure proctored interview session." 
                : "Read the guidelines below to begin your interview session."}
            </p>

            {/* System Requirements */}
            {proctoringEnabled && (
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  System Requirements
                </h3>
                <div className="flex flex-col gap-2.5">
                  <PermissionCard icon={Video} label="Camera" state={camPerm} />
                  <PermissionCard icon={Mic} label="Microphone" state={micPerm} />
                </div>
              </div>
            )}

            {/* Strict Rules */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Interview Rules & Guidelines
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <AlertCircle className="h-4.5 w-4.5 mt-0.5 text-indigo-500 flex-shrink-0" />
                  <span className="leading-relaxed"><strong>Quiet environment.</strong> No background noise, speaking to others, or external voices.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <AlertCircle className="h-4.5 w-4.5 mt-0.5 text-indigo-500 flex-shrink-0" />
                  <span className="leading-relaxed"><strong>No tab switching.</strong> Stay focused on the interview screen. Navigating away is strictly prohibited.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <AlertCircle className="h-4.5 w-4.5 mt-0.5 text-indigo-500 flex-shrink-0" />
                  <span className="leading-relaxed"><strong>No external devices.</strong> Using mobile phones, tablets, or other screens is not allowed.</span>
                </li>
                {proctoringEnabled && (
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="h-4.5 w-4.5 mt-0.5 text-indigo-500 flex-shrink-0" />
                    <span className="leading-relaxed"><strong>Continuous visibility.</strong> Keep your camera and microphone enabled, with your face visible in the frame.</span>
                  </li>
                )}
              </ul>
            </div>

            {/* Instructions */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Instructions
              </h3>
              <ul className="space-y-2.5">
                {steps.map(({ num, text }) => (
                  <li key={num} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <span className="flex h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-medium">
                      {num}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Error / Warnings */}
            {proctoringEnabled && error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10 p-3 sm:p-4">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}

            {proctoringEnabled && (camPerm === 'denied' || micPerm === 'denied') && !isChecking && !error && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/10 p-3 sm:p-4">
                <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                  <span className="font-semibold">Permission denied.</span> Please open your browser settings, allow camera and microphone access, then try again.
                </p>
              </div>
            )}
          </div>

          {/* Footer buttons */}
          <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col gap-3">
            {proctoringEnabled && !hasReadGuidelines && (
              <div className="text-[11px] sm:text-xs text-indigo-600 dark:text-indigo-400 font-semibold text-center bg-indigo-50 dark:bg-indigo-900/20 py-2 rounded-lg border border-indigo-100 dark:border-indigo-800/30">
                Please scroll down to read all guidelines and enable permissions.
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2">
              {proctoringEnabled && (
                <button
                  onClick={handleAllowPermissions}
                  disabled={isChecking || bothGranted || !hasReadGuidelines}
                  className="w-full sm:flex-1 flex items-center justify-center h-10 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isChecking ? 'Checking...' : bothGranted ? 'Permissions Granted' : 'Allow Permissions'}
                </button>
              )}
              <button
                onClick={handleStartInterview}
                disabled={!bothGranted || isChecking}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 h-10 rounded-xl bg-indigo-600 text-xs sm:text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:bg-indigo-600 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                Start Interview
                {bothGranted && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="px-4 pb-3 sm:px-6 sm:pb-4 bg-slate-50/50 dark:bg-slate-900/50">
            <p className="text-center text-[10px] sm:text-xs text-slate-400 dark:text-slate-500">
              {proctoringEnabled ? "Your session is monitored for interview integrity only." : "Your responses will be recorded for evaluation."}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default PreCheckModal;
