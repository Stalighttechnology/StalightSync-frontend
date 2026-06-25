/**
 * Violation Tracker
 * Manages frontend-only violation state for interview monitoring
 */

import {
  ViolationType,
  Violation,
  ViolationState,
  ViolationSeverity,
  PersistedProctoringState,
} from './types';

const STORAGE_PREFIX = 'stalight-proctoring';

const SESSION_TOKEN_KEY = `${STORAGE_PREFIX}:session`;
const INTERVIEW_SESSION_TOKEN_PREFIX = `${STORAGE_PREFIX}:interview-session:`;

const getSessionToken = (): string => {
  if (typeof window === 'undefined') return 'no-session';
  try {
    let token = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (!token) {
      token = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    }
    return token;
  } catch (err) {
    console.warn('Failed to access sessionStorage for proctoring session token', err);
    return 'no-session';
  }
};

const getInterviewSessionToken = (interviewId?: string, createIfMissing = true): string | null => {
  if (typeof window === 'undefined') return null;

  const key = `${INTERVIEW_SESSION_TOKEN_PREFIX}${interviewId ?? 'default'}`;
  try {
    let token = sessionStorage.getItem(key);
    if (!token && createIfMissing) {
      token = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem(key, token);
    }
    return token;
  } catch (err) {
    console.warn('Failed to access sessionStorage for interview session token', err);
    return null;
  }
};

const clearInterviewSessionToken = (interviewId?: string): void => {
  if (typeof window === 'undefined') return;
  const key = `${INTERVIEW_SESSION_TOKEN_PREFIX}${interviewId ?? 'default'}`;
  try {
    sessionStorage.removeItem(key);
  } catch (err) {
    console.warn('Failed to clear interview session token', err);
  }
};

const getStorageKey = (interviewId?: string, createSessionToken = true, sessionId?: string) => {
  const sessionToken = getSessionToken();
  const interviewToken = sessionId ?? getInterviewSessionToken(interviewId, createSessionToken);
  return `${STORAGE_PREFIX}:${interviewId ?? 'default'}:${sessionToken}:${interviewToken ?? 'no-interview-session'}`;
};

const getViolationSeverityLabel = (type: ViolationType): ViolationSeverity => {
  switch (type) {
    case ViolationType.DEVELOPER_TOOLS:
    case ViolationType.ROUTE_LEAVE:
    case ViolationType.PAGE_REFRESH:
      return 'high';
    case ViolationType.FULLSCREEN_EXIT:
    case ViolationType.PERMISSION_DENIED:
    case ViolationType.HIGH_BACKGROUND_NOISE:
    case ViolationType.MULTIPLE_FACES:
    case ViolationType.NO_FACE:
    case ViolationType.PARTIAL_FACE:
    case ViolationType.LOOKING_AWAY:
    case ViolationType.MOBILE_PHONE:
    case ViolationType.ADDITIONAL_PERSON:
      return 'medium';
    case ViolationType.TAB_SWITCH:
    case ViolationType.WINDOW_BLUR:
    case ViolationType.COPY_ATTEMPT:
    case ViolationType.PASTE_ATTEMPT:
    case ViolationType.RIGHT_CLICK:
      return 'low';
    default:
      return 'low';
  }
};

/**
 * Create initial violation state
 */
export const createInitialViolationState = (): ViolationState => ({
  tabSwitches: 0,
  windowBlurs: 0,
  fullscreenExits: 0,
  permissionDenials: 0,
  copyAttempts: 0,
  pasteAttempts: 0,
  rightClicks: 0,
  developerToolsAttempts: 0,
  pageRefreshAttempts: 0,
  routeLeaveAttempts: 0,
  noiseAlerts: 0,
  multipleFaceAlerts: 0,
  noFaceAlerts: 0,
  partialFaceAlerts: 0,
  lookingAwayAlerts: 0,
  mobilePhoneAlerts: 0,
  additionalPersonAlerts: 0,
  totalViolations: 0,
  violations: [],
});

/**
 * Record a violation in the state
 * Returns updated state
 */
