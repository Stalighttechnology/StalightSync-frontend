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
import WarningModal from './WarningModal';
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
  autoStart?: boolean;
  isMock?: boolean;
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
  autoStart = false,
  isMock = false,
}) => {
  const [permissionBlocked, setPermissionBlocked] = useState(false);
  const [blockedPermissions, setBlockedPermissions] = useState<string[]>([]);
  const [precheckError, setPrecheckError] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [violationToast, setViolationToast] = useState<{ title: string; description?: string; key: string } | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const toastTimeoutRef = useRef<number | null>(null);
  
  // Dummy context for mock interviews
  const dummyContext: ProctoringContextProps = useMemo(() => ({
    violations: {
      totalViolations: 0, violations: [], tabSwitches: 0, windowBlurs: 0, fullscreenExits: 0,
      permissionDenials: 0, copyAttempts: 0, pasteAttempts: 0, rightClicks: 0,
      developerToolsAttempts: 0, pageRefreshAttempts: 0, routeLeaveAttempts: 0,
      noiseAlerts: 0, multipleFaceAlerts: 0, noFaceAlerts: 0
    },
    isMonitoring: false,
    completeSession: () => {},
    registerAutoSubmitHandler: () => {}
  }), []);

  const getViolationToastContent = useCallback((typeVal: ViolationType) => {
    if (type === 'aptitude') {
      switch (typeVal) {
        case ViolationType.COPY_ATTEMPT:
          return { title: 'Copy action detected.' };
        case ViolationType.PASTE_ATTEMPT:
          return { title: 'Paste action detected.' };
        case ViolationType.FULLSCREEN_EXIT:
          return { title: 'Fullscreen exited.' };
        case ViolationType.DEVELOPER_TOOLS:
          return { title: 'Unauthorized keyboard shortcut detected.' };
        case ViolationType.TAB_SWITCH:
          return { title: 'Tab switch detected.' };
        case ViolationType.WINDOW_BLUR:
          return { title: 'Window focus lost.' };
        case ViolationType.PERMISSION_DENIED:
          return { title: 'Permission denied.' };
        case ViolationType.PAGE_REFRESH:
          return { title: 'Page refresh detected.' };
        case ViolationType.ROUTE_LEAVE:
          return { title: 'Navigation attempt detected.' };
        case ViolationType.HIGH_BACKGROUND_NOISE:
          return { title: 'High background noise detected.' };
        case ViolationType.MULTIPLE_FACES:
          return { title: 'Multiple faces detected.' };
        case ViolationType.NO_FACE:
          return { title: 'Face not detected.' };
        case ViolationType.RIGHT_CLICK:
          return { title: 'Right-click detected.' };
        default:
          return { title: 'Policy violation detected.' };
      }
    }

    switch (typeVal) {
      case ViolationType.COPY_ATTEMPT:
        return { title: '⚠ Copy attempt detected', description: 'Please type your solution directly in the editor.' };
      case ViolationType.PASTE_ATTEMPT:
        return { title: '⚠ Paste attempt detected', description: 'Pasting is not allowed during the secure interview.' };
      case ViolationType.FULLSCREEN_EXIT:
        return { title: '⚠ Fullscreen exited', description: 'Return to fullscreen to continue the secure session.' };
      case ViolationType.DEVELOPER_TOOLS:
        return { title: '⚠ Developer tools detected', description: 'Opening developer tools is restricted during the interview.' };
      case ViolationType.TAB_SWITCH:
        return { title: '⚠ Tab switch detected', description: 'Please remain on this window.' };
      case ViolationType.WINDOW_BLUR:
        return { title: '⚠ Window blur detected', description: 'Do not switch away from the interview window.' };
      case ViolationType.PERMISSION_DENIED:
        return { title: '⚠ Permission denied', description: 'Camera or microphone permission was denied. Please allow access to continue.' };
      case ViolationType.PAGE_REFRESH:
        return { title: '⚠ Page refresh detected', description: 'Refreshing the page is restricted during the secure interview.' };
      case ViolationType.ROUTE_LEAVE:
        return { title: '⚠ Navigation attempt detected', description: 'Leaving the interview page is restricted during the secure session.' };
      case ViolationType.HIGH_BACKGROUND_NOISE:
        return { title: '⚠ High background noise detected', description: 'Please minimize ambient sound.' };
      case ViolationType.MULTIPLE_FACES:
        return { title: '⚠ Multiple people detected', description: 'Only you should be visible in the interview camera.' };
      case ViolationType.NO_FACE:
        return { title: '⚠ Face not detected', description: 'Please keep your face visible to the camera.' };
      case ViolationType.RIGHT_CLICK:
        return { title: '⚠ Right-click detected', description: 'Right-clicking is restricted during the secure interview.' };
      default:
        return { title: '⚠ Policy violation detected' };
    }
  }, [type]);

  const clearViolationToast = useCallback(() => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = null;
    }
    setViolationToast(null);
  }, []);

  const handleProctorViolation = useCallback(
    (violation: { type: ViolationType }) => {
      const content = getViolationToastContent(violation.type);
      setViolationToast({ ...content, key: `${violation.type}-${Date.now()}` });
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
      }
      toastTimeoutRef.current = window.setTimeout(() => {
        setViolationToast(null);
        toastTimeoutRef.current = null;
      }, 1700);

      // Trigger the warning modal for face or focus violations
      if (
        type !== 'aptitude' &&
        (violation.type === ViolationType.MULTIPLE_FACES ||
          violation.type === ViolationType.NO_FACE ||
          violation.type === ViolationType.TAB_SWITCH ||
          violation.type === ViolationType.WINDOW_BLUR)
      ) {
        setShowWarningModal(true);
      }

      onViolation?.(1);
    },
    [getViolationToastContent, onViolation, type]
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
  const autoSubmitHandlerRef = useRef<((autoSubmit?: boolean, reason?: string) => Promise<void>) | null>(null);
  const globalAutoSubmitTriggeredRef = useRef(false);
  const faceDetectionRef = useRef<FaceDetection | null>(null);
  const faceCheckTimerRef = useRef<number | null>(null);
  const faceProcessingRef = useRef(false);
  const noFaceStartRef = useRef<number | null>(null);
  const multipleFaceStartRef = useRef<number | null>(null);
  const noFaceTriggeredRef = useRef<number | null>(null);
  const multipleFaceTriggeredRef = useRef<number | null>(null);
  const monitorDragStartRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const monitorRef = useRef<HTMLDivElement | null>(null);
  const [monitorOffset, setMonitorOffset] = useState({ x: 0, y: 0 });
  const [faceStatus, setFaceStatus] = useState<'pending' | 'valid' | 'multiple' | 'none'>('pending');
  const [faceBox, setFaceBox] = useState({ left: 0, top: 0, width: 100, height: 100 });

  const handleGlobalViolationThresholdReached = useCallback(
    async (totalViolations: number) => {
      if (globalAutoSubmitTriggeredRef.current) return;
      globalAutoSubmitTriggeredRef.current = true;

      showProctoringToast('warning', 'Violation limit exceeded. Interview auto-submitted.');

      if (autoSubmitHandlerRef.current) {
        try {
          await autoSubmitHandlerRef.current(true, 'max_violations');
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
      enableTabMonitoring: !isMock && enableTabMonitoring,
      tabSwitchWarningAt: 1,
      enableFullscreen: !isMock && enableFullscreen,
      autoRequestFullscreen: !isMock && autoRequestFullscreen,
      enablePermissionCheck: !isMock && enablePermissionCheck,
      requireCamera: !isMock && type !== 'voice',
      requireMicrophone: !isMock && type !== 'voice',
      enableInputBlocking: !isMock,
      blockCopyPaste: !isMock && blockCopyPaste,
      blockRightClick: !isMock && blockRightClick,
      blockDeveloperTools: !isMock && blockDeveloperTools,
      enableRouteBlocking: !isMock,
      enableBeforeUnloadProtection: !isMock,
      enablePersistence: !isMock,
      allowNavigationAfterTermination: false,
      globalViolationThreshold: 10,
      onGlobalViolationThresholdReached: handleGlobalViolationThresholdReached,
      routeLeaveMessage: 'Leaving this page may terminate your interview.',
      showWarnings: !isMock,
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
      isMock,
    ]
  );

  const proctor = useProctoring(config);

  useEffect(() => {
    if (proctor.terminated) {
      proctor.clearPersistedState?.();
    }
  }, [proctor.terminated, proctor, interviewId, sessionId]);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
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

  const handleMonitorPointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    monitorRef.current?.setPointerCapture(event.pointerId);
    monitorDragStartRef.current = {
      x: monitorOffset.x,
      y: monitorOffset.y,
      startX: event.clientX,
      startY: event.clientY,
    };
  }, [monitorOffset.x, monitorOffset.y]);

  const handleMonitorPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!monitorDragStartRef.current) return;
    const deltaX = event.clientX - monitorDragStartRef.current.startX;
    const deltaY = event.clientY - monitorDragStartRef.current.startY;
    setMonitorOffset({
      x: monitorDragStartRef.current.x + deltaX,
      y: monitorDragStartRef.current.y + deltaY,
    });
  }, []);

  const handleMonitorPointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!monitorDragStartRef.current) return;
    monitorRef.current?.releasePointerCapture(event.pointerId);
    monitorDragStartRef.current = null;
  }, []);

  useEffect(() => {
    if (!proctor.isMonitoring || !proctor.mediaStream || typeof window === 'undefined' || typeof window.AudioContext === 'undefined') {
      cleanupAudioMeter();
      return;
    }

    if (videoElement && videoElement.srcObject !== proctor.mediaStream) {
      videoElement.srcObject = proctor.mediaStream;
    }

    if (audioContextRef.current || type === 'voice' || isMock) {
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

    const NOISE_THRESHOLD = 20; // percent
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
        if (type !== 'voice') {
          proctor.recordViolation(ViolationType.HIGH_BACKGROUND_NOISE);
        }
      }

      animationFrameRef.current = requestAnimationFrame(sampleNoise);
    };

    animationFrameRef.current = requestAnimationFrame(sampleNoise);

    return () => {
      cleanupAudioMeter();
    };
  }, [proctor.isMonitoring, proctor.mediaStream, proctor.recordViolation, cleanupAudioMeter, videoElement]);

  useEffect(() => {
    if (!proctor.isMonitoring || !proctor.mediaStream || typeof window === 'undefined' || type === 'voice' || isMock) {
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
      noFaceTriggeredRef.current = null;
      multipleFaceTriggeredRef.current = null;
      faceProcessingRef.current = false;
      return;
    }

    const videoEl = videoElement;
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
        }
        
        const lastViolation = multipleFaceTriggeredRef.current || multipleFaceStartRef.current;
        if (now - lastViolation >= 5000) {
          multipleFaceTriggeredRef.current = now;
          if (type !== 'voice') {
            proctor.recordViolation(ViolationType.MULTIPLE_FACES);
          }
        }
      } else {
        multipleFaceStartRef.current = null;
        multipleFaceTriggeredRef.current = null;
      }

      if (nextStatus === 'none') {
        if (!noFaceStartRef.current) {
          noFaceStartRef.current = now;
        }

        const lastViolation = noFaceTriggeredRef.current || noFaceStartRef.current;
        if (now - lastViolation >= 5000) {
          noFaceTriggeredRef.current = now;
          if (type !== 'voice') {
            proctor.recordViolation(ViolationType.NO_FACE);
          }
        }
      } else {
        noFaceStartRef.current = null;
        noFaceTriggeredRef.current = null;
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
  }, [proctor.isMonitoring, proctor.mediaStream, videoElement]);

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
        proctor.recordViolation(ViolationType.FULLSCREEN_EXIT);
        setShowFullscreenExitModal(true);
      }
      prevFullscreenRef.current = isFs;
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [proctor.isMonitoring, sessionEnded, proctor.terminated, proctor, type]);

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
        ref={monitorRef}
        onPointerDown={handleMonitorPointerDown}
        onPointerMove={handleMonitorPointerMove}
        onPointerUp={handleMonitorPointerUp}
        className="fixed z-40 w-72 space-y-3 cursor-grab touch-none"
        style={{
          right: 24 - monitorOffset.x,
          bottom: 24 - monitorOffset.y,
          touchAction: 'none',
        }}
      >
        {/* Camera Preview */}
        {type !== 'voice' && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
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
                ref={setVideoElement}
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
                  {/* Real-time pulsing alert overlays for face issues */}
                  {faceStatus === 'multiple' && (
                    <div className="absolute inset-0 bg-red-600/20 border-4 border-rose-500 rounded-xl flex items-center justify-center animate-pulse">
                      <span className="bg-rose-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-full shadow-lg">
                        ⚠️ Multiple Faces Detected!
                      </span>
                    </div>
                  )}
                  {faceStatus === 'none' && (
                    <div className="absolute inset-0 bg-rose-600/10 border-2 border-rose-500 rounded-xl flex items-center justify-center">
                      <span className="bg-rose-600/90 text-white font-bold text-[10px] px-2 py-0.5 rounded-full shadow-md">
                        ⚠️ Face Not Detected
                      </span>
                    </div>
                  )}
                </div>
              )}
              {!proctor.mediaStream && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90">
                  <p className="text-xs text-slate-400">Waiting for stream...</p>
                </div>
              )}
            </div>
          </div>
        )}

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
              <span>⚠ Violations: {totalViolations} / 10</span>
            </div>
            <span className="flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-amber-600 px-2 text-[11px] font-bold text-white dark:bg-amber-500">
              {totalViolations}
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-amber-800 dark:text-amber-300">
            Interview auto-submits at 10 violations
          </p>
        </div>
      </div>
    );
  };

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
    (type === 'voice' || proctor.permissions.camera === PermissionStatus.GRANTED) &&
    proctor.permissions.microphone === PermissionStatus.GRANTED;

  const renderPreCheckScreen = () => {
    const camGranted = proctor.permissions.camera === PermissionStatus.GRANTED;
    const micGranted = proctor.permissions.microphone === PermissionStatus.GRANTED;
    const camDenied  = proctor.permissions.camera === PermissionStatus.DENIED;
    const micDenied  = proctor.permissions.microphone === PermissionStatus.DENIED;

    const PermissionCard = ({
      icon: Icon,
      label,
      granted,
      denied,
      checking,
    }: {
      icon: React.ElementType;
      label: string;
      granted: boolean;
      denied: boolean;
      checking: boolean;
    }) => {
      const borderColor = granted
        ? 'border-emerald-200 dark:border-emerald-800/60'
        : denied
        ? 'border-red-200 dark:border-red-800/60'
        : 'border-slate-200 dark:border-slate-700';

      const bgColor = granted
        ? 'bg-emerald-50/60 dark:bg-emerald-950/20'
        : denied
        ? 'bg-red-50/60 dark:bg-red-950/20'
        : 'bg-slate-50 dark:bg-slate-800/40';

      const statusLabel = granted ? 'granted' : denied ? 'denied' : checking ? 'checking…' : 'not requested';
      const statusColor = granted
        ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800/50'
        : denied
        ? 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 border-red-200 dark:border-red-800/50'
        : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 border-slate-200 dark:border-slate-700';

      const iconColor = granted
        ? 'text-emerald-600 dark:text-emerald-400'
        : denied
        ? 'text-red-500 dark:text-red-400'
        : 'text-slate-400 dark:text-slate-500';

      return (
        <div className={`rounded-2xl border p-4 flex items-center gap-4 transition-all duration-300 ${borderColor} ${bgColor}`}>
          <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border ${borderColor} bg-white dark:bg-slate-900/60`}>
            {checking && !granted && !denied ? (
              <span className="h-4 w-4 rounded-full border-2 border-t-transparent border-[#9333ea] animate-spin" />
            ) : (
              <Icon className={`h-5 w-5 ${iconColor}`} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>
            <span className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold uppercase tracking-wide ${statusColor}`}>
              {granted && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />}
              {denied  && <span className="h-1.5 w-1.5 rounded-full bg-red-500   inline-block" />}
              {statusLabel}
            </span>
          </div>
        </div>
      );
    };

    const steps = [
      { num: 1, text: <>Click <strong className="font-black">Allow Permissions</strong> to enable camera and microphone</> },
      { num: 2, text: <>Once both are granted, click <strong className="font-black">Start Interview</strong> to begin</> },
      { num: 3, text: 'Stay focused on this window throughout the interview' },
    ];

    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-white to-purple-50/40 dark:from-[#0a0a12] dark:via-slate-950 dark:to-purple-950/10 p-4">
        <div className="w-full max-w-xl">

          {/* Header badge */}
          <div className="mb-6 flex justify-center">
            <div className="flex items-center gap-2.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md px-5 py-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#9333ea] to-purple-700">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight">Secure Interview Pre-Check</span>
            </div>
          </div>

          {/* Main card */}
          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-200/60 dark:shadow-black/40 overflow-hidden">

            {/* Purple gradient top bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#9333ea] via-purple-500 to-pink-500" />

            <div className="p-6 space-y-6">

              {/* Intro text */}
              <div className="text-center space-y-1">
                <h1 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Interview Pre-Check</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Complete the pre-check to begin your secure interview session.
                </p>
              </div>

              {/* Permission cards */}
              <div className="space-y-3">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Permissions</p>
                {type !== 'voice' && (
                  <PermissionCard
                    icon={Video}
                    label="Camera"
                    granted={camGranted}
                    denied={camDenied}
                    checking={proctor.isChecking}
                  />
                )}
                <PermissionCard
                  icon={Mic}
                  label="Microphone"
                  granted={micGranted}
                  denied={micDenied}
                  checking={proctor.isChecking}
                />
              </div>

              {/* Instructions */}
              <div className="rounded-2xl border border-purple-100 dark:border-purple-900/40 bg-purple-50/60 dark:bg-purple-950/20 p-4 space-y-3">
                <p className="text-xs font-black uppercase tracking-widest text-[#9333ea] dark:text-purple-400">Instructions</p>
                <ol className="space-y-2.5">
                  {steps.map(({ num, text }) => (
                    <li key={num} className="flex items-start gap-3">
                      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#9333ea]/10 dark:bg-purple-900/40 border border-[#9333ea]/20 dark:border-purple-800/40 text-[10px] font-black text-[#9333ea] dark:text-purple-400 mt-px">
                        {num}
                      </span>
                      <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{text}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Error message */}
              {(precheckError || startError) && (
                <div className="flex items-start gap-3 rounded-2xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-950/20 p-4">
                  <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 dark:text-red-300 leading-snug">{precheckError || startError}</p>
                </div>
              )}

              {/* Denied helper */}
              {((type !== 'voice' && camDenied) || micDenied) && !proctor.isChecking && (
                <div className="rounded-2xl border border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-950/20 p-4">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 leading-relaxed">
                    ⚠ {type !== 'voice' && camDenied && micDenied ? 'Camera and microphone permissions were' : type !== 'voice' && camDenied ? 'Camera permission was' : 'Microphone permission was'} denied.
                    Open your browser's site settings and <strong>allow</strong> access, then click <strong>Allow Permissions</strong> again.
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  id="allow-permissions-btn"
                  onClick={handleAllowPermissions}
                  disabled={proctor.isChecking}
                  className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                >
                  {proctor.isChecking ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-t-transparent border-[#9333ea] animate-spin" />
                      Checking…
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4 text-[#9333ea]" />
                      Allow Permissions
                    </>
                  )}
                </button>

                <button
                  id="start-interview-btn"
                  onClick={handleStartSecureInterview}
                  disabled={!hasRequiredPermissions || proctor.isChecking}
                  title={!hasRequiredPermissions ? 'Grant camera & microphone permissions first' : undefined}
                  className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#9333ea] to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-md shadow-purple-500/20 disabled:shadow-none"
                >
                  {hasRequiredPermissions ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-white/70 animate-pulse" />
                      Start Interview
                    </>
                  ) : (
                    'Start Interview'
                  )}
                </button>
              </div>

              {/* Browser not supported */}
              {!isBrowserSupported && (
                <p className="text-xs text-center text-slate-400 dark:text-slate-500">
                  ⚠ Your browser does not support required APIs. Please use Chrome or Edge.
                </p>
              )}

            </div>
          </div>

          {/* Footer note */}
          <p className="mt-4 text-center text-xs text-slate-400 dark:text-slate-600">
            Your session is encrypted and monitored only for interview integrity.
          </p>
        </div>
      </div>
    );
  };

  const completeSession = useCallback(() => {
    proctor.cleanup();
    proctor.clearPersistedState?.();
    setSessionEnded(true);
    clearViolationToast();
  }, [proctor, clearViolationToast]);

  useEffect(() => {
    completeSessionRef.current = completeSession;
  }, [completeSession]);

  useEffect(() => {
    if (autoStart && !proctor.isMonitoring && !sessionEnded && !proctor.terminated) {
      proctor.startMonitoring();
    }
  }, [autoStart, proctor, sessionEnded]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Gesture fallback and strict keyboard/tab-switching block for aptitude interviews
  useEffect(() => {
    if (type !== 'aptitude' || !proctor.isMonitoring || sessionEnded || proctor.terminated) return;

    // 1. Gesture fallback: Request fullscreen immediately on any click or keypress
    const handleGestureFullscreen = () => {
      const isCurrentlyFullscreen = Boolean(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      if (!isCurrentlyFullscreen) {
        try {
          const elem = document.documentElement;
          if (elem.requestFullscreen) {
            elem.requestFullscreen().catch(err => console.warn('Gesture requestFullscreen failed:', err));
          } else if ((elem as any).webkitRequestFullscreen) {
            (elem as any).webkitRequestFullscreen();
          } else if ((elem as any).mozRequestFullScreen) {
            (elem as any).mozRequestFullScreen();
          } else if ((elem as any).msRequestFullscreen) {
            (elem as any).msRequestFullscreen();
          }
        } catch (err) {
          console.warn('Gesture fullscreen error:', err);
        }
      }
    };

    // 2. Strict keyboard lock / tab switching preventer
    const handleStrictKeydown = (e: KeyboardEvent) => {
      let blocked = false;
      // Block F11 (fullscreen toggle)
      if (e.key === 'F11') {
        blocked = true;
      }

      // Block Escape (best effort, browser allows exit but we'll catch it and re-enter)
      else if (e.key === 'Escape') {
        blocked = true;
      }

      // Block Windows/Command/OS meta keys
      else if (e.key === 'Meta' || e.key === 'OS') {
        blocked = true;
      }

      // Block Alt keydown to prevent focusing window chrome or starting Alt-Tab/Alt-menu
      else if (e.key === 'Alt') {
        blocked = true;
      }

      // Block Tab key when combined with modifier keys (Alt, Ctrl, Meta)
      else if (e.key === 'Tab' && (e.ctrlKey || e.metaKey || e.altKey)) {
        blocked = true;
      }

      // Block tab-closing, tab-switching, or reload combinations:
      // Ctrl+T (new tab), Ctrl+N (new window), Ctrl+W (close tab), Ctrl+R (reload), Ctrl+Tab, Ctrl+Shift+Tab
      else if (e.ctrlKey || e.metaKey) {
        const key = e.key.toLowerCase();
        if (key === 't' || key === 'n' || key === 'w' || key === 'r' || key === 'tab') {
          blocked = true;
        }
      }

      // Block F5 (refresh)
      else if (e.key === 'F5') {
        blocked = true;
      }

      if (blocked) {
        e.preventDefault();
        proctor.recordViolation(ViolationType.DEVELOPER_TOOLS);
      }
    };

    // 3. Attempt refocusing window immediately on blur to prevent tab switches
    const handleWindowBlurRefocus = () => {
      try {
        window.focus();
      } catch (err) {
        // ignore
      }
    };

    document.addEventListener('click', handleGestureFullscreen);
    document.addEventListener('keydown', handleGestureFullscreen);
    window.addEventListener('keydown', handleStrictKeydown, { capture: true });
    window.addEventListener('blur', handleWindowBlurRefocus);

    // Also trigger initial immediate request in case a user gesture is active on mount
    handleGestureFullscreen();

    return () => {
      document.removeEventListener('click', handleGestureFullscreen);
      document.removeEventListener('keydown', handleGestureFullscreen);
      window.removeEventListener('keydown', handleStrictKeydown, { capture: true });
      window.removeEventListener('blur', handleWindowBlurRefocus);
    };
  }, [type, proctor.isMonitoring, sessionEnded, proctor.terminated]);

  const registerAutoSubmitHandler = useCallback((handler: ((autoSubmit?: boolean, reason?: string) => Promise<void>) | null) => {
    autoSubmitHandlerRef.current = handler;
  }, []);

  if (isMock) {
    return (
      <ProctoringContext.Provider value={dummyContext}>
        {children}
      </ProctoringContext.Provider>
    );
  }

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

        {violationToast && proctor.isMonitoring && !sessionEnded && (
          <div className="fixed bottom-5 left-5 z-[1000] max-w-xs rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-2xl shadow-black/10 text-amber-950 transition duration-200 ease-out">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-2.5 w-2.5 rounded-full bg-amber-500" />
              <div>
                <p className="text-sm font-semibold">{violationToast.title}</p>
                {violationToast.description && (
                  <p className="mt-1 text-xs text-amber-700">{violationToast.description}</p>
                )}
              </div>
            </div>
          </div>
        )}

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

        {/* Warning Alert Modal */}
        {showWarningModal && proctor.isMonitoring && !sessionEnded && !proctor.terminated && (
          <WarningModal
            isOpen={showWarningModal}
            violations={proctor.violations}
            onClose={() => setShowWarningModal(false)}
          />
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
                    proctor.recordViolation(ViolationType.FULLSCREEN_EXIT);

                    if (autoSubmitHandlerRef.current) {
                      try {
                        await autoSubmitHandlerRef.current(true, 'fullscreen_exit');
                      } catch (err) {
                        console.error('Auto-submit failed:', err);
                      }
                    }

                    completeSession();
                    showProctoringToast('warning', '⚠ Interview auto-submitted due to secure mode exit');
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