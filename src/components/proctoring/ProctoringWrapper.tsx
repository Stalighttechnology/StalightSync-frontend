/**
 * ProctoringWrapper Component
 * Wraps interview components with a lightweight monitoring layer.
 */

import React, { useState, useEffect, useCallback, useMemo, useRef, createContext, useContext } from 'react';
import { toast } from 'sonner';
import {
  InterviewType,
  ProctoringConfig,
  ViolationType,
  PermissionStatus,
} from './types';
import { useProctoring } from './useProctoring';
import WarningModal from './WarningModal';
import PermissionBlockUI from './PermissionBlockUI';
import ViolationSummaryPanel from './ViolationSummaryPanel';
import SessionBlockedUI from './SessionBlockedUI';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface ProctoringWrapperProps {
  children: React.ReactNode;
  type: InterviewType;
  interviewId?: string;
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
  const [showWarning, setShowWarning] = useState(false);
  const [lastWarningTime, setLastWarningTime] = useState(0);
  const [precheckError, setPrecheckError] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const lastWarningTimeRef = useRef(0);

  useEffect(() => {
    lastWarningTimeRef.current = lastWarningTime;
  }, [lastWarningTime]);

  const handleProctorViolation = useCallback(
    (violation: { type: ViolationType }) => {
      const shouldShowWarning =
        violation.type === ViolationType.COPY_ATTEMPT ||
        violation.type === ViolationType.PASTE_ATTEMPT ||
        violation.type === ViolationType.FULLSCREEN_EXIT ||
        violation.type === ViolationType.DEVELOPER_TOOLS;

      if (shouldShowWarning) {
        const now = Date.now();
        if (now - lastWarningTimeRef.current > 2000) {
          setShowWarning(true);
          setLastWarningTime(now);
          setTimeout(() => setShowWarning(false), 3000);
        }
      }

      if (violation.type === ViolationType.TAB_SWITCH) {
        toast.warning('⚠️ Tab switch detected. Please remain on this window.');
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
      toast.error(`Interview blocked: Missing ${missing.join(' and ')} permissions`);
    },
    [onPermissionBlocked]
  );

  const handleSessionTerminated = useCallback(
    (reason: string) => {
      toast.error(`Interview terminated: ${reason}`);
    },
    []
  );

  const config: ProctoringConfig = useMemo(
    () => ({
      interviewType: type,
      interviewId,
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
      autoTerminateLimits: {
        [ViolationType.TAB_SWITCH]: 3,
        [ViolationType.FULLSCREEN_EXIT]: 2,
      },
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
    ]
  );

  const proctor = useProctoring(config);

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

  useEffect(() => {
    if (proctor.violations.totalViolations === 0) {
      return;
    }

    const now = Date.now();
    if (now - lastWarningTime <= 5000) {
      return;
    }

    if (proctor.violations.totalViolations % (config.violationWarningThreshold || 2) === 0) {
      setShowWarning(true);
      setLastWarningTime(now);
    }
  }, [proctor.violations, lastWarningTime, config.violationWarningThreshold]);

  const renderPreCheckScreen = () => (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-2xl border-slate-200 dark:border-slate-800 shadow-lg">
        <CardHeader className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardTitle>Interview Pre-Check</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <p>Please complete the pre-check before starting your secure interview.</p>
            <p className="text-slate-500 dark:text-slate-400">Browser permissions are requested only after you click the button below.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Camera status</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{proctor.permissions.camera}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Microphone status</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{proctor.permissions.microphone}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Fullscreen readiness</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{isFullscreenSupported ? 'Supported' : 'Not supported by browser'}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Browser support</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{isBrowserSupported ? 'Supported' : 'Missing required APIs'}</p>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            <p className="font-semibold">Instructions</p>
            <ol className="list-decimal space-y-2 pl-5 leading-6">
              <li>Click <strong>Allow Camera & Microphone</strong> to trigger the browser permission prompt.</li>
              <li>Once permissions are granted, click <strong>Start Secure Interview</strong>.</li>
              <li>Stay on this window and avoid switching tabs during the interview.</li>
            </ol>
          </div>

          {precheckError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-950 dark:text-red-200">
              {precheckError}
            </div>
          )}

          {startError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-950 dark:text-red-200">
              {startError}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              onClick={handleAllowPermissions}
              disabled={proctor.isChecking}
              className="flex-1"
            >
              {proctor.isChecking ? 'Requesting permissions…' : 'Allow Camera & Microphone'}
            </Button>
            <Button
              variant="secondary"
              onClick={handleStartSecureInterview}
              disabled={!hasRequiredPermissions || proctor.isChecking}
              className="flex-1"
            >
              Start Secure Interview
            </Button>
          </div>

          {!isBrowserSupported && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your browser does not support the required camera/microphone APIs. Please use a modern browser.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // Instead of conditional returns, we render the overlays on top.
  // This ensures the InterviewComponent ({children}) is ALWAYS mounted.

  return (
    <ProctoringContext.Provider
      value={{
        violations: proctor.violations,
        isMonitoring: proctor.isMonitoring,
      }}
    >
      <div className="relative w-full h-full">
        <div
          data-proctoring-enabled
          data-proctoring-type={type}
          className={(proctor.terminated || !proctor.isMonitoring || permissionBlocked) ? 'pointer-events-none select-none opacity-0 absolute inset-0 invisible' : 'w-full h-full'}
        >
          {children}
        </div>

        {(proctor.terminated || permissionBlocked || !proctor.isMonitoring) && (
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

        <ViolationSummaryPanel violations={proctor.violations} />

        {showWarning && (
          <WarningModal
            isOpen={showWarning}
            violations={proctor.violations}
            onClose={() => setShowWarning(false)}
            onContinue={() => setShowWarning(false)}
            showDetails={false}
          />
        )}

        <div
          data-testid="proctoring-status"
          className="sr-only"
          aria-label={`Proctoring enabled for ${type} interview`}
        >
          {proctor.isMonitoring ? 'Monitoring active' : 'Monitoring inactive'}
        </div>
      </div>
    </ProctoringContext.Provider>
  );
};

export default ProctoringWrapper;
