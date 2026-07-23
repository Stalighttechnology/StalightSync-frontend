export const API_URL = (import.meta as any)?.env?.VITE_API_URL || "http://127.0.0.1:8001/api";
const pendingRequests = new Map<string, Promise<Response>>();

export async function authenticatedFetch(url: string, options: RequestInit = {}) {
  const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://127.0.0.1:8001/api';
  const storedToken =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || localStorage.getItem('access_token')
      : null;
  const cookieToken =
    typeof document !== 'undefined'
      ? document.cookie 
          .split('; ')
          .find((row) => row.startsWith('access_token='))
          ?.split('=')[1]
      : null;
  const accessToken = storedToken || cookieToken;

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (options.body instanceof FormData) {
    // Clone FormData so it can be reused on token‑refresh retries
    const fd = options.body as FormData;
    const cloned = new FormData();
    fd.forEach((value, key) => {
      cloned.append(key, value);
    });
    // Store on a temporary variable attached to options for later use
    (options as any).__originalFormData = cloned;
  } else {
    headers['Content-Type'] = 'application/json';
  }

  // If the frontend has a stored user payload with an organization, include
  // it as a header so backend middleware can scope the request reliably.
  try {
    if (typeof window !== 'undefined') {
      const rawUser = localStorage.getItem('user_data');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        const orgId = parsed?.org?.id ?? parsed?.org?.pk ?? parsed?.organization?.id ?? parsed?.organization_id ?? parsed?.org_id ?? null;
        if (orgId) {
          headers['X-Organization-Id'] = String(orgId);
        }
      }
    }
  } catch (e) {
    // Non-fatal: if parsing fails, don't block the request.
    console.warn('Failed to parse stored user_data for org header', e);
  }

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
    console.log('[authenticatedFetch] Authorization header added');
  } else {
    console.warn('[authenticatedFetch] No access token found in localStorage or cookies - request may fail with 401');
  }

  // Normalize url and compute full request URL so we can deduplicate identical concurrent requests
  const isAbsolute = /^https?:\/\//i.test(url);
  let normalizedUrl = url;
  if (!isAbsolute) {
    normalizedUrl = String(url).replace(/^\/+/, '');
    if (normalizedUrl.startsWith('api/')) {
      normalizedUrl = normalizedUrl.replace(/^api\//, '');
    }
  }

  const method = (options.method || 'GET').toString().toUpperCase();
  const fullUrl = isAbsolute
    ? String(url)
    : `${apiBaseUrl.replace(/\/+$/, '')}/${normalizedUrl}`;

  const dedupeKey = `${method} ${fullUrl} ${options.body ?? ''}`;
  if (pendingRequests.has(dedupeKey)) {
    return pendingRequests.get(dedupeKey)!.then((r) => r.clone());
  }

  console.log(`[authenticatedFetch] Fetching: ${method} ${fullUrl}`);

  const fetchPromise = fetch(fullUrl, {
    ...options,
    credentials: 'include',
    headers,
  });

  // Keep the original promise so other callers can clone the resolved Response
  pendingRequests.set(dedupeKey, fetchPromise);
  // Ensure map cleanup when request settles
  fetchPromise.finally(() => pendingRequests.delete(dedupeKey));

  const res = await fetchPromise;
  console.log(`[authenticatedFetch] Response status: ${res.status} ${res.statusText}`);

  // If unauthorized, attempt a single refresh + retry (avoid infinite loops)
  if (res.status === 401 && !(options as any)?._retry) {
    try {
      // Try to refresh tokens via the refresh endpoint. This endpoint is expected
      // to set cookies or return new tokens. Adjust path if your backend uses
      // a different refresh path.
      const refreshUrl = `${apiBaseUrl.replace(/\/+$/, '')}/auth/refresh/`;
      console.log('[authenticatedFetch] Attempting token refresh');

      const refreshRes = await fetch(refreshUrl, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      if (refreshRes.ok) {
        const refreshPayload = await refreshRes.json().catch(() => null);
        console.log('[authenticatedFetch] Refresh response:', refreshPayload);

        // Normalize common token response shapes and persist access token if provided
        const newAccess = refreshPayload?.access || refreshPayload?.access_token || refreshPayload?.token || null;
        if (newAccess && typeof window !== 'undefined') {
          try {
            localStorage.setItem('access_token', String(newAccess));
            localStorage.setItem('token', String(newAccess));
          } catch (e) {
            console.warn('Failed to persist refreshed access token', e);
          }
        }

        // Retry original request with a marker to avoid recursion
        const retryOptions = { ...(options || {}), _retry: true } as any;
        retryOptions.headers = { ...headers };
        // ensure Authorization header uses updated token
        const storedTokenAfterRefresh = typeof window !== 'undefined' ? (localStorage.getItem('access_token') || localStorage.getItem('token')) : null;
        if (storedTokenAfterRefresh) {
          retryOptions.headers.Authorization = `Bearer ${storedTokenAfterRefresh}`;
        }

        // If we have a cloned FormData from the original request, use it for the retry
        if ((options as any).__originalFormData) {
          retryOptions.body = (options as any).__originalFormData;
        } else {
          retryOptions.body = options.body;
        }

        const retryRes = await fetch(fullUrl, {
          ...retryOptions,
          credentials: 'include',
          headers: retryOptions.headers,
        });

        console.log(`[authenticatedFetch] Retry response status: ${retryRes.status} ${retryRes.statusText}`);
        return retryRes;
      }
    } catch (e) {
      console.error('[authenticatedFetch] Token refresh failed', e);
    }

    // If refresh failed, clear stored auth to force re-login
    try {
      clearStoredAuth();
    } catch (e) {}
  }

  return res;
}

// For calling API routes
export async function apiFetch(url: string, options: RequestInit = {}) {
  return authenticatedFetch(url, options);
}

function parseStoredUserValue(rawUser: string | null | undefined) {
  if (!rawUser) {
    return null;
  }

  const candidates = [rawUser];
  try {
    const decoded = decodeURIComponent(rawUser);
    if (decoded !== rawUser) {
      candidates.push(decoded);
    }
  } catch {
    // The value may already be plain JSON.
  }

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // Try the next representation.
    }
  }

  return null;
}

