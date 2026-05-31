import { useEffect, useRef, useCallback } from 'react';
import { ViolationType } from './types';

interface RouteLeaveGuardOptions {
  enabled: boolean;
  message: string;
  onAttempt: () => void;
}

/**
 * Guard client-side route changes by intercepting history navigation.
 * This is compatible with React Router because React Router uses history.pushState/replaceState.
 */
export const useRouteLeaveGuard = ({
  enabled,
  message,
  onAttempt,
}: RouteLeaveGuardOptions): void => {
  const originalState = useRef({
    pushState: window.history.pushState,
    replaceState: window.history.replaceState,
    currentHref: window.location.href,
  });

  const confirmNavigationRef = useRef<() => boolean>(() => true);

  const confirmNavigation = useCallback((): boolean => {
    const decision = window.confirm(message);
    if (!decision) {
      onAttempt();
      return false;
    }

    onAttempt();
    return true;
  }, [message, onAttempt]);

  useEffect(() => {
    confirmNavigationRef.current = confirmNavigation;
  }, [confirmNavigation]);

  useEffect(() => {
    if (!enabled) return;

    const { pushState, replaceState } = originalState.current;

    const patchedPushState: History['pushState'] = function (data, title, url) {
      if (!confirmNavigationRef.current()) return;
      originalState.current.currentHref = String(url ?? window.location.href);
      return pushState.apply(window.history, [data, title, url]);
    };

    const patchedReplaceState: History['replaceState'] = function (data, title, url) {
      if (!confirmNavigationRef.current()) return;
      originalState.current.currentHref = String(url ?? window.location.href);
      return replaceState.apply(window.history, [data, title, url]);
    };

    const handlePopState = () => {
      if (!confirmNavigationRef.current()) {
        window.history.pushState(null, '', originalState.current.currentHref);
        return;
      }
      originalState.current.currentHref = window.location.href;
    };

    window.history.pushState = patchedPushState;
    window.history.replaceState = patchedReplaceState;
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.history.pushState = pushState;
      window.history.replaceState = replaceState;
      window.removeEventListener('popstate', handlePopState);
    };
  }, [enabled]);
};
