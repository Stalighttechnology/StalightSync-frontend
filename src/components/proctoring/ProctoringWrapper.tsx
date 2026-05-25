/**
 * ProctoringWrapper Component
 * Refined with premium, minimal monitoring UI
 */

import React, { useState, useEffect, useCallback, useMemo, useRef, createContext, useContext } from 'react';
import {
  InterviewType,
  ProctoringConfig,
  ViolationType,
  PermissionStatus,
} from './types';
import { useProctoring } from './useProctoring';
import PermissionBlockUI from './PermissionBlockUI';
import { FaceDetection, Results } from '@mediapipe/face_detection';
import SessionBlockedUI from './SessionBlockedUI';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Lock, Video, Mic, ShieldCheck, AlertCircle, X } from 'lucide-react';
import { showProctoringToast } from '../../lib/proctoringToast';

interface ProctoringWrapperProps {
  children: React.ReactNode;
  type: InterviewType;
  interviewId?: string;
  sessionId?: string;
  enableTabMonitoring?: boolean;
  enableFullscreen?: boolean;
  autoRequestFullscreen?: boolean;
  enablePermissionCheck?: boolean;
  blockCopyPaste?: boolean;
  blockRightClick?: boolean;
  blockDeveloperTools?: boolean;
  onViolation?: (count: number) => void;
  onPermissionBlocked?: (missing: string[]) => void;
}

interface ProctoringContextProps {
  violations: ReturnType<typeof useProctoring>['violations'];
  isMonitoring: boolean;
  completeSession: () => void;
  registerAutoSubmitHandler: (handler: ((autoSubmit?: boolean) => Promise<void>) | null) => void;
}

const ProctoringContext = createContext<ProctoringContextProps | null>(null);

export const useProctoringContext = (): ProctoringContextProps => {
  const context = useContext(ProctoringContext);
  if (!context) {
    throw new Error('useProctoringContext must be used within a ProctoringWrapper');
  }
  return context;
};

