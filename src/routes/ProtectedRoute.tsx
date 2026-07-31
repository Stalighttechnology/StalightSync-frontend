import React, { ReactNode, useState, useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getDefaultRedirectPath, useAuth } from '@/context/AuthContext'
import { Monitor } from 'lucide-react'

interface ProtectedRouteProps {
  allowedRole: 'student' | 'admin' | 'batch_admin' | 'company'
  children: ReactNode
}

const ProtectedRoute = ({ allowedRole, children }: ProtectedRouteProps) => {
  const location = useLocation()
  const { isAuthenticated, isReady, role, requiresPasswordChange, user } = useAuth()
  const [isMobileDevice, setIsMobileDevice] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobileDevice(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  if (!isReady) return null

  if (isAuthenticated && requiresPasswordChange) {
    return (
      <Navigate 
        to="/verify-otp" 
        replace 
        state={{ 
          email: user?.email, 
          isForced: true,
          message: 'For security, you must verify your email and change your password before continuing.'
        }} 
      />
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role !== allowedRole) {
    return <Navigate to={getDefaultRedirectPath(role)} replace />
  }

  const isExternalCandidate = (user as any)?.batch_name === 'External Candidates' || (user as any)?.batch?.name === 'External Candidates' || (user as any)?.batchId === 'External Candidates';
  if (isExternalCandidate) {
    const isAccessingInterview = location.pathname.startsWith('/interview/');
    if (!isAccessingInterview) {
      return <Navigate to="/interview/completed" replace />
    }
  }

  return (
    <>
      {children}
      {isMobileDevice && (
        <>
          {/* Dim/blur layer over background (under header) */}
          <div className="fixed inset-0 z-[39] bg-slate-900/60 dark:bg-black/80 backdrop-blur-md transition-all duration-500 animate-in fade-in" />
          
          {/* Pointer click interceptor overlay over everything (including header at z-40) */}
          <div className="fixed inset-0 z-[49] bg-transparent cursor-not-allowed" />

          {/* Centered non-dismissible modal dialog */}
          <div className="fixed inset-0 z-[50] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-3xl max-w-sm w-full p-6 text-center space-y-6 transform scale-100 transition-all duration-300 animate-in zoom-in-95">
              {/* Desktop Illustration */}
              <div className="mx-auto w-20 h-20 rounded-2xl bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center text-purple-600 border border-purple-100/20 shadow-inner animate-pulse">
                <Monitor className="w-10 h-10" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-extrabold text-slate-850 dark:text-white tracking-tight">
                  Desktop Access Required
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  This platform is optimized for tablet and desktop devices. Please continue on a larger screen for the best experience.
                </p>
              </div>

              <button 
                className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold h-11 rounded-xl shadow-md shadow-purple-500/10 transition-all duration-200"
                onClick={() => {
                  alert("Please log in from a laptop, desktop, or tablet to access the platform.");
                }}
              >
                OK
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default ProtectedRoute
