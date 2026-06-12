/**
 * useTabMonitor Hook
 * Detects when user switches tabs or window loses focus
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { UseTabMonitorReturn, ViolationType } from './types';

interface TabMonitorCallbacks {
  onTabSwitch?: () => void;
  onWindowBlur?: () => void;
  onWindowFocus?: () => void;
}

export const useTabMonitor = (callbacks?: TabMonitorCallbacks): UseTabMonitorReturn => {
  const [isTabActive, setIsTabActive] = useState(true);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const callbacksRef = useRef<TabMonitorCallbacks>(callbacks || {});

  useEffect(() => {
    callbacksRef.current = callbacks || {};
  }, [callbacks]);

  const startMonitoring = useCallback(() => {
    setIsMonitoring(true);
  }, []);

  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
  }, []);

  const cleanup = useCallback(() => {
    stopMonitoring();
  }, [stopMonitoring]);

  // Visibility change handler (tab switch detection)
  const handleVisibilityChange = useCallback(() => {
    if (!isMonitoring) return;

    const isVisible = !document.hidden;
    
    if (!isVisible) {
      // Tab switched away (window became hidden)
      setIsTabActive(false);
      setTabSwitches(prev => prev + 1);
      callbacksRef.current.onTabSwitch?.();
    } else {
      // Tab switched back to (window became visible)
      setIsTabActive(true);
    }
  }, [isMonitoring]);

  // Window focus/blur handler
  const handleWindowBlur = useCallback(() => {
    if (!isMonitoring) return;
    
    // Prevent false positives: if the document still has focus, or an iframe is focused
    if (document.hasFocus() || document.activeElement?.tagName === 'IFRAME') {
      return;
    }

    setIsTabActive(false);
    setTabSwitches(prev => prev + 1);
    callbacksRef.current.onWindowBlur?.();
  }, [isMonitoring]);

  const handleWindowFocus = useCallback(() => {
    if (!isMonitoring) return;
    setIsTabActive(true);
    callbacksRef.current.onWindowFocus?.();
  }, [isMonitoring]);

  // Setup listeners
  useEffect(() => {
    if (!isMonitoring) return;

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [isMonitoring, handleVisibilityChange, handleWindowBlur, handleWindowFocus]);

  return useMemo(
    () => ({
      isTabActive,
      tabSwitches,
      startMonitoring,
      stopMonitoring,
      cleanup,
    }),
    [isTabActive, tabSwitches, startMonitoring, stopMonitoring, cleanup]
  );
};
