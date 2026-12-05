import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
} from 'react'
import { clearStoredAuth, isTokenExpired, refreshAccessToken } from '@/lib/api'

export type AuthRole = 'student' | 'admin' | 'batch_admin' | 'company'

export type AuthUser = {
  id?: string | number
  role?: AuthRole | string
  email?: string
  name?: string
  first_name?: string   
  last_name?: string    
  image?: string
  needs_password_change?: boolean
}

type LoginResponse = {
  access: string
  refresh?: string
  user: AuthUser
  session_id?: string | null
  requires_password_change?: boolean
}

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  role: string | null
  isAuthenticated: boolean
  isReady: boolean
  requiresPasswordChange: boolean
  signIn: (payload: LoginResponse) => void
  signOut: () => void
  refreshAuth: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const readStoredUser = () => {
  if (typeof window === 'undefined') {
    return null
  }

  const rawUser = localStorage.getItem('user_data')
  if (!rawUser) {
    return null
  }

  try {
    return JSON.parse(rawUser) as AuthUser
  } catch (error) {
    console.error('Error parsing stored user data:', error)
    return null
  }
}

const readStoredAuth = () => {
  if (typeof window === 'undefined') {
    return {
      token: null,
      role: null,
      user: null,
      requiresPasswordChange: false,
    }
  }

  return {
    token: localStorage.getItem('token') || localStorage.getItem('access_token'),
    role: localStorage.getItem('role'),
    user: readStoredUser(),
    requiresPasswordChange: localStorage.getItem('requires_password_change') === 'true',
  }
}

export const getDefaultRedirectPath = (role: string | null | undefined) => {
  if (role === 'admin') {
    return '/admin/dashboard'
  }

  if (role === 'batch_admin') {
    return '/batch-admin/dashboard'
  }

  if (role === 'company') {
    return '/company/jobs'
  }

  return '/dashboard'   // optional (better than generic /dashboard)
}

export const persistAuth = ({ access, user, session_id, requires_password_change }: LoginResponse) => {
  localStorage.setItem('token', access)
  localStorage.setItem('access_token', access)

  localStorage.removeItem('refresh_token')
  localStorage.removeItem('refresh')

  if (session_id) {
    localStorage.setItem('session_id', String(session_id))
  }

  localStorage.setItem('role', String(user?.role ?? 'student'))
  localStorage.setItem('user_data', JSON.stringify(user))
  
  const requiresReset = requires_password_change || user?.needs_password_change || false
  localStorage.setItem('requires_password_change', String(requiresReset))

  if (user?.id !== undefined && user?.id !== null) {
    localStorage.setItem('user_id', String(user.id))
  } else {
    localStorage.removeItem('user_id')
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState(() => ({
    ...readStoredAuth(),
    isReady: typeof window === 'undefined',
  }))

  const refreshAuth = () => {
    setAuthState({
      ...readStoredAuth(),
      isReady: true,
    })
  }

  const didInit = useRef(false)

  useEffect(() => {
    if (didInit.current) return
    didInit.current = true

    const initAuth = async () => {
      try {
        await refreshAccessToken()
      } catch (e) {
        console.warn('Silent auth on load failed', e)
        const stored = readStoredAuth()
        if (stored.token && isTokenExpired(stored.token)) {
          await clearStoredAuth()
        }
      } finally {
        refreshAuth()
      }
    }
    
    initAuth()

    const handleStorageChange = () => refreshAuth()
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('user_data_updated', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('user_data_updated', handleStorageChange)
    }
  }, [])

  // ─── Proactive periodic refresh (every 14 min, access tokens expire at 15) ──
  useEffect(() => {
    if (!authState.token) return

    const interval = setInterval(async () => {
      try {
        await refreshAccessToken()
        refreshAuth()
      } catch (e) {
        console.warn('Proactive token refresh failed', e)
        await clearStoredAuth()
        refreshAuth()
        window.location.href = '/'
      }
    }, 14 * 60 * 1000)

    return () => clearInterval(interval)
  }, [authState.token])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: authState.user,
      token: authState.token,
      role: authState.role,
      isAuthenticated: Boolean(authState.token),
      isReady: authState.isReady,
      requiresPasswordChange: authState.requiresPasswordChange,
      signIn: (payload) => {
        persistAuth(payload)
        refreshAuth()
      },
      signOut: () => {
        clearStoredAuth()
        refreshAuth()
      },
      refreshAuth,
    }),
    [authState]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
