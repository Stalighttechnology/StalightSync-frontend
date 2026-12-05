export const API_URL = (import.meta as any)?.env?.VITE_API_URL || "http://localhost:8001/api";

const pendingRequests = new Map<string, Promise<Response>>();

let refreshPromise: Promise<any> | null = null;

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
  const refreshUrl = `${apiBaseUrl.replace(/\/+$/, '')}/auth/refresh/`;

  refreshPromise = fetch(refreshUrl, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  })
    .then(async (res) => {
      if (!res.ok) throw new Error('Refresh failed');
      const data = await res.json().catch(() => null);
      const newAccess = data?.access || data?.access_token || data?.token || null;

      if (newAccess && typeof window !== 'undefined') {
        localStorage.setItem('access_token', String(newAccess));
        localStorage.setItem('token', String(newAccess));
        if (!localStorage.getItem('role')) {
          try {
            const payloadPart = String(newAccess).split('.')[1];
            if (payloadPart) {
              const rawBase64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
              const base64 = rawBase64.padEnd(rawBase64.length + ((4 - (rawBase64.length % 4)) % 4), '=');
              const parsed = JSON.parse(atob(base64));
              if (parsed?.role) {
                localStorage.setItem('role', String(parsed.role));
              }
            }
          } catch {}
        }
      }
      return data;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return true;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const { exp } = JSON.parse(jsonPayload);
    // Expiring within 60 seconds
    return Date.now() >= exp * 1000 - 60000;
  } catch {
    return true;
  }
}

