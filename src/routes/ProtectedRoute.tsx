import React, { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getDefaultRedirectPath, useAuth } from '@/context/AuthContext'

interface ProtectedRouteProps {
  allowedRole: 'student' | 'admin' | 'batch_admin' | 'company'
  children: ReactNode
}

const ProtectedRoute = ({ allowedRole, children }: ProtectedRouteProps) => {
  const location = useLocation()
  const { isAuthenticated, isReady, role, requiresPasswordChange, user } = useAuth()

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

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role !== allowedRole) {
    const fallbackPath = getDefaultRedirectPath(role)
    if (fallbackPath === location.pathname) {
      return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }
    return <Navigate to={fallbackPath} replace />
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
    </>
  )
}


export default ProtectedRoute