export const recordViolation = (
  currentState: ViolationState,
  violationType: ViolationType
): ViolationState => {
  const violation: Violation = {
    type: violationType,
    timestamp: Date.now(),
    severity: getViolationSeverityLabel(violationType),
    count: 1,
  };

  const updatedState = { ...currentState };

  switch (violationType) {
    case ViolationType.TAB_SWITCH:
      updatedState.tabSwitches += 1;
      break;
    case ViolationType.WINDOW_BLUR:
      updatedState.windowBlurs += 1;
      break;
    case ViolationType.FULLSCREEN_EXIT:
      updatedState.fullscreenExits += 1;
      break;
    case ViolationType.PERMISSION_DENIED:
      updatedState.permissionDenials += 1;
      break;
    case ViolationType.COPY_ATTEMPT:
      updatedState.copyAttempts += 1;
      break;
    case ViolationType.PASTE_ATTEMPT:
      updatedState.pasteAttempts += 1;
      break;
    case ViolationType.RIGHT_CLICK:
      updatedState.rightClicks += 1;
      break;
    case ViolationType.DEVELOPER_TOOLS:
      updatedState.developerToolsAttempts += 1;
      break;
    case ViolationType.PAGE_REFRESH:
      updatedState.pageRefreshAttempts += 1;
      break;
    case ViolationType.ROUTE_LEAVE:
      updatedState.routeLeaveAttempts += 1;
      break;
    case ViolationType.HIGH_BACKGROUND_NOISE:
      updatedState.noiseAlerts += 1;
      break;
    case ViolationType.MULTIPLE_FACES:
      updatedState.multipleFaceAlerts += 1;
      break;
    case ViolationType.NO_FACE:
      updatedState.noFaceAlerts += 1;
      break;
    case ViolationType.PARTIAL_FACE:
      updatedState.partialFaceAlerts += 1;
      break;
    case ViolationType.LOOKING_AWAY:
      updatedState.lookingAwayAlerts += 1;
      break;
    case ViolationType.MOBILE_PHONE:
      updatedState.mobilePhoneAlerts += 1;
      break;
    case ViolationType.ADDITIONAL_PERSON:
      updatedState.additionalPersonAlerts += 1;
      break;
    default:
      return currentState;
  }

  updatedState.totalViolations += 1;
  updatedState.violations.push(violation);

  return updatedState;
};

/**
 * Get violation summary string
 */
export const getViolationSummary = (state: ViolationState): string => {
  const items: string[] = [];

  if (state.tabSwitches > 0) items.push(`${state.tabSwitches} tab switch${state.tabSwitches > 1 ? 'es' : ''}`);
  if (state.windowBlurs > 0) items.push(`${state.windowBlurs} window blur${state.windowBlurs > 1 ? 's' : ''}`);
  if (state.fullscreenExits > 0) items.push(`${state.fullscreenExits} fullscreen exit${state.fullscreenExits > 1 ? 's' : ''}`);
  if (state.copyAttempts > 0) items.push(`${state.copyAttempts} copy attempt${state.copyAttempts > 1 ? 's' : ''}`);
  if (state.pasteAttempts > 0) items.push(`${state.pasteAttempts} paste attempt${state.pasteAttempts > 1 ? 's' : ''}`);
  if (state.rightClicks > 0) items.push(`${state.rightClicks} right-click${state.rightClicks > 1 ? 's' : ''}`);
  if (state.developerToolsAttempts > 0) items.push(`${state.developerToolsAttempts} dev tools attempt${state.developerToolsAttempts > 1 ? 's' : ''}`);
  if (state.pageRefreshAttempts > 0) items.push(`${state.pageRefreshAttempts} refresh attempt${state.pageRefreshAttempts > 1 ? 's' : ''}`);
  if (state.routeLeaveAttempts > 0) items.push(`${state.routeLeaveAttempts} route leave attempt${state.routeLeaveAttempts > 1 ? 's' : ''}`);
  if (state.noiseAlerts > 0) items.push(`${state.noiseAlerts} noise alert${state.noiseAlerts > 1 ? 's' : ''}`);
  if (state.multipleFaceAlerts > 0) items.push(`${state.multipleFaceAlerts} multiple face${state.multipleFaceAlerts > 1 ? ' detections' : ' detection'}`);
  if (state.noFaceAlerts > 0) items.push(`${state.noFaceAlerts} no-face${state.noFaceAlerts > 1 ? ' alerts' : ' alert'}`);
  if (state.partialFaceAlerts > 0) items.push(`${state.partialFaceAlerts} partial face${state.partialFaceAlerts > 1 ? ' alerts' : ' alert'}`);
  if (state.lookingAwayAlerts > 0) items.push(`${state.lookingAwayAlerts} looking away${state.lookingAwayAlerts > 1 ? ' alerts' : ' alert'}`);
  if (state.mobilePhoneAlerts > 0) items.push(`${state.mobilePhoneAlerts} mobile phone${state.mobilePhoneAlerts > 1 ? ' detections' : ' detection'}`);
  if (state.additionalPersonAlerts > 0) items.push(`${state.additionalPersonAlerts} additional person${state.additionalPersonAlerts > 1 ? ' detections' : ' detection'}`);

  if (items.length === 0) return 'No violations recorded';
  if (items.length === 1) return items[0];
  return items.slice(0, -1).join(', ') + ', and ' + items[items.length - 1];
};