export async function getCurrentUser() {
  const rawUser =
    (typeof window !== 'undefined' && localStorage.getItem('user_data')) ||
    (typeof document !== 'undefined'
      ? document.cookie
          .split('; ')
          .find((row) => row.startsWith('user_data='))
          ?.split('=')[1]
      : null);

  if (!rawUser) {
    return null;
  }

  try {
    const parsedUser = parseStoredUserValue(rawUser);
    if (parsedUser) {
      return parsedUser;
    }

    throw new Error('Unable to parse stored user payload');
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
}

export const API = {
  post: async (url: string, data?: any, options?: RequestInit) => {
    const res = await authenticatedFetch(url, {
      ...options,
      method: 'POST',
      body: data !== undefined ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    });
    const payload = await parseApiBody(res);

    if (!res.ok) {
      throw createApiError(payload, res.status);
    }

    return { data: payload, status: res.status };
  },

  delete: async (url: string, data?: any) => {
    const res = await authenticatedFetch(url, {
      method: 'DELETE',
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
    const payload = await parseApiBody(res);

    if (!res.ok) {
      throw createApiError(payload, res.status);
    }

    return { data: payload, status: res.status };
  },

  put: async (url: string, data?: any, options?: RequestInit) => {
    const res = await authenticatedFetch(url, {
      ...options,
      method: 'PUT',
      body: data !== undefined ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    });
    const payload = await parseApiBody(res);

    if (!res.ok) {
      throw createApiError(payload, res.status);
    }

    return { data: payload, status: res.status };
  },

  get: async (url: string) => {
    const res = await authenticatedFetch(url);
    const payload = await parseApiBody(res);

    if (!res.ok) {
      throw createApiError(payload, res.status);
    }

    return { data: payload, status: res.status };
  },
};

export function clearStoredAuth() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('role');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_data');
    localStorage.removeItem('requires_password_change');
  }

  document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'user_data=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  
  // Fire and forget logout to clear HTTP-only cookie on the backend
  try {
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://127.0.0.1:8001/api';
    fetch(`${apiBaseUrl.replace(/\/+$/, '')}/auth/logout/`, {
      method: 'POST',
      credentials: 'include'
    }).catch(() => {});
  } catch (e) {}
}

export type SupportedExecutionLanguage = 'python' | 'javascript' | 'java' | 'cpp' | 'c' | 'csharp';

export async function executeCode(data: { code: string; language: string; input: string }) {
  const res = await authenticatedFetch('/code-execute/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const payload = await res.json().catch(() => ({} as any));

  if (!res.ok) {
    return {
      stdout: '',
      stderr: payload?.message || payload?.error || `Execution failed with status ${res.status}`,
      exitCode: res.status,
    };
  }

  // Backend returns { run: { stdout, stderr, exitCode } }.
  // Normalize to the flat shape expected by coding interview pages.
  if (payload?.run) {
    return {
      stdout: String(payload.run.stdout ?? ''),
      stderr: String(payload.run.stderr ?? ''),
      exitCode:
        typeof payload.run.exitCode === 'number'
          ? payload.run.exitCode
          : undefined,
    };
  }

  return {
    stdout: String(payload?.stdout ?? ''),
    stderr: String(payload?.stderr ?? payload?.error ?? ''),
    exitCode: typeof payload?.exitCode === 'number' ? payload.exitCode : undefined,
  };
}

export async function fetchCurrentUserProblemSubmissions() {
  const res = await authenticatedFetch('/problem-submissions/');
  const payload = await res.json();
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload.map((item: any) => {
    const rawProblemId = String(item?.problem_id ?? '');
    const parts = rawProblemId.split('-');
    const problemType = parts[0] || '';
    const problemId = parts.length > 1 ? parts[parts.length - 1] : '';
    const topic = parts.length > 2 ? parts.slice(1, -1).join('-') : '';

    return {
      ...item,
      problemType,
      topic,
      problemId,
    };
  });
}

export function getProblemSubmissionKey(
  problemType: string,
  topic: string,
  problemId: string | number
) {
  return `${problemType}-${topic}-${problemId}`;
}

export function findLatestProblemSubmission(submissions: any[], problemId: string) {
  return submissions
    .filter((submission: any) => String(submission?.problem_id ?? '') === problemId)
    .sort((a: any, b: any) => {
      const aTime = new Date(a?.submitted_at || a?.created_at || 0).getTime();
      const bTime = new Date(b?.submitted_at || b?.created_at || 0).getTime();
      return bTime - aTime;
    })[0] || null;
}

// Simple in-memory cached wrapper to avoid repeated sequential network calls
// across multiple components. Returns the same pending Promise to callers
// when a request is in-flight, and caches results for `CACHE_TTL_MS`.
const _problemSubmissionsCache: {
  promise?: Promise<any[]>
  data?: any[]
  ts?: number
} = {}

const CACHE_TTL_MS = 30 * 1000 // 30 seconds

export function fetchCurrentUserProblemSubmissionsCached(opts: { forceRefresh?: boolean } = {}) {
  const { forceRefresh = false } = opts
  const now = Date.now()

  if (!forceRefresh && _problemSubmissionsCache.data && (now - (_problemSubmissionsCache.ts || 0) < CACHE_TTL_MS)) {
    return Promise.resolve(_problemSubmissionsCache.data)
  }

  if (!forceRefresh && _problemSubmissionsCache.promise) {
    return _problemSubmissionsCache.promise
  }

  const p = (async () => {
    try {
      const data = await fetchCurrentUserProblemSubmissions()
      _problemSubmissionsCache.data = data
      _problemSubmissionsCache.ts = Date.now()
      return data
    } finally {
      // clear in-flight promise reference once settled
      _problemSubmissionsCache.promise = undefined
    }
  })()

  _problemSubmissionsCache.promise = p
  return p
}

export async function fetchCurrentUserInterviewStats() {
  const res = await authenticatedFetch('/user/stats/');
  return res.json();
}

export async function fetchCurrentUserInterviews() {
  const res = await authenticatedFetch('/interview/getall/');
  const payload = await res.json();
  const items = Array.isArray(payload) ? payload : payload?.interviews;

  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item: any) => ({
    id: String(item?.id ?? ''),
    name: item?.name ?? item?.title ?? 'Interview',
    createdAt: item?.createdAt ?? item?.created_at ?? new Date().toISOString(),
    role: item?.role ?? 'Candidate',
    difficultyLevel: item?.difficultyLevel ?? item?.difficulty_level ?? item?.difficulty ?? 'Medium',
    interviewType: item?.interviewType ?? item?.interview_type ?? 'Interview',
    createdBy:
      item?.createdBy && typeof item.createdBy === 'object'
        ? item.createdBy?.id ?? null
        : item?.createdBy ?? item?.user ?? null,
    isCompleted:
      typeof item?.isCompleted === 'boolean'
        ? item.isCompleted
        : typeof item?.is_completed === 'boolean'
        ? item.is_completed
        : null,
    feedBack: item?.feedBack ?? item?.feedback ?? null,
    totalScore: (() => {
      const raw = item?.totalScore ?? item?.total_score;
      if (raw === null || raw === undefined || raw === '') return null;
      const numeric = Number(raw);
      return Number.isFinite(numeric) ? numeric : null;
    })(),
    assignedToCurrentUser:
      typeof item?.assignedToCurrentUser === 'boolean'
        ? item.assignedToCurrentUser
        : false,
  }));
}