export const ProctoringWrapper: React.FC<ProctoringWrapperProps> = ({
  children,
  type,
  interviewId,
  sessionId,
  enableTabMonitoring = true,
  enableFullscreen = true,
  autoRequestFullscreen = true,
  enablePermissionCheck = true,
  blockCopyPaste = true,
  blockRightClick = true,
  blockDeveloperTools = true,
  onViolation,
  onPermissionBlocked,
}) => {
  const [permissionBlocked, setPermissionBlocked] = useState(false);
  const [blockedPermissions, setBlockedPermissions] = useState<string[]>([]);
  const [precheckError, setPrecheckError] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);
  const lastWarningTimeRef = useRef(0);

  const handleProctorViolation = useCallback(
    (violation: { type: ViolationType }) => {
      const now = Date.now();
      if (now - lastWarningTimeRef.current > 2000) {
        lastWarningTimeRef.current = now;

        if (violation.type === ViolationType.COPY_ATTEMPT) {
          showProctoringToast('warning', 'Copy attempt blocked', 'Please type your solution directly in the editor.');
        } else if (violation.type === ViolationType.PASTE_ATTEMPT) {
          showProctoringToast('warning', 'Paste attempt blocked', 'Pasting is not allowed during the secure interview.');
        } else if (violation.type === ViolationType.FULLSCREEN_EXIT) {
          showProctoringToast('warning', 'Fullscreen exit detected', 'Return to fullscreen to continue the secure session.');
        } else if (violation.type === ViolationType.DEVELOPER_TOOLS) {
          showProctoringToast('warning', 'Developer tools access blocked', 'Opening developer tools is restricted during the interview.');
        } else if (violation.type === ViolationType.TAB_SWITCH) {
          showProctoringToast('warning', 'Tab switch detected', 'Please remain on this window.');
        } else if (violation.type === ViolationType.MULTIPLE_FACES) {
          showProctoringToast('warning', '⚠ Multiple people detected', 'Only you should be visible in the interview camera.');
        } else if (violation.type === ViolationType.NO_FACE) {
          showProctoringToast('warning', '⚠ Face not detected', 'Please keep your face visible to the camera.');
        }
      }

      onViolation?.(1);
    },
    [onViolation]
  );

  const handlePermissionDenied = useCallback(
    (missing: string[]) => {
      setPermissionBlocked(true);
      setBlockedPermissions(missing);
      onPermissionBlocked?.(missing);
      showProctoringToast('error', `Interview blocked: Missing ${missing.join(' and ')} permissions`);
    },
    [onPermissionBlocked]
  );

  const completeSessionRef = useRef<(() => void) | null>(null);
  const autoSubmitHandlerRef = useRef<((autoSubmit?: boolean) => Promise<void>) | null>(null);
  const globalAutoSubmitTriggeredRef = useRef(false);
  const faceDetectionRef = useRef<FaceDetection | null>(null);
  const faceCheckTimerRef = useRef<number | null>(null);
  const faceProcessingRef = useRef(false);
  const noFaceStartRef = useRef<number | null>(null);
  const multipleFaceStartRef = useRef<number | null>(null);
  const noFaceTriggeredRef = useRef(false);
  const multipleFaceTriggeredRef = useRef(false);
  const [faceStatus, setFaceStatus] = useState<'pending' | 'valid' | 'multiple' | 'none'>('pending');
  const [faceBox, setFaceBox] = useState({ left: 0, top: 0, width: 100, height: 100 });

  const handleGlobalViolationThresholdReached = useCallback(
    async (totalViolations: number) => {
      if (globalAutoSubmitTriggeredRef.current) return;
      globalAutoSubmitTriggeredRef.current = true;

      showProctoringToast('warning', 'Violation limit exceeded. Interview auto-submitted.');

      if (autoSubmitHandlerRef.current) {
        try {
          await autoSubmitHandlerRef.current(true);
        } catch (err) {
          console.error('Auto-submit failed on violation threshold:', err);
        }
      }

      completeSessionRef.current?.();
    },
    []
  );

  const handleSessionTerminated = useCallback(
    (reason: string) => {
      showProctoringToast('error', `Interview terminated: ${reason}`);
    },
    []
  );

  const config: ProctoringConfig = useMemo(
    () => ({
      interviewType: type,
      interviewId,
      sessionId,
      enableTabMonitoring,
      tabSwitchWarningAt: 1,
      enableFullscreen,
      autoRequestFullscreen,
      enablePermissionCheck,
      requireCamera: type !== 'voice',
      requireMicrophone: type !== 'voice',
      enableInputBlocking: true,
      blockCopyPaste,
      blockRightClick,
      blockDeveloperTools,
      enableRouteBlocking: true,
      enableBeforeUnloadProtection: true,
      enablePersistence: true,
      allowNavigationAfterTermination: false,
      globalViolationThreshold: 20,
      onGlobalViolationThresholdReached: handleGlobalViolationThresholdReached,
      routeLeaveMessage: 'Leaving this page may terminate your interview.',
      showWarnings: true,
      violationWarningThreshold: 2,
      onViolation: handleProctorViolation,
      onPermissionDenied: handlePermissionDenied,
      onSessionTerminated: handleSessionTerminated,
    }),
    [
      type,
      interviewId,
      sessionId,
      enableTabMonitoring,
      enableFullscreen,
      autoRequestFullscreen,
      enablePermissionCheck,
      blockCopyPaste,
      blockRightClick,
      blockDeveloperTools,
      handleProctorViolation,
      handlePermissionDenied,
      handleSessionTerminated,
      handleGlobalViolationThresholdReached,
    ]
  );

  const proctor = useProctoring(config);

  useEffect(() => {
    if (proctor.terminated) {
      proctor.clearPersistedState?.();
    }
  }, [proctor.terminated, proctor, interviewId, sessionId]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const noiseCooldownRef = useRef(0);
  const audioLevelRef = useRef<number>(0);
  const [showFullscreenExitModal, setShowFullscreenExitModal] = useState(false);
  const prevFullscreenRef = useRef<boolean>(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const monitorPanelRef = useRef<HTMLDivElement | null>(null);
  const monitorDragRef = useRef<{
    pointerId: number | null;
    offsetX: number;
    offsetY: number;
  }>({
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
  });
  const [monitorDocked, setMonitorDocked] = useState(true);
  const [monitorPosition, setMonitorPosition] = useState({ x: 24, y: 24 });
  const [monitorDragging, setMonitorDragging] = useState(false);

  const cleanupAudioMeter = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    dataArrayRef.current = null;
    setAudioLevel(0);
  }, []);

  useEffect(() => {
    if (!proctor.isMonitoring || !proctor.mediaStream || typeof window === 'undefined' || typeof window.AudioContext === 'undefined') {
      cleanupAudioMeter();
      return;
    }

    if (videoRef.current && videoRef.current.srcObject !== proctor.mediaStream) {
      videoRef.current.srcObject = proctor.mediaStream;
    }

    if (audioContextRef.current) {
      return;
    }

    const audioCtx = new window.AudioContext();
    audioContextRef.current = audioCtx;
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;
    analyserRef.current = analyser;

    const sourceNode = audioCtx.createMediaStreamSource(proctor.mediaStream);
    sourceNode.connect(analyser);
    sourceNodeRef.current = sourceNode;

    dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount) as Uint8Array<ArrayBuffer>;

    const NOISE_THRESHOLD = 30; // percent
    const NOISE_COOLDOWN_MS = 2000;

    const sampleNoise = () => {
      const analyserNode = analyserRef.current;
      const buffer = dataArrayRef.current as Uint8Array<ArrayBuffer>;
      if (!analyserNode || !buffer) return;

      analyserNode.getByteTimeDomainData(buffer);
      let sumSquares = 0;
      for (let i = 0; i < buffer.length; i += 1) {
        const normalized = (buffer[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }

      const rms = Math.sqrt(sumSquares / buffer.length);

      // Smoothed audio level 0..1
      const smoothed = Math.max(0, Math.min(1, (audioLevelRef.current || 0) * 0.82 + rms * 0.18));
      audioLevelRef.current = smoothed;
      setAudioLevel(smoothed);

      // Convert to 0..100 range for easier thresholds
      const levelPercent = Math.round(smoothed * 100);
      const now = Date.now();

      if (levelPercent > NOISE_THRESHOLD && now - noiseCooldownRef.current > NOISE_COOLDOWN_MS) {
        noiseCooldownRef.current = now;
        proctor.recordViolation(ViolationType.HIGH_BACKGROUND_NOISE);
        showProctoringToast('warning', '⚠ High background noise detected', 'Please minimize ambient sound');
      }

      animationFrameRef.current = requestAnimationFrame(sampleNoise);
    };

    animationFrameRef.current = requestAnimationFrame(sampleNoise);

    return () => {
      cleanupAudioMeter();
    };
  }, [proctor.isMonitoring, proctor.mediaStream, proctor.recordViolation, cleanupAudioMeter]);

  useEffect(() => {
    if (!proctor.isMonitoring || !proctor.mediaStream || typeof window === 'undefined') {
      if (faceCheckTimerRef.current) {
        window.clearInterval(faceCheckTimerRef.current);
        faceCheckTimerRef.current = null;
      }
      faceDetectionRef.current?.close?.();
      faceDetectionRef.current = null;
      setFaceStatus('pending');
      setFaceBox({ left: 0, top: 0, width: 100, height: 100 });
      noFaceStartRef.current = null;
      multipleFaceStartRef.current = null;
      noFaceTriggeredRef.current = false;
      multipleFaceTriggeredRef.current = false;
      faceProcessingRef.current = false;
      return;
    }

    const videoEl = videoRef.current;
    if (!videoEl) return undefined;

    const faceDetection = new FaceDetection({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
    });

    faceDetection.setOptions({
      model: 'short',
      minDetectionConfidence: 0.7,
    });

    faceDetection.onResults((results: Results) => {
      const detections = Array.isArray(results.detections) ? results.detections : [];
      const validDetections = detections.filter((d) => {
        const box = d.boundingBox;
        if (!box) return false;
        const widthPx = videoEl.videoWidth * box.width;
        return widthPx > 80;
      });

      const now = Date.now();
      let nextStatus: 'pending' | 'valid' | 'multiple' | 'none' = 'pending';
      let nextBox = { left: 0, top: 0, width: 100, height: 100 };

      if (validDetections.length === 1) {
        nextStatus = 'valid';
        const box = validDetections[0].boundingBox;
        if (box) {
          const xMin = box.xCenter - box.width / 2;
          const yMin = box.yCenter - box.height / 2;
          nextBox = {
            left: xMin * 100,
            top: yMin * 100,
            width: box.width * 100,
            height: box.height * 100,
          };
        }
      } else if (validDetections.length > 1) {
        nextStatus = 'multiple';
        const box = validDetections[0].boundingBox;
        if (box) {
          const xMin = box.xCenter - box.width / 2;
          const yMin = box.yCenter - box.height / 2;
          nextBox = {
            left: xMin * 100,
            top: yMin * 100,
            width: box.width * 100,
            height: box.height * 100,
          };
        }
      } else {
        nextStatus = 'none';
        nextBox = { left: 0, top: 0, width: 100, height: 100 };
      }

      setFaceStatus(nextStatus);
      setFaceBox(nextBox);

      if (nextStatus === 'multiple') {
        if (!multipleFaceStartRef.current) {
          multipleFaceStartRef.current = now;
        } else if (now - multipleFaceStartRef.current >= 5000 && !multipleFaceTriggeredRef.current) {
          multipleFaceTriggeredRef.current = true;
          proctor.recordViolation(ViolationType.MULTIPLE_FACES);
                showProctoringToast('warning', '⚠ Multiple people detected', 'Only you should be visible in the interview camera.');
        }
      } else {
        multipleFaceStartRef.current = null;
        multipleFaceTriggeredRef.current = false;
      }

      if (nextStatus === 'none') {
        if (!noFaceStartRef.current) {
          noFaceStartRef.current = now;
        } else if (now - noFaceStartRef.current >= 5000 && !noFaceTriggeredRef.current) {
          noFaceTriggeredRef.current = true;
          proctor.recordViolation(ViolationType.NO_FACE);
                showProctoringToast('warning', '⚠ Face not detected', 'Please keep your face visible to the camera.');
        }
      } else {
        noFaceStartRef.current = null;
        noFaceTriggeredRef.current = false;
      }
    });

    faceDetectionRef.current = faceDetection;

    const processFrame = async () => {
      if (faceProcessingRef.current) return;
      if (!videoEl || videoEl.readyState < 2) return;
      faceProcessingRef.current = true;
      try {
        await faceDetection.send({ image: videoEl });
      } catch (err) {
        console.warn('Face detection error:', err);
      } finally {
        faceProcessingRef.current = false;
      }
    };

    faceCheckTimerRef.current = window.setInterval(processFrame, 500);

    return () => {
      if (faceCheckTimerRef.current) {
        window.clearInterval(faceCheckTimerRef.current);
        faceCheckTimerRef.current = null;
      }
      faceDetectionRef.current?.close?.();
      faceDetectionRef.current = null;
      faceProcessingRef.current = false;
    };
  }, [proctor.isMonitoring, proctor.mediaStream]);

  // Fullscreen change handling: show a confirmation modal when the user
  // unexpectedly exits fullscreen during an active session. We avoid
  // auto-forcing fullscreen and allow the user to choose the next action.
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const getIsFullscreen = () => Boolean(document.fullscreenElement || (document as any).webkitFullscreenElement || (document as any).mozFullScreenElement || (document as any).msFullscreenElement);

    prevFullscreenRef.current = getIsFullscreen();

    const onFullscreenChange = () => {
      const isFs = getIsFullscreen();
      // only show modal if we transitioned from fullscreen -> not fullscreen
      // during an active monitoring session and session hasn't ended.
      if (prevFullscreenRef.current && !isFs && proctor.isMonitoring && !sessionEnded && !proctor.terminated) {
        setShowFullscreenExitModal(true);
      }
      prevFullscreenRef.current = isFs;
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [proctor.isMonitoring, sessionEnded, proctor.terminated]);

  const renderSecureHeader = () => {
    if (!proctor.isMonitoring) return null;

    return (
      <div className="fixed inset-x-0 top-0 z-50 px-4 pt-3">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-white/80 px-4 py-2.5 shadow-sm backdrop-blur-md dark:border-slate-700/60 dark:bg-slate-900/80">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/30">
                <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Secure Mode</span>
            </div>
            <div className="flex items-center gap-2">
              {proctor.permissions.camera === PermissionStatus.GRANTED && (
                <div className="flex items-center gap-1.5 rounded-md bg-slate-50 px-2.5 py-1 dark:bg-slate-800">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Camera</span>
                </div>
              )}
              {proctor.permissions.microphone === PermissionStatus.GRANTED && (
                <div className="flex items-center gap-1.5 rounded-md bg-slate-50 px-2.5 py-1 dark:bg-slate-800">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Mic</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCompactMonitor = () => {
    const micLevel = Math.round(audioLevel * 100);
    const totalViolations = proctor.violations.totalViolations;
    const faceBoxStyle: React.CSSProperties = {
      left: `${faceBox.left}%`,
      top: `${faceBox.top}%`,
      width: `${faceBox.width}%`,
      height: `${faceBox.height}%`,
    };
    const faceStatusLabel =
      faceStatus === 'valid'
        ? 'Face detected'
        : faceStatus === 'multiple'
        ? 'Multiple faces detected'
        : faceStatus === 'none'
        ? 'Face not detected'
        : 'Detecting face...';
    const faceStatusClass = faceStatus === 'valid' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white';

    return (
      <div
        ref={monitorPanelRef}
        className={`fixed z-40 w-72 space-y-3 ${monitorDragging ? 'select-none' : ''}`}
        style={monitorDocked ? { right: '1.5rem', bottom: '1.5rem' } : { left: `${monitorPosition.x}px`, top: `${monitorPosition.y}px` }}
      >
        {/* Camera Preview */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div
            className={`flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800 ${monitorDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            onPointerDown={(event) => {
              if (!monitorPanelRef.current) return;

              const panelRect = monitorPanelRef.current.getBoundingClientRect();
              const offsetX = event.clientX - panelRect.left;
              const offsetY = event.clientY - panelRect.top;

              monitorDragRef.current = {
                pointerId: event.pointerId,
                offsetX,
                offsetY,
              };

              setMonitorDocked(false);
              setMonitorPosition({ x: panelRect.left, y: panelRect.top });
              setMonitorDragging(true);
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
          >
            <div className="flex items-center gap-2">
              <Video className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Camera</span>
            </div>
            {proctor.permissions.camera === PermissionStatus.GRANTED && (
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
          </div>
          <div className="relative aspect-video overflow-hidden bg-slate-950">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover"
            />
            {proctor.mediaStream && (
              <div className="pointer-events-none absolute inset-0">
                <div
                  className={`absolute rounded-xl border-2 transition-all duration-200 ${
                    faceStatus === 'valid' ? 'border-emerald-400' : 'border-rose-500'
                  }`}
                  style={faceBoxStyle}
                />
                <div className={`absolute left-3 top-3 rounded-full px-2 py-1 text-[10px] font-semibold ${faceStatusClass}`}>
                  {faceStatusLabel}
                </div>
              </div>
            )}
            {!proctor.mediaStream && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90">
                <p className="text-xs text-slate-400">Waiting for stream...</p>
              </div>
            )}
          </div>
        </div>

        {/* Mic Activity */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Mic className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Audio</span>
            </div>
            {proctor.permissions.microphone === PermissionStatus.GRANTED && (
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
          </div>
          <div className="space-y-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-150" 
                style={{ width: `${micLevel}%` }} 
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Quiet</span>
              <span>{micLevel}%</span>
            </div>
          </div>
        </div>

        {/* Violation Badge */}
        <div className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50 p-3 shadow-lg dark:border-amber-900/30 dark:bg-amber-950/20">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>{totalViolations > 0 ? 'Violations detected' : 'No violations'}</span>
            </div>
            <span className="flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-amber-600 px-2 text-[11px] font-bold text-white dark:bg-amber-500">
              {totalViolations}
            </span>
          </div>
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (!proctor.isMonitoring) {
      setMonitorDocked(true);
      setMonitorDragging(false);
      return;
    }

    const clampPosition = (left: number, top: number) => {
      const panel = monitorPanelRef.current;
      const panelWidth = panel?.offsetWidth ?? 288;
      const panelHeight = panel?.offsetHeight ?? 0;
      const maxLeft = Math.max(12, window.innerWidth - panelWidth - 12);
      const maxTop = Math.max(12, window.innerHeight - panelHeight - 12);

      return {
        x: Math.min(Math.max(12, left), maxLeft),
        y: Math.min(Math.max(12, top), maxTop),
      };
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!monitorDragging) return;
      if (monitorDragRef.current.pointerId !== event.pointerId) return;

      setMonitorPosition((current) => {
        const nextLeft = event.clientX - monitorDragRef.current.offsetX;
        const nextTop = event.clientY - monitorDragRef.current.offsetY;

        return clampPosition(nextLeft, nextTop);
      });
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (monitorDragRef.current.pointerId !== event.pointerId) return;

      monitorDragRef.current.pointerId = null;
      setMonitorDragging(false);

      const panel = monitorPanelRef.current;
      if (!panel) return;

      setMonitorPosition((current) => {
        const clamped = clampPosition(current.x, current.y);
        return clamped;
      });
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    const handleResize = () => {
      if (monitorDocked) return;
      setMonitorPosition((current) => {
        const panel = monitorPanelRef.current;
        const panelWidth = panel?.offsetWidth ?? 288;
        const panelHeight = panel?.offsetHeight ?? 0;
        const maxLeft = Math.max(12, window.innerWidth - panelWidth - 12);
        const maxTop = Math.max(12, window.innerHeight - panelHeight - 12);
        return {
          x: Math.min(Math.max(12, current.x), maxLeft),
          y: Math.min(Math.max(12, current.y), maxTop),
        };
      });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', handleResize);
    };
  }, [monitorDragging, monitorDocked, proctor.isMonitoring]);

  const handleAllowPermissions = useCallback(async () => {
    setPrecheckError(null);
    setPermissionBlocked(false);
    setBlockedPermissions([]);

    const granted = await proctor.requestPermissions();
    if (!granted) {
      setPermissionBlocked(true);
      setStartError('Camera and microphone permissions are required to continue. Please allow access in the browser prompt.');
    } else {
      setStartError(null);
    }
  }, [proctor]);

  const handleStartSecureInterview = useCallback(async () => {
    setStartError(null);
    const started = await proctor.startMonitoring();
    if (!started) {
      setStartError('Unable to start secure interview. Please check permissions and try again.');
    }
  }, [proctor]);

  const isBrowserSupported =
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof navigator.permissions?.query === 'function';

  const isFullscreenSupported = Boolean(
    document.fullscreenEnabled ||
    (document as any).webkitFullscreenEnabled ||
    (document as any).mozFullScreenEnabled ||
    (document as any).msFullscreenEnabled
  );

  const hasRequiredPermissions =
    proctor.permissions.camera === PermissionStatus.GRANTED &&
    proctor.permissions.microphone === PermissionStatus.GRANTED;

  const renderPreCheckScreen = () => (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4 dark:from-slate-950 dark:to-slate-900">
      <Card className="w-full max-w-2xl border-slate-200 shadow-2xl dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <CardTitle className="text-xl">Interview Pre-Check</CardTitle>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          <div className="space-y-2">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              Complete the pre-check to begin your secure interview session.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Browser permissions will be requested after you click the button below.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center gap-2 mb-2">
                <Video className="h-4 w-4 text-slate-500" />
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Camera</p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{proctor.permissions.camera}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center gap-2 mb-2">
                <Mic className="h-4 w-4 text-slate-500" />
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Microphone</p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{proctor.permissions.microphone}</p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/30 dark:bg-blue-950/20">
            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Instructions</p>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-blue-800 dark:text-blue-200">
              <li>Click <strong>Allow Permissions</strong> to enable camera and microphone</li>
              <li>Once granted, click <strong>Start Interview</strong> to begin</li>
              <li>Stay focused on this window throughout the interview</li>
            </ol>
          </div>

          {(precheckError || startError) && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-200">
              {precheckError || startError}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={handleAllowPermissions}
              disabled={proctor.isChecking}
              className="flex-1"
              size="lg"
            >
              {proctor.isChecking ? 'Checking permissions...' : 'Allow Permissions'}
            </Button>
            <Button
              variant="default"
              onClick={handleStartSecureInterview}
              disabled={!hasRequiredPermissions || proctor.isChecking}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              size="lg"
            >
              Start Interview
            </Button>
          </div>

          {!isBrowserSupported && (
            <p className="text-xs text-center text-slate-500 dark:text-slate-400">
              Your browser does not support required APIs. Please use a modern browser.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const completeSession = useCallback(() => {
    proctor.cleanup();
    proctor.clearPersistedState?.();
    setSessionEnded(true);
  }, [proctor]);

  useEffect(() => {
    completeSessionRef.current = completeSession;
  }, [completeSession]);

  const registerAutoSubmitHandler = useCallback((handler: ((autoSubmit?: boolean) => Promise<void>) | null) => {
    autoSubmitHandlerRef.current = handler;
  }, []);

  return (
    <ProctoringContext.Provider
      value={{
        violations: proctor.violations,
        isMonitoring: proctor.isMonitoring,
        completeSession,
        registerAutoSubmitHandler,
      }}
    >
      {renderSecureHeader()}
      <div className="relative min-h-screen">
        <div className={proctor.isMonitoring ? 'pt-16' : ''}>
          <div
            data-proctoring-enabled
            data-proctoring-type={type}
            className={
              (proctor.terminated || (!proctor.isMonitoring && !sessionEnded) || permissionBlocked)
                ? 'pointer-events-none select-none opacity-0 absolute inset-0 invisible'
                : 'w-full h-full'
            }
          >
            {children}
          </div>
        </div>

        {proctor.isMonitoring && !sessionEnded && renderCompactMonitor()}

        {(proctor.terminated || permissionBlocked || (!proctor.isMonitoring && !sessionEnded)) && (
          <div className="fixed inset-0 z-[100] bg-white dark:bg-slate-950 overflow-y-auto">
            {proctor.terminated ? (
              <SessionBlockedUI reason="Your session has been terminated due to policy violations or navigation attempts." />
            ) : permissionBlocked ? (
              <PermissionBlockUI
                missingPermissions={blockedPermissions}
                onRetry={handleAllowPermissions}
                isLoading={proctor.isChecking}
              />
            ) : (
              renderPreCheckScreen()
            )}
          </div>
        )}

        <div
          data-testid="proctoring-status"
          className="sr-only"
          aria-label={`Proctoring enabled for ${type} interview`}
        >
          {proctor.isMonitoring ? 'Monitoring active' : 'Monitoring inactive'}
        </div>
        {/* Fullscreen exit confirmation modal */}
        {showFullscreenExitModal && proctor.isMonitoring && !sessionEnded && !proctor.terminated && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" />
            <div className="relative w-full max-w-lg rounded-xl bg-white/95 p-6 shadow-2xl dark:bg-slate-900/95">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Exit Secure Mode?</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Leaving fullscreen may violate interview policies and may terminate your interview session.</p>
                </div>
                <button
                  aria-label="Close"
                  className="ml-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  onClick={() => setShowFullscreenExitModal(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  variant="default"
                  onClick={async () => {
                    // Re-enter fullscreen on demand
                    try {
                      await (document.documentElement as any).requestFullscreen();
                    } catch (err) {
                      console.warn('Failed to re-enter fullscreen:', err);
                    }
                    setShowFullscreenExitModal(false);
                  }}
                >
                  Return to Interview
                </Button>
                <Button
                  onClick={async () => {
                    // User explicitly chose to exit secure mode.
                    // 1) record violation
                    proctor.recordViolation(ViolationType.FULLSCREEN_EXIT);

                    let autoSubmitSucceeded = false;
                    if (autoSubmitHandlerRef.current) {
                      try {
                        await autoSubmitHandlerRef.current(true);
                        autoSubmitSucceeded = true;
                        showProctoringToast('warning', '⚠ Interview auto-submitted due to secure mode exit');
                      } catch (err) {
                        console.error('Auto-submit failed:', err);
                      }
                    }

                    if (autoSubmitSucceeded) {
                      completeSession();
                    } else {
                      try {
                        proctor.terminate?.('User exited secure fullscreen');
                        proctor.clearPersistedState?.();
                      } catch (err) {
                        console.warn('Error terminating proctoring session:', err);
                        try { proctor.cleanup(); } catch (e) {}
                        proctor.clearPersistedState?.();
                      }

                      showProctoringToast(
                        'warning',
                        'Interview terminated',
                        'Your interview session was terminated because secure fullscreen mode was exited.'
                      );
                    }

                    setShowFullscreenExitModal(false);
                  }}
                >
                  Exit Secure Mode
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProctoringContext.Provider>
  );
};

export default ProctoringWrapper;