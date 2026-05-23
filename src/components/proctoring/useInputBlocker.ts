/**
 * useInputBlocker Hook
 * Blocks copy/paste/right-click/developer tools during interview
 */

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { UseInputBlockerReturn } from './types';

interface InputBlockerOptions {
  blockCopyPaste?: boolean;
  blockRightClick?: boolean;
  blockDeveloperTools?: boolean;
  onBlockedAction?: (action: string) => void;
}

export const useInputBlocker = (options: InputBlockerOptions = {}): UseInputBlockerReturn => {
  const [isBlocking, setIsBlocking] = useState(false);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const enable = useCallback(() => {
    setIsBlocking(true);
  }, []);

  const disable = useCallback(() => {
    setIsBlocking(false);
  }, []);

  const cleanup = useCallback(() => {
    disable();
  }, [disable]);

  /**
   * Handler for copy/paste blocking
   */
  const handleCopyPaste = useCallback(
    (e: KeyboardEvent) => {
      const { blockCopyPaste = true, onBlockedAction } = optionsRef.current;
      if (!isBlocking || !blockCopyPaste) return;

      const isCopy = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c';
      const isPaste = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v';
      const isSelectAll = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a';

      if (isCopy) {
        e.preventDefault();
        onBlockedAction?.('copy');
      } else if (isPaste) {
        e.preventDefault();
        onBlockedAction?.('paste');
      } else if (isSelectAll) {
        e.preventDefault();
        onBlockedAction?.('selectAll');
      }
    },
    [isBlocking]
  );

  /**
   * Handler for right-click blocking
   */
  const handleRightClick = useCallback(
    (e: MouseEvent) => {
      const { blockRightClick = true, onBlockedAction } = optionsRef.current;
      if (!isBlocking || !blockRightClick) return;
      e.preventDefault();
      onBlockedAction?.('rightClick');
    },
    [isBlocking]
  );

  /**
   * Handler for developer tools blocking
   */
  const handleDeveloperTools = useCallback(
    (e: KeyboardEvent) => {
      const { blockDeveloperTools = true, onBlockedAction } = optionsRef.current;
      if (!isBlocking || !blockDeveloperTools) return;

      // F12
      if (e.key === 'F12') {
        e.preventDefault();
        onBlockedAction?.('devTools');
        return;
      }

      // Ctrl+Shift+I
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        onBlockedAction?.('devTools');
        return;
      }

      // Ctrl+Shift+C
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        onBlockedAction?.('devTools');
        return;
      }

      // Ctrl+Shift+J
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        onBlockedAction?.('devTools');
        return;
      }

      // Ctrl+U (View page source)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        onBlockedAction?.('viewSource');
        return;
      }
    },
    [isBlocking]
  );

  /**
   * Handler for context menu (right-click menu)
   */
  const handleContextMenu = useCallback(
    (e: Event) => {
      const { blockRightClick = true, onBlockedAction } = optionsRef.current;
      if (!isBlocking || !blockRightClick) return;
      e.preventDefault();
      onBlockedAction?.('contextMenu');
    },
    [isBlocking]
  );

  // Setup event listeners
  useEffect(() => {
    if (!isBlocking) return;

    window.addEventListener('keydown', handleCopyPaste);
    window.addEventListener('keydown', handleDeveloperTools);
    window.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('keydown', handleCopyPaste);
      window.removeEventListener('keydown', handleDeveloperTools);
      window.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [isBlocking, handleCopyPaste, handleDeveloperTools, handleContextMenu]);

  return useMemo(
    () => ({
      isBlocking,
      enable,
      disable,
      cleanup,
    }),
    [isBlocking, enable, disable, cleanup]
  );
};
