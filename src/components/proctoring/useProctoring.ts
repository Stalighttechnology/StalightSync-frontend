/**
 * useProctoring Hook
 * Main orchestrator for interview monitoring
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  ProctoringConfig,
  ViolationType,
  UseProctoringReturn,
  MediaPermissions,
  PermissionStatus,
  ViolationState,
  PersistedProctoringState,
} from './types';
import { useFullscreen } from './useFullscreen';
import { useTabMonitor } from './useTabMonitor';
import { usePermissionCheck } from './usePermissionCheck';
import { useInputBlocker } from './useInputBlocker';
import {
  recordViolation,
  createInitialViolationState,
  loadPersistedViolations,
  savePersistedViolations,
  getViolationLevel,
} from './violationTracker';
import { useRouteLeaveGuard } from './useRouteLeaveGuard';

export const useProctoring = (config: ProctoringConfig): UseProctoringReturn => {
  const [violations, setViolations] = useState<ViolationState>(createInitialViolationState);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [terminated, setTerminated] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [permissions, setPermissions] = useState<MediaPermissions>({
    camera: PermissionStatus.PROMPT,
    microphone: PermissionStatus.PROMPT,
  });
  const [isChecking, setIsChecking] = useState(false);

  const fullscreen = useFullscreen();
  const permissionCheck = usePermissionCheck();
  const loadedFromStorage = useRef(false);
  const terminateSessionRef = useRef<(reason: string) => void>(() => {});

  const updatePermissionState = useCallback(() => {
    setPermissions({
      camera: permissionCheck.permissions.camera,
      microphone: permissionCheck.permissions.microphone,
    });
  }, [permissionCheck.permissions.camera, permissionCheck.permissions.microphone]);

  const shouldTerminate = useCallback(
    (state: ViolationState): boolean => {
      if (!config.autoTerminateLimits) return false;
      return Object.entries(config.autoTerminateLimits).some(
        ([type, limit]) => type && typeof limit === 'number' && (state as any)[type] >= limit
      );
    },
    [config.autoTerminateLimits]
  );

  const recordViolationCallback = useCallback(
    (type: ViolationType) => {
      setViolations(prev => {
        const updated = recordViolation(prev, type);
        config.onViolation?.(updated.violations[updated.violations.length - 1]);

        if (shouldTerminate(updated) && !terminated) {
          terminateSessionRef.current('auto termination threshold exceeded');
        }

        return updated;
      });
    },
    [config, shouldTerminate, terminated]
  );

  const handleBlockedAction = useCallback(
    (action: string) => {
      if (terminated) return;

      if (action === 'copy') {
        recordViolationCallback(ViolationType.COPY_ATTEMPT);
      } else if (action === 'paste') {
        recordViolationCallback(ViolationType.PASTE_ATTEMPT);
      } else if (action === 'rightClick' || action === 'contextMenu') {
        recordViolationCallback(ViolationType.RIGHT_CLICK);
      } else if (action === 'devTools' || action === 'viewSource') {
        recordViolationCallback(ViolationType.DEVELOPER_TOOLS);
      }
    },
    [terminated, recordViolationCallback]
  );

  const inputBlocker = useInputBlocker(
    useMemo(
      () => ({
        blockCopyPaste: config.blockCopyPaste !== false,
        blockRightClick: config.blockRightClick !== false,
        blockDeveloperTools: config.blockDeveloperTools !== false,
        onBlockedAction: handleBlockedAction,
      }),
      [config.blockCopyPaste, config.blockRightClick, config.blockDeveloperTools, handleBlockedAction]
    )
  );

  const handleTabSwitch = useCallback(
    () => recordViolationCallback(ViolationType.TAB_SWITCH),
    [recordViolationCallback]
  );

  const handleWindowBlur = useCallback(
    () => recordViolationCallback(ViolationType.WINDOW_BLUR),
    [recordViolationCallback]
  );

  const tabMonitorCallbacks = useMemo(
    () => ({
      onTabSwitch: handleTabSwitch,
      onWindowBlur: handleWindowBlur,
    }),
    [handleTabSwitch, handleWindowBlur]
  );

  const tabMonitor = useTabMonitor(tabMonitorCallbacks);

  const stopMonitoring = useCallback(() => {
    tabMonitor.stopMonitoring();
    inputBlocker.disable();
    setIsMonitoring(false);
  }, [tabMonitor, inputBlocker]);

  const terminateSession = useCallback(
    (reason: string) => {
      stopMonitoring();
      setTerminated(true);
      config.onSessionTerminated?.(reason);
    },
    [config, stopMonitoring]
  );

  useEffect(() => {
    terminateSessionRef.current = terminateSession;
  }, [terminateSession]);

  const startMonitoring = useCallback(
    async (preserveState = false): Promise<boolean> => {
      if (terminated) return false;

      try {
        if (!preserveState) {
          setViolations(createInitialViolationState());
        }

        setIsChecking(true);

        if (config.enablePermissionCheck) {
          const permissionsGranted = await permissionCheck.checkPermissions(
            config.requireCamera !== false,
            config.requireMicrophone !== false
          );

          updatePermissionState();

          if (!permissionsGranted) {
            const missingPermissions: string[] = [];

            if (config.requireCamera !== false && permissionCheck.permissions.camera !== PermissionStatus.GRANTED) {
              missingPermissions.push('camera');
            }

            if (config.requireMicrophone !== false && permissionCheck.permissions.microphone !== PermissionStatus.GRANTED) {
              missingPermissions.push('microphone');
            }

            if (missingPermissions.length > 0) {
              config.onPermissionDenied?.(missingPermissions);
              setIsChecking(false);
              return false;
            }
          }
        }

        setIsChecking(false);

        if (config.enableFullscreen && config.autoRequestFullscreen !== false) {
          try {
            await fullscreen.requestFullscreen();
          } catch (err) {
            console.warn('Failed to request fullscreen:', err);
          }
        }

        if (config.enableTabMonitoring !== false) {
          tabMonitor.startMonitoring();
        }

        inputBlocker.enable();
        setIsMonitoring(true);
        setStartedAt(prev => prev ?? Date.now());

        return true;
      } catch (err) {
        console.error('Failed to start monitoring:', err);
        setIsChecking(false);
        return false;
      }
    },
    [terminated, config, permissionCheck, updatePermissionState, fullscreen, tabMonitor, inputBlocker]
  );

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    if (terminated) return false;
    setIsChecking(true);
    const granted = await permissionCheck.requestPermissions(
      config.requireCamera !== false,
      config.requireMicrophone !== false
    );
    updatePermissionState();
    setIsChecking(false);

    if (!granted) {
      const missingPermissions: string[] = [];
      if (config.requireCamera !== false && permissionCheck.permissions.camera !== PermissionStatus.GRANTED) {
        missingPermissions.push('camera');
      }
      if (config.requireMicrophone !== false && permissionCheck.permissions.microphone !== PermissionStatus.GRANTED) {
        missingPermissions.push('microphone');
      }
      config.onPermissionDenied?.(missingPermissions);
      return false;
    }

    return true;
  }, [config, permissionCheck, updatePermissionState, terminated]);

  const cleanup = useCallback(() => {
    stopMonitoring();
    tabMonitor.cleanup();
    inputBlocker.cleanup();
    permissionCheck.stopMediaStream();
    if (fullscreen.isFullscreen) {
      fullscreen.exitFullscreen();
    }
  }, [stopMonitoring, tabMonitor, inputBlocker, fullscreen, permissionCheck]);

  useRouteLeaveGuard({
    enabled: Boolean(config.enableRouteBlocking !== false && isMonitoring && !terminated),
    message: config.routeLeaveMessage || 'Leaving this page may terminate your interview.',
    onAttempt: () => recordViolationCallback(ViolationType.ROUTE_LEAVE),
  });

  useEffect(() => {
    if (!config.enableBeforeUnloadProtection || !isMonitoring || terminated) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      recordViolationCallback(ViolationType.PAGE_REFRESH);
      const message = 'Leaving this page may terminate your interview.';
      event.preventDefault();
      event.returnValue = message;
      return message;
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [config.enableBeforeUnloadProtection, isMonitoring, terminated, recordViolationCallback]);

  useEffect(() => {
    if (!config.enableFullscreen || !isMonitoring) return;

    const checkFullscreenExit = () => {
      const timeSinceStart = startedAt ? Date.now() - startedAt : 0;
      if (!fullscreen.isFullscreen && isMonitoring && timeSinceStart > 3000) {
        recordViolationCallback(ViolationType.FULLSCREEN_EXIT);
      }
    };

    const interval = setInterval(checkFullscreenExit, 500);
    return () => clearInterval(interval);
  }, [config.enableFullscreen, isMonitoring, fullscreen.isFullscreen, recordViolationCallback, startedAt]);

  useEffect(() => {
    updatePermissionState();
  }, [updatePermissionState]);

  useEffect(() => {
    if (!config.enablePersistence || loadedFromStorage.current) return;

    const persisted = loadPersistedViolations(config.interviewId);
    if (persisted) {
      setViolations(persisted.violations);
      setTerminated(persisted.terminated);
      setStartedAt(persisted.startTime);
      if (persisted.active && !persisted.terminated) {
        setIsMonitoring(true);
      }
    }

    loadedFromStorage.current = true;
  }, [config.enablePersistence, config.interviewId]);

  useEffect(() => {
    if (!config.enablePersistence) return;

    savePersistedViolations(config.interviewId, {
      active: isMonitoring,
      terminated,
      startTime: startedAt,
      violations,
    });
  }, [config.enablePersistence, config.interviewId, isMonitoring, terminated, startedAt, violations]);

  const cleanupRef = useRef(cleanup);
  useEffect(() => {
    cleanupRef.current = cleanup;
  }, [cleanup]);

  useEffect(() => {
    return () => {
      cleanupRef.current();
    };
  }, []);

  const proctorReturn = useMemo(
    () => ({
      violations,
      isMonitoring,
      terminated,
      startedAt,
      recordViolation: recordViolationCallback,
      cleanup,
      startMonitoring,
      requestPermissions,
      permissions,
      isChecking,
    }),
    [
      violations,
      isMonitoring,
      terminated,
      startedAt,
      recordViolationCallback,
      cleanup,
      startMonitoring,
      requestPermissions,
      permissions,
      isChecking,
    ]
  );

  return proctorReturn;
};

/**
 * Start proctoring session
 * Helper function to initialize and start monitoring
 */
export const startProctoringSession = async (
  hook: UseProctoringReturn,
  requestFullscreen: () => Promise<void>
): Promise<void> => {
  try {
    await requestFullscreen();
  } catch (err) {
    console.warn('Could not enter fullscreen:', err);
  }
};
