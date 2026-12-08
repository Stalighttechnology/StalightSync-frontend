/**
 * PreCheckModal
 * Shows the Secure Interview Pre-Check as a popup dialog.
 * The user grants permissions here, then clicks "Start Interview"
 * which navigates to the actual interview page.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video, Mic, ShieldCheck, AlertCircle, ArrowRight, CheckCircle2
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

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
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg w-[95vw] max-h-[90vh] p-0 gap-0 flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Header */}
        <DialogHeader className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 text-left space-y-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                {proctoringEnabled ? "Secure Pre-Check" : "Ready to Start?"}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {interviewName}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Body */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {proctoringEnabled
              ? "Complete the system pre-check to begin your secure proctored interview session."
              : "Read the guidelines below to begin your interview session."}
          </p>

          {/* System Requirements */}
          {proctoringEnabled && (
            <div className="space-y-2.5">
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
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Interview Rules &amp; Guidelines
            </h3>
            <ul className="space-y-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                <span className="leading-relaxed"><strong className="text-slate-900 dark:text-slate-100">Quiet environment.</strong> No background noise, speaking to others, or external voices.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                <span className="leading-relaxed"><strong className="text-slate-900 dark:text-slate-100">No tab switching.</strong> Stay focused on the interview screen. Navigating away is strictly prohibited.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                <span className="leading-relaxed"><strong className="text-slate-900 dark:text-slate-100">No external devices.</strong> Using mobile phones, tablets, or other screens is not allowed.</span>
              </li>
              {proctoringEnabled && (
                <li className="flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                  <span className="leading-relaxed"><strong className="text-slate-900 dark:text-slate-100">Continuous visibility.</strong> Keep your camera and microphone enabled, with your face visible in the frame.</span>
                </li>
              )}
            </ul>
          </div>

          {/* Instructions */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Instructions
            </h3>
            <ul className="space-y-2.5">
              {steps.map(({ num, text }) => (
                <li key={num} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[11px] font-bold mt-0.5">
                    {num}
                  </span>
                  <span className="leading-relaxed">{text}</span>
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

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col gap-3">
          {proctoringEnabled && !hasReadGuidelines && (
            <div className="text-[11px] sm:text-xs text-primary font-semibold text-center bg-primary/5 py-2 rounded-lg border border-primary/15">
              Please scroll down to read all guidelines and enable permissions.
            </div>
          )}
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="w-full sm:w-auto rounded-xl text-xs font-bold px-4 h-10"
            >
              Cancel
            </Button>
            {proctoringEnabled && (
              <Button
                type="button"
                variant="outline"
                onClick={handleAllowPermissions}
                disabled={isChecking || bothGranted || !hasReadGuidelines}
                className="w-full sm:flex-1 rounded-xl text-xs font-bold h-10"
              >
                {isChecking ? 'Checking...' : bothGranted ? 'Permissions Granted' : 'Allow Permissions'}
              </Button>
            )}
            <Button
              type="button"
              onClick={handleStartInterview}
              disabled={!bothGranted || isChecking}
              className="w-full sm:flex-1 rounded-xl text-xs font-bold h-10 gap-2 shadow-sm"
            >
              Start Interview
              {bothGranted && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
            {proctoringEnabled ? "Your session is monitored for interview integrity only." : "Your responses will be recorded for evaluation."}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PreCheckModal;
