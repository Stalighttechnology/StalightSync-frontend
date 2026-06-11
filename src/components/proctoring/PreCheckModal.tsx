/**
 * PreCheckModal
 * Shows the Secure Interview Pre-Check as a popup dialog.
 * The user grants permissions here, then clicks "Start Interview"
 * which navigates to the actual interview page.
 */

import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video, Mic, ShieldCheck, AlertCircle, X, ArrowRight,
} from 'lucide-react';

interface PreCheckModalProps {
  interviewId: string;
  interviewName: string;
  isOpen: boolean;
  onClose: () => void;
}

type PermState = 'not_requested' | 'checking' | 'granted' | 'denied';

export const PreCheckModal: React.FC<PreCheckModalProps> = ({
  interviewId,
  interviewName,
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const [camPerm, setCamPerm] = useState<PermState>('not_requested');
  const [micPerm, setMicPerm] = useState<PermState>('not_requested');
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const bothGranted = camPerm === 'granted' && micPerm === 'granted';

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

    const border = isGranted
      ? 'border-emerald-200 dark:border-emerald-800/60'
      : isDenied
      ? 'border-red-200 dark:border-red-800/60'
      : 'border-slate-200 dark:border-slate-700/60';

    const bg = isGranted
      ? 'bg-emerald-50/70 dark:bg-emerald-950/20'
      : isDenied
      ? 'bg-red-50/70 dark:bg-red-950/20'
      : 'bg-slate-50/80 dark:bg-slate-800/30';

    const iconColor = isGranted
      ? 'text-emerald-600 dark:text-emerald-400'
      : isDenied
      ? 'text-red-500 dark:text-red-400'
      : 'text-slate-400 dark:text-slate-500';

    const badgeText   = isGranted ? 'granted' : isDenied ? 'denied' : isChecking ? 'checking…' : 'not requested';
    const badgeColor  = isGranted
      ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800/50'
      : isDenied
      ? 'text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-900/40 border-red-200 dark:border-red-800/50'
      : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/40 border-slate-200 dark:border-slate-700';

    return (
      <div className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all duration-300 ${border} ${bg} text-center`}>
        <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border ${border} bg-white dark:bg-slate-900/60 mb-1.5`}>
          {isChecking ? (
            <span className="h-3 w-3 rounded-full border-2 border-t-transparent border-[#9333ea] animate-spin" />
          ) : (
            <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
          )}
        </div>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">{label}</p>
        <span className={`mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-wider ${badgeColor}`}>
          {isGranted && <span className="h-1 w-1 rounded-full bg-emerald-500 inline-block" />}
          {isDenied  && <span className="h-1 w-1 rounded-full bg-red-500   inline-block" />}
          {badgeText}
        </span>
      </div>
    );
  };

  const steps = [
    { num: 1, text: <span>Click <strong className="font-black">Allow Permissions</strong> to enable camera and microphone</span> },
    { num: 2, text: <span>Once both are granted, click <strong className="font-black">Start Interview</strong> to begin</span> },
    { num: 3, text: 'Stay focused on this window throughout the interview' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="fixed inset-0 z-[201] flex items-center justify-center p-4">
        <div
          className="w-full max-w-[390px] max-h-[85vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 shadow-2xl shadow-black/30 border border-slate-200/80 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-250"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Gradient top bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#9333ea] via-purple-500 to-pink-500" />

          {/* Header */}
          <div className="flex items-start justify-between px-5 pt-4 pb-2 border-b border-slate-100 dark:border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#9333ea] to-purple-700 shadow-md shadow-purple-500/20">
                <ShieldCheck className="h-4.5 w-4.5 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                  Secure Interview Pre-Check
                </h2>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium truncate max-w-[200px] mt-0.5">
                  {interviewName}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="ml-2 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-3.5 space-y-3.5 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
            {/* Subtitle */}
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete the pre-check to begin your secure interview session.
            </p>

            {/* Permissions */}
            <div className="space-y-1.5">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Permissions
              </p>
              <div className="grid grid-cols-2 gap-2">
                <PermissionCard icon={Video} label="Camera"     state={camPerm} />
                <PermissionCard icon={Mic}   label="Microphone" state={micPerm} />
              </div>
            </div>

            {/* Instructions */}
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/40 bg-purple-50/60 dark:bg-purple-950/20 p-3 space-y-2">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#9333ea] dark:text-purple-400">
                Instructions
              </p>
              <ol className="space-y-1.5">
                {steps.map(({ num, text }) => (
                  <li key={num} className="flex items-start gap-2">
                    <span className="flex h-4.5 w-4.5 flex-shrink-0 items-center justify-center rounded-full bg-[#9333ea]/10 dark:bg-purple-900/40 border border-[#9333ea]/20 dark:border-purple-800/40 text-[9px] font-black text-[#9333ea] dark:text-purple-400 mt-0.5">
                      {num}
                    </span>
                    <span className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">{text}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-950/20 p-3">
                <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-red-700 dark:text-red-300 leading-snug">{error}</p>
              </div>
            )}

            {/* Denied helper */}
            {(camPerm === 'denied' || micPerm === 'denied') && !isChecking && !error && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-950/20 p-3">
                <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
                  ⚠ Permission denied. Open your browser's site settings, allow camera &amp; microphone, then click <strong>Allow Permissions</strong> again.
                </p>
              </div>
            )}
          </div>

          {/* Footer buttons */}
          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800/60 flex flex-col gap-2 sm:flex-row bg-slate-50/50 dark:bg-slate-900/50">
            {/* Allow Permissions */}
            <button
              id="precheck-allow-btn"
              onClick={handleAllowPermissions}
              disabled={isChecking}
              className="flex-1 flex items-center justify-center gap-1.5 h-9.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
            >
              {isChecking ? (
                <>
                  <span className="h-3.5 w-3.5 rounded-full border-2 border-t-transparent border-[#9333ea] animate-spin" />
                  Checking…
                </>
              ) : (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-[#9333ea]" />
                  Allow Permissions
                </>
              )}
            </button>

            {/* Start Interview */}
            <button
              id="precheck-start-btn"
              onClick={handleStartInterview}
              disabled={!bothGranted || isChecking}
              title={!bothGranted ? 'Grant camera & microphone permissions first' : undefined}
              className="flex-1 flex items-center justify-center gap-1.5 h-9.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#9333ea] to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-md shadow-purple-500/20 disabled:shadow-none"
            >
              {bothGranted ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-pulse" />
                  Start Interview
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              ) : (
                'Start Interview'
              )}
            </button>
          </div>

          {/* Footer note */}
          <p className="text-center text-[9px] text-slate-400 dark:text-slate-600 pb-2.5 bg-slate-50/50 dark:bg-slate-900/50">
            Your session is monitored for interview integrity only.
          </p>
        </div>
      </div>
    </>
  );
};

export default PreCheckModal;