export async function authenticatedFetch(url: string, options: RequestInit = {}) {
  const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
  let storedToken =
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
  let accessToken = storedToken || cookieToken;

  if (accessToken && isTokenExpired(accessToken) && !(options as any)?._retry) {
    try {
      console.log('[authenticatedFetch] Access token expired or expiring soon, refreshing before request...');
      await refreshAccessToken();
      accessToken = typeof window !== 'undefined'
        ? localStorage.getItem('token') || localStorage.getItem('access_token')
        : accessToken;
    } catch (e) {
      console.warn('[authenticatedFetch] Pre-request token refresh failed', e);
    }
  }

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (options.body instanceof FormData) {
    const fd = options.body as FormData;
    const cloned = new FormData();
    fd.forEach((value, key) => {
      cloned.append(key, value);
    });
    (options as any).__originalFormData = cloned;
  } else {
    headers['Content-Type'] = 'application/json';
  }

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
    console.warn('Failed to parse stored user_data for org header', e);
  }

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
    console.log('[authenticatedFetch] Authorization header added');
  } else {
    console.warn('[authenticatedFetch] No access token found in localStorage or cookies - request may fail with 401');
  }

  if (typeof window !== 'undefined') {
    const sessionId = localStorage.getItem('session_id');
    if (sessionId && !headers['X-Session-Id']) {
      headers['X-Session-Id'] = sessionId;
    }
  }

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

  pendingRequests.set(dedupeKey, fetchPromise);
  fetchPromise.finally(() => pendingRequests.delete(dedupeKey));

  const res = await fetchPromise;
  console.log(`[authenticatedFetch] Response status: ${res.status} ${res.statusText}`);

  if (res.status === 401 && !(options as any)?._retry) {
    const errPayload = await res.clone().json().catch(() => null);
    if (errPayload?.session_revoked) {
      await clearStoredAuth();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return res;
    }

    try {
      console.log('[authenticatedFetch] Attempting token refresh');
      await refreshAccessToken();

      const retryOptions = { ...(options || {}), _retry: true } as any;
      retryOptions.headers = { ...headers };
      const storedTokenAfterRefresh = typeof window !== 'undefined' ? (localStorage.getItem('access_token') || localStorage.getItem('token')) : null;
      if (storedTokenAfterRefresh) {
        retryOptions.headers.Authorization = `Bearer ${storedTokenAfterRefresh}`;
      }

      if ((options as any).__originalFormData) {
        retryOptions.body = (options as any).__originalFormData;
      } else {
        retryOptions.body = options.body;
      }

      console.log('[authenticatedFetch] Retrying original request with new token');
      const retryRes = await fetch(fullUrl, {
        ...retryOptions,
        credentials: 'include',
        headers: retryOptions.headers,
      });

      console.log(`[authenticatedFetch] Retry response status: ${retryRes.status} ${retryRes.statusText}`);
      return retryRes;
    } catch (e) {
      console.error('[authenticatedFetch] Token refresh failed', e);
    }

    try {
      clearStoredAuth();
    } catch (e) {}
  }

  return res;
}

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
  }

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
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

  if (rawUser) {
    try {
      const parsedUser = parseStoredUserValue(rawUser);
      if (parsedUser?.id) {
        return parsedUser;
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
    }
  }

  const hasToken =
    (typeof window !== 'undefined' &&
      Boolean(localStorage.getItem('token') || localStorage.getItem('access_token'))) ||
    (typeof document !== 'undefined' &&
      document.cookie.split('; ').some((row) => row.startsWith('access_token=')));

  if (!hasToken) {
    return null;
  }

  try {
    const res = await authenticatedFetch('/auth/me/');
    if (!res.ok) {
      return null;
    }
    const userData = await res.json();
    if (userData?.id && typeof window !== 'undefined') {
      localStorage.setItem('user_data', JSON.stringify(userData));
      localStorage.setItem('user_id', String(userData.id));
      if (userData.role) {
        localStorage.setItem('role', String(userData.role));
      }
      window.dispatchEvent(new Event('user_data_updated'));
    }
    return userData?.id ? userData : null;
  } catch (error) {
    console.error('Error fetching current user:', error);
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

export function clearStoredAuth(): Promise<void> {
  let sessionId: string | null = null;
  if (typeof window !== 'undefined') {
    sessionId = localStorage.getItem('session_id');
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('session_id');
    localStorage.removeItem('role');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_data');
    localStorage.removeItem('requires_password_change');
    window.dispatchEvent(new Event('user_data_updated'));
  }

  document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'user_data=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  
  try {
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
    const headers: Record<string, string> = {};
    if (sessionId) {
      headers['X-Session-Id'] = sessionId;
    }
    return fetch(`${apiBaseUrl.replace(/\/+$/, '')}/auth/logout/`, {
      method: 'POST',
      credentials: 'include',
      headers,
      keepalive: true,
    }).then(() => undefined).catch(() => undefined);
  } catch (e) {
    return Promise.resolve();
  }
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

const _problemSubmissionsCache: {
  promise?: Promise<any[]>
  data?: any[]
  ts?: number
} = {}

const CACHE_TTL_MS = 30 * 1000;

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
    throw new Error(errorMsg);
  }

  try {
    _problemSubmissionsCache.data = undefined;
    _problemSubmissionsCache.ts = undefined;
    if (typeof window !== 'undefined' && window?.CustomEvent) {
      window.dispatchEvent(new CustomEvent('problemSubmission:created', { detail: payload }));
    }
  } catch (e) {}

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
  const response = await apiFetch(`/admin/announcements/?page=${page}&type=${type}`);
  if (!response.ok) throw new Error("Failed to fetch announcements");
  return response.json();
};

export const createAdminAnnouncement = async (payload: { title: string; message: string; target_roles: string[]; priority: string; expires_at?: string; branch_name?: string; is_global: boolean; }) => {
  const response = await apiFetch('/admin/announcements/', {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errPayload = await response.json().catch(() => null);
    throw new Error(errPayload?.error || "Failed to create announcement");
  }
  return response.json();
};

export const deleteAdminAnnouncement = async (id: number) => {
  const response = await apiFetch(`/admin/announcements/${id}/`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete announcement");
  return response;
};

export const markAdminAnnouncementsRead = async (id?: number) => {
  const response = await apiFetch('/admin/announcements/mark-read/', {
    method: "POST",
    body: id ? JSON.stringify({ id }) : undefined
  });
  if (!response.ok) throw new Error("Failed to mark announcements as read");
  return response.json();
};

export const fetchAdminBranches = async () => {
  const response = await apiFetch('/admin/branches/');
  if (!response.ok) throw new Error("Failed to fetch branches");
  return response.json();
};
