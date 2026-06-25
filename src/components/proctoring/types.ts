/**
 * Proctoring System Type Definitions
 * Lightweight, frontend-only monitoring types for interview proctoring
 */

/**
 * Supported interview types for proctoring
 */
export type InterviewType = 'coding' | 'aptitude' | 'voice';

/**
 * Violation types that can occur during an interview
 */
export const ViolationType = {
  TAB_SWITCH: 'TAB_SWITCH',
  WINDOW_BLUR: 'WINDOW_BLUR',
  FULLSCREEN_EXIT: 'FULLSCREEN_EXIT',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  COPY_ATTEMPT: 'COPY_ATTEMPT',
  PASTE_ATTEMPT: 'PASTE_ATTEMPT',
  RIGHT_CLICK: 'RIGHT_CLICK',
  DEVELOPER_TOOLS: 'DEVELOPER_TOOLS',
  PAGE_REFRESH: 'PAGE_REFRESH',
  ROUTE_LEAVE: 'ROUTE_LEAVE',
  HIGH_BACKGROUND_NOISE: 'HIGH_BACKGROUND_NOISE',
  MULTIPLE_FACES: 'MULTIPLE_FACES',
  NO_FACE: 'NO_FACE',
  PARTIAL_FACE: 'PARTIAL_FACE',
  LOOKING_AWAY: 'LOOKING_AWAY',
  MOBILE_PHONE: 'MOBILE_PHONE',
  ADDITIONAL_PERSON: 'ADDITIONAL_PERSON',
} as const;

export type ViolationType = typeof ViolationType[keyof typeof ViolationType];

export type ViolationSeverity = 'low' | 'medium' | 'high';

/**
 * Single violation event
 */
export interface ViolationEvent {
  type: ViolationType;
  timestamp: number;
  severity: ViolationSeverity;
  count: number;
}

/**
 * Violation record
 */
export interface Violation extends ViolationEvent {}

/**
 * Violation tracker state
 */
export interface ViolationState {
  tabSwitches: number;
  windowBlurs: number;
  fullscreenExits: number;
  permissionDenials: number;
  copyAttempts: number;
  pasteAttempts: number;
  rightClicks: number;
  developerToolsAttempts: number;
  pageRefreshAttempts: number;
  routeLeaveAttempts: number;
  noiseAlerts: number;
  multipleFaceAlerts: number;
  noFaceAlerts: number;
  partialFaceAlerts: number;
  lookingAwayAlerts: number;
  mobilePhoneAlerts: number;
  additionalPersonAlerts: number;
  totalViolations: number;
  violations: Violation[];
}

/**
 * Permission status
 */
export enum PermissionStatus {
  GRANTED = 'granted',
  DENIED = 'denied',
  PROMPT = 'prompt',
  CHECKING = 'checking',
  ERROR = 'error',
}

/**
 * Camera and microphone permissions
 */
export interface MediaPermissions {
  camera: PermissionStatus;
  microphone: PermissionStatus;
}

/**
 * Proctoring configuration
 */
export interface ProctoringConfig {
  interviewType: InterviewType;
  interviewId?: string;
  sessionId?: string;

  // Tab monitoring
  enableTabMonitoring: boolean;
  tabSwitchWarningAt?: number;

  // Fullscreen enforcement
  enableFullscreen: boolean;
  autoRequestFullscreen?: boolean;

  // Permission checks
  enablePermissionCheck: boolean;
  requireCamera?: boolean;
  requireMicrophone?: boolean;

  // Input blocking
  enableInputBlocking: boolean;
  blockCopyPaste?: boolean;
  blockRightClick?: boolean;
  blockDeveloperTools?: boolean;

  // Route navigation and unload protection
  enableRouteBlocking?: boolean;
  routeLeaveMessage?: string;
  enableBeforeUnloadProtection?: boolean;
  allowNavigationAfterTermination?: boolean;

  // Persistence
  enablePersistence?: boolean;

  // Auto termination rules
  autoTerminateLimits?: Partial<Record<ViolationType, number>>;

  // Global violation threshold for auto-submit
  globalViolationThreshold?: number;
  onGlobalViolationThresholdReached?: (totalViolations: number) => void;

  // Warnings
  showWarnings: boolean;
  violationWarningThreshold?: number;

  // Callbacks (for future backend integration)
  onViolation?: (violation: Violation) => void;
  onPermissionDenied?: (missing: string[]) => void;
  onSessionTerminated?: (reason: string) => void;
}

export interface PersistedProctoringState {
  active: boolean;
  terminated: boolean;
  startTime: number | null;
  violations: ViolationState;
}

/**
 * Proctoring context value
 */
export interface ProctoringContextValue {
  config: ProctoringConfig;
  violations: ViolationState;
  permissions: MediaPermissions;
  isFullscreen: boolean;
  isMonitoring: boolean;
  terminated: boolean;
  startedAt: number | null;
  recordViolation: (type: ViolationType) => void;
  requestFullscreen: () => Promise<void>;
  cleanup: () => void;
  completeSession: () => void;
}

/**
 * Proctoring hook return type
 */
export interface UseProctoringReturn {
  violations: ViolationState;
  isMonitoring: boolean;
  terminated: boolean;
  startedAt: number | null;
  isFullscreen: boolean;
  mediaStream: MediaStream | null;
  recordViolation: (type: ViolationType) => void;
  cleanup: () => void;
  terminate: (reason?: string) => void;
  startMonitoring: (preserveState?: boolean) => Promise<boolean>;
  requestPermissions: () => Promise<boolean>;
  clearPersistedState: () => void;
  permissions: MediaPermissions;
  isChecking: boolean;
}

/**
 * Fullscreen hook return type
 */
export interface UseFullscreenReturn {
  isFullscreen: boolean;
  requestFullscreen: () => Promise<void>;
  exitFullscreen: () => void;
}

/**
 * Tab monitor hook return type
 */
export interface UseTabMonitorReturn {
  isTabActive: boolean;
  tabSwitches: number;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  cleanup: () => void;
}

/**
 * Permission check hook return type
 */
export interface UsePermissionCheckReturn {
  permissions: MediaPermissions;
  isChecking: boolean;
  mediaStream: MediaStream | null;
  checkPermissions: (requireCamera: boolean, requireMicrophone: boolean) => Promise<boolean>;
  requestPermissions: (requireCamera: boolean, requireMicrophone: boolean) => Promise<boolean>;
  stopMediaStream: () => void;
}

/**
 * Input blocker hook return type
 */
export interface UseInputBlockerReturn {
  isBlocking: boolean;
  enable: () => void;
  disable: () => void;
  cleanup: () => void;
}