/**
 * Get violation severity (0-10)
 * Higher = more severe
 */
export const getViolationSeverity = (state: ViolationState): number => {
  let severity = 0;

  // Different violations have different weights
  severity += state.tabSwitches * 2;
  severity += state.windowBlurs * 1;
  severity += state.fullscreenExits * 3;
  severity += state.copyAttempts * 3;
  severity += state.pasteAttempts * 3;
  severity += state.rightClicks * 1;
  severity += state.developerToolsAttempts * 5;
  severity += state.permissionDenials * 4;
  severity += state.noiseAlerts * 2;
  severity += state.multipleFaceAlerts * 4;
  severity += state.noFaceAlerts * 3;
  severity += state.partialFaceAlerts * 2;
  severity += state.lookingAwayAlerts * 2;
  severity += state.mobilePhoneAlerts * 5;
  severity += state.additionalPersonAlerts * 5;

  // Cap at 10
  return Math.min(severity, 10);
};

/**
 * Get violation level description
 */
export const getViolationLevel = (state: ViolationState): 'none' | 'low' | 'moderate' | 'high' | 'critical' => {
  const severity = getViolationSeverity(state);

  if (severity === 0) return 'none';
  if (severity <= 2) return 'low';
  if (severity <= 5) return 'moderate';
  if (severity <= 8) return 'high';
  return 'critical';
};

/**
 * Export violation data as JSON (for potential backend logging)
 */
export const exportViolationData = (state: ViolationState, interviewId: string): object => ({
  interviewId,
  timestamp: new Date().toISOString(),
  summary: {
    totalViolations: state.totalViolations,
    tabSwitches: state.tabSwitches,
    windowBlurs: state.windowBlurs,
    fullscreenExits: state.fullscreenExits,
    copyAttempts: state.copyAttempts,
    pasteAttempts: state.pasteAttempts,
    rightClicks: state.rightClicks,
    developerToolsAttempts: state.developerToolsAttempts,
    pageRefreshAttempts: state.pageRefreshAttempts,
    routeLeaveAttempts: state.routeLeaveAttempts,
    permissionDenials: state.permissionDenials,
    noiseAlerts: state.noiseAlerts,
    multipleFaceAlerts: state.multipleFaceAlerts,
    noFaceAlerts: state.noFaceAlerts,
    partialFaceAlerts: state.partialFaceAlerts,
    lookingAwayAlerts: state.lookingAwayAlerts,
    mobilePhoneAlerts: state.mobilePhoneAlerts,
    additionalPersonAlerts: state.additionalPersonAlerts,
    severity: getViolationSeverity(state),
    level: getViolationLevel(state),
  },
  details: state.violations.map(v => ({
    type: v.type,
    timestamp: new Date(v.timestamp).toISOString(),
    severity: v.severity,
  })),
});

export const loadPersistedViolations = (interviewId?: string, sessionId?: string): PersistedProctoringState | null => {
  if (typeof window === 'undefined') return null;

  try {
    const key = getStorageKey(interviewId, false, sessionId);
    if (!key) return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedProctoringState;
    return {
      active: parsed.active,
      terminated: parsed.terminated,
      startTime: parsed.startTime,
      violations: {
        ...createInitialViolationState(),
        ...parsed.violations,
        violations: parsed.violations.violations.map(v => ({
          ...v,
          timestamp: typeof v.timestamp === 'number' ? v.timestamp : Date.parse(String(v.timestamp)),
        })),
      },
    };
  } catch (err) {
    console.warn('Failed to load persisted proctoring state', err);
    return null;
  }
};

export const savePersistedViolations = (
  interviewId: string | undefined,
  state: PersistedProctoringState,
  sessionId?: string
): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(getStorageKey(interviewId, true, sessionId), JSON.stringify(state));
  } catch (err) {
    console.warn('Failed to save persisted proctoring state', err);
  }
};

export const clearPersistedViolations = (interviewId?: string, sessionId?: string): void => {
  if (typeof window === 'undefined') return;

  const key = getStorageKey(interviewId, false, sessionId);
  if (key) {
    try {
      localStorage.removeItem(key);
    } catch (err) {
      console.warn('Failed to clear persisted proctoring state', err);
    }
  }

  if (!sessionId) {
    clearInterviewSessionToken(interviewId);
  }
};
