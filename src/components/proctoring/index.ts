/**
 * Proctoring System - Public Exports
 */

export {
  ProctoringWrapper,
  useProctoringContext,
} from './ProctoringWrapper';

export { WarningModal } from './WarningModal';
export { PermissionBlockUI } from './PermissionBlockUI';

// Hooks
export { useProctoring } from './useProctoring';
export { useFullscreen } from './useFullscreen';
export { useTabMonitor } from './useTabMonitor';
export { usePermissionCheck } from './usePermissionCheck';
export { useInputBlocker } from './useInputBlocker';
export { useRouteLeaveGuard } from './useRouteLeaveGuard';

// Components
export { default as ViolationSummaryPanel } from './ViolationSummaryPanel';
export { default as SessionBlockedUI } from './SessionBlockedUI';

// Utilities
export {
  recordViolation,
  createInitialViolationState,
  getViolationSummary,
  getViolationSeverity,
  getViolationLevel,
  exportViolationData,
  loadPersistedViolations,
  savePersistedViolations,
  clearPersistedViolations,
} from './violationTracker';

// Types
export type {
  InterviewType,
  ProctoringConfig,
  ProctoringContextValue,
  UseProctoringReturn,
  UseFullscreenReturn,
  UseTabMonitorReturn,
  UsePermissionCheckReturn,
  UseInputBlockerReturn,
  ViolationState,
  Violation,
  MediaPermissions,
} from './types';

export { ViolationType, PermissionStatus } from './types';
