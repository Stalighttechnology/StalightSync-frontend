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
import { showProctoringToast } from '../../lib/proctoringToast';
import { useFullscreen } from './useFullscreen';
import { useTabMonitor } from './useTabMonitor';
import { usePermissionCheck } from './usePermissionCheck';
import { useInputBlocker } from './useInputBlocker';
import {
  recordViolation,
  createInitialViolationState,
  loadPersistedViolations,
  savePersistedViolations,
  clearPersistedViolations,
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
  const persistenceEnabledRef = useRef(true);
  const terminateSessionRef = useRef<(reason: string) => void>(() => {});
  const autoStreamRequestedRef = useRef(false);

  const updatePermissionState = useCallback(() => {
    setPermissions({
      camera: permissionCheck.permissions.camera,
      microphone: permissionCheck.permissions.microphone,
    });
  }, [permissionCheck.permissions.camera, permissionCheck.permissions.microphone]);

  const violationThresholdExceededRef = useRef(false);

  const shouldTriggerGlobalThreshold = useCallback(
    (state: ViolationState): boolean => {
      return (
        typeof config.globalViolationThreshold === 'number' &&
        config.globalViolationThreshold > 0 &&
        state.totalViolations >= config.globalViolationThreshold
      );
    },
    [config.globalViolationThreshold]
  );

  const showViolationToast = useCallback((type: ViolationType) => {
    const messages: Record<ViolationType, { title: string; description?: string }> = {
      [ViolationType.COPY_ATTEMPT]: { title: '⚠ Copy attempt detected', description: 'Please type your solution directly in the editor.' },
      [ViolationType.PASTE_ATTEMPT]: { title: '⚠ Paste attempt detected', description: 'Pasting is not allowed during the secure interview.' },
      [ViolationType.FULLSCREEN_EXIT]: { title: '⚠ Fullscreen exited', description: 'Return to fullscreen to continue the secure session.' },
      [ViolationType.DEVELOPER_TOOLS]: { title: '⚠ Developer tools detected', description: 'Opening developer tools is restricted during the interview.' },
      [ViolationType.TAB_SWITCH]: { title: '⚠ Tab switch detected', description: 'Please remain on this window.' },
      [ViolationType.WINDOW_BLUR]: { title: '⚠ Window blur detected', description: 'Do not switch away from the interview window.' },
      [ViolationType.PERMISSION_DENIED]: { title: '⚠ Permission denied', description: 'Camera or microphone permission was denied. Please allow access to continue.' },
      [ViolationType.PAGE_REFRESH]: { title: '⚠ Page refresh detected', description: 'Refreshing the page is restricted during the secure interview.' },
      [ViolationType.ROUTE_LEAVE]: { title: '⚠ Navigation attempt detected', description: 'Leaving the interview page is restricted during the secure session.' },
      [ViolationType.HIGH_BACKGROUND_NOISE]: { title: '⚠ High background noise detected', description: 'Please minimize ambient sound.' },
      [ViolationType.MULTIPLE_FACES]: { title: '⚠ Multiple people detected', description: 'Only you should be visible in the interview camera.' },
      [ViolationType.NO_FACE]: { title: '⚠ Face not detected', description: 'Please keep your face visible to the camera.' },
      [ViolationType.RIGHT_CLICK]: { title: '⚠ Right-click detected', description: 'Right-clicking is restricted during the secure interview.' },
    };

    const message = messages[type];
    if (message) {
      showProctoringToast('warning', message.title, message.description);
    }
  }, []);

  const recordViolationCallback = useCallback(
    (type: ViolationType) => {
      setViolations(prev => {
        const updated = recordViolation(prev, type);
        showViolationToast(type);
        config.onViolation?.(updated.violations[updated.violations.length - 1]);

        if (shouldTriggerGlobalThreshold(updated) && !violationThresholdExceededRef.current) {
          violationThresholdExceededRef.current = true;
          config.onGlobalViolationThresholdReached?.(updated.totalViolations);
        }

        return updated;
      });
    },
    [config, shouldTriggerGlobalThreshold, showViolationToast]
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
          violationThresholdExceededRef.current = false;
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

    // When fullscreen is exited unexpectedly we want to give the UI a short
    // grace period so the wrapper can present a confirmation modal and allow
    // the user to return to fullscreen without immediately recording a
    // violation. If the exit persists beyond the grace threshold, record it.
    const FULLSCREEN_GRACE_MS = 4000;
    const checkInterval = 500;
    const pendingFullscreenExitRef = { current: 0 } as { current: number };

    const checkFullscreen = () => {
      const timeSinceStart = startedAt ? Date.now() - startedAt : 0;
      if (fullscreen.isFullscreen) {
        // resumed fullscreen -> clear any pending exit
        pendingFullscreenExitRef.current = 0;
        return;
      }

      if (!fullscreen.isFullscreen && isMonitoring && timeSinceStart > 3000) {
        if (!pendingFullscreenExitRef.current) {
          pendingFullscreenExitRef.current = Date.now();
        } else {
          const now = Date.now();
          if (now - pendingFullscreenExitRef.current >= FULLSCREEN_GRACE_MS) {
            // still not fullscreen after grace -> record violation
            pendingFullscreenExitRef.current = 0;
            recordViolationCallback(ViolationType.FULLSCREEN_EXIT);
          }
        }
      }
    };

    const interval = setInterval(checkFullscreen, checkInterval);
    return () => clearInterval(interval);
  }, [config.enableFullscreen, isMonitoring, fullscreen.isFullscreen, recordViolationCallback, startedAt]);

  useEffect(() => {
    updatePermissionState();
  }, [updatePermissionState]);

  useEffect(() => {
    if (!config.enablePersistence || loadedFromStorage.current) return;

    const persisted = loadPersistedViolations(config.interviewId, config.sessionId);
    if (persisted) {
      setViolations(persisted.violations);
      setTerminated(persisted.terminated);
      setStartedAt(persisted.startTime);
      if (persisted.active && !persisted.terminated) {
        setIsMonitoring(true);
      }
    }

    loadedFromStorage.current = true;
  }, [config.enablePersistence, config.interviewId, config.sessionId]);

  const clearPersistedState = useCallback(() => {
    persistenceEnabledRef.current = false;
    clearPersistedViolations(config.interviewId, config.sessionId);
  }, [config.interviewId, config.sessionId]);

  useEffect(() => {
    if (!config.enablePersistence || !persistenceEnabledRef.current) return;

    savePersistedViolations(config.interviewId, {
      active: isMonitoring,
      terminated,
      startTime: startedAt,
      violations,
    }, config.sessionId);
  }, [config.enablePersistence, config.interviewId, config.sessionId, isMonitoring, terminated, startedAt, violations]);

  const cleanupRef = useRef(cleanup);
  useEffect(() => {
    if (!isMonitoring) {
      autoStreamRequestedRef.current = false;
    }
  }, [isMonitoring]);

  useEffect(() => {
    if (isMonitoring && !permissionCheck.mediaStream && !terminated && !autoStreamRequestedRef.current) {
      autoStreamRequestedRef.current = true;
      permissionCheck.requestPermissions(
        config.requireCamera !== false,
        config.requireMicrophone !== false
      ).then(() => {
        updatePermissionState();
      });
    }
  }, [isMonitoring, permissionCheck.mediaStream, terminated, config.requireCamera, config.requireMicrophone, permissionCheck, updatePermissionState]);

  useEffect(() => {
    cleanupRef.current = cleanup;
  }, [cleanup]);

  useEffect(() => {
    return () => {
      cleanupRef.current();
    };
  }, []);

  const terminate = useCallback((reason?: string) => {
    // perform cleanup (stop media, exit fullscreen) then mark terminated
    try {
      cleanup();
    } catch (err) {
      console.warn('Error during cleanup on terminate:', err);
    }
    terminateSession(reason || 'terminated by user');
  }, [cleanup, terminateSession]);

  const proctorReturn = useMemo(
    () => ({
      violations,
      isMonitoring,
      terminated,
      startedAt,
      isFullscreen: fullscreen.isFullscreen,
      mediaStream: permissionCheck.mediaStream,
      recordViolation: recordViolationCallback,
      cleanup,
      terminate,
      startMonitoring,
      requestPermissions,
      clearPersistedState,
      permissions,
      isChecking,
    }),
    [
      violations,
      isMonitoring,
      terminated,
      startedAt,
      fullscreen.isFullscreen,
      permissionCheck.mediaStream,
      recordViolationCallback,
      cleanup,
      startMonitoring,
      requestPermissions,
      clearPersistedState,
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