export async function createProblemSubmission(data: any) {
  const currentUser =
    (typeof window !== 'undefined'
      ? parseStoredUserValue(localStorage.getItem('user_data'))
      : null) || null;

  // Ensure we have a valid token before submitting
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('token') || localStorage.getItem('access_token')
    : null;
  
  if (!token) {
    throw new Error('Authentication required. Please log in again.');
  }

  const normalizedPayload =
    data?.problemType && data?.topic && data?.problemId !== undefined
      ? {
          user: currentUser?.id,
          problem_id: getProblemSubmissionKey(data.problemType, data.topic, data.problemId),
          problemType: data.problemType,
          topic: data.topic,
          code: data.code ?? '',
          language: data.language ?? 'python',
          status: data.status ?? 'submitted',
        }
      : data;

  console.log('[createProblemSubmission] Submitting:', {
    payload: normalizedPayload,
    hasToken: !!token,
    userId: currentUser?.id
  });

  const res = await authenticatedFetch('/problem-submissions/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(normalizedPayload),
  });
  
  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errorMsg = payload?.error || payload?.detail || payload?.message || 'Failed to save submission';
    console.error('[createProblemSubmission] Error:', { status: res.status, error: errorMsg });
    throw new Error(errorMsg);
  }

  // Notify any listeners (UI) that a new submission was created so they can refresh
  try {
    _problemSubmissionsCache.data = undefined;
    _problemSubmissionsCache.ts = undefined;
    if (typeof window !== 'undefined' && window?.CustomEvent) {
      window.dispatchEvent(new CustomEvent('problemSubmission:created', { detail: payload }));
    }
  } catch (e) {
    // non-fatal
  }

  return payload;
}

export async function fetchProblemSubmissions(problemId?: string) {
  const url = problemId ? `/problem-submissions/?problem=${problemId}` : '/problem-submissions/';
  const res = await authenticatedFetch(url);
  return res.json();
}

async function parseApiBody(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function createApiError(payload: any, status: number) {
  const error: Error & { response?: { data: any; status: number } } = new Error(
    payload?.error || payload?.detail || 'Request failed'
  );
  error.response = {
    data: payload,
    status,
  };
  return error;
}

// Admin Announcements
export const fetchAdminAnnouncements = async (page: number = 1, type: "sent" | "received" = "sent") => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/admin/announcements/?page=${page}&type=${type}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Failed to fetch announcements");
  return response.json();
};

export const createAdminAnnouncement = async (payload: { title: string; message: string; target_roles: string[]; priority: string; expires_at?: string; branch_name?: string; is_global: boolean; }) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/admin/announcements/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("Failed to create announcement");
  return response.json();
};

export const deleteAdminAnnouncement = async (id: number) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/admin/announcements/${id}/`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Failed to delete announcement");
  return response;
};

export const markAdminAnnouncementsRead = async (id?: number) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/admin/announcements/mark-read/`, {
    method: "POST",
    headers: { 
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: id ? JSON.stringify({ id }) : undefined
  });
  if (!response.ok) throw new Error("Failed to mark announcements as read");
  return response.json();
};

export const fetchAdminBranches = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/admin/branches/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error("Failed to fetch branches");
  return response.json();
};
