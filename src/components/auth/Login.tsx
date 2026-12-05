import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useAuth, getDefaultRedirectPath } from '@/context/AuthContext'

const AuthIllustration = lazy(() => import('./AuthIllustration'))

const API_BASE =
  (import.meta as any)?.env?.VITE_API_URL ||
  'http://localhost:8001/api'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, isAuthenticated, isReady, role } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  useEffect(() => {
    const prefillEmail = location.state?.prefillEmail
    if (prefillEmail) {
      setFormData((prev) => ({
        ...prev,
        email: prefillEmail,
      }))
    }
  }, [location.state])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()
    setPending(true)
    setError(null)

    try {
      const res = await fetch(`${API_BASE}/auth/login/`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (
          res.status === 403 &&
          (data.requires_password_change ||
            (typeof data.error === 'string' &&
              data.error.toLowerCase().includes('password change required')))
        ) {
          navigate('/verify-otp', {
            state: {
              email: data.email || formData.email.trim(),
              isForced: true,
              otpAlreadySent: true,
              message: data.error,
            },
          })
          return
        }
        throw new Error(data.error || 'Invalid email or password')
      }

      signIn(data)

      const redirect = getDefaultRedirectPath(data.user?.role)
      navigate(redirect)
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setPending(false)
    }
  }

  if (!isReady) {
    return (
      <main className="relative h-[100dvh] w-full flex items-center justify-center bg-[#F7F4FF]">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
          <p className="mt-4 text-sm text-purple-600 font-medium">Authenticating...</p>
        </div>
      </main>
    )
  }

  if (isAuthenticated && role && ['student', 'admin', 'batch_admin', 'company'].includes(role)) {
    return <Navigate to={getDefaultRedirectPath(role)} replace />
  }

  return (
    <main className="relative h-[100dvh] w-full flex items-center justify-center bg-[#F7F4FF] p-4 sm:p-6 lg:p-8 overflow-hidden">

      {/* Background Blur Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute left-[-10%] top-[-10%] h-[450px] w-[450px] rounded-full bg-[#7C3AED]/12 blur-3xl"></div>
        <div className="absolute bottom-[-10%] right-[-10%] h-[450px] w-[450px] rounded-full bg-[#8B5CF6]/12 blur-3xl"></div>
        <div className="absolute left-[35%] top-[25%] h-[350px] w-[350px] rounded-full bg-[#EC4899]/8 blur-3xl"></div>
      </div>

      {/* Main Split Card */}
      <div className="relative z-10 flex w-full max-w-md md:max-w-4xl lg:max-w-6xl flex-col md:flex-row rounded-[24px] lg:rounded-[32px] bg-white border border-purple-100/40 shadow-[0_25px_80px_rgba(124,58,237,0.12)] overflow-hidden h-auto md:h-[calc(100dvh-48px)] lg:h-[calc(100dvh-64px)] lg:max-h-[720px]">

        {/* LEFT SIDE: Illustration */}
        <section className="relative hidden md:flex md:w-1/2 h-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#8B7CF7] via-[#7C3AED] to-[#6D28D9]">
          {/* Decorative Shapes */}
          <div className="absolute right-[-150px] top-[-150px] h-[400px] w-[400px] rounded-full bg-white/10"></div>
          <div className="absolute bottom-[-150px] left-[-100px] h-[400px] w-[400px] rounded-full bg-white/5"></div>

          {/* Illustration Container */}
          <div className="relative z-10 w-full max-w-md p-8">
            <Suspense fallback={<div className="w-[400px] h-[400px] bg-white/5 animate-pulse rounded-full" />}>
              <AuthIllustration />
            </Suspense>
          </div>
        </section>

        {/* RIGHT SIDE: Form */}
        <section className="relative flex w-full md:w-1/2 flex-col bg-[#FCFAFF] overflow-hidden">
          {/* Soft Shape */}
          <div className="absolute right-[-80px] top-[-80px] h-[200px] w-[200px] rounded-full bg-[#7C3AED]/5 pointer-events-none"></div>

          {/* Form Container */}
          <div className="relative z-10 w-full max-w-[380px] m-auto px-6 py-8 sm:px-10 lg:px-12 shrink-0">

            {/* Mobile Image */}
            <div className="mb-4 hidden justify-center md:hidden">
              <div className="w-[160px] h-[160px]">
                <Suspense fallback={<div className="w-[160px] h-[160px] bg-slate-100 animate-pulse rounded-full" />}>
                  <AuthIllustration />
                </Suspense>
              </div>
            </div>

            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] px-6 py-2 shadow-[0_8px_20px_rgba(124,58,237,0.25)]">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Stalight Sync
                </h1>
              </div>
            </div>

            {/* Heading */}
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                Welcome Back
              </h2>
              <p className="mt-1.5 text-gray-500 text-sm">
                Sign in to continue
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-xs sm:text-sm font-semibold text-gray-700">
                  USN or Email
                </label>
                <input
                  type="text"
                  name="email"
                  placeholder="Enter your USN or Email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 sm:py-3 text-sm text-gray-900 shadow-sm outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-xs sm:text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 sm:py-3 pr-12 text-sm text-gray-900 shadow-sm outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-300 hover:text-[#7C3AED]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs sm:text-sm font-medium text-[#7C3AED] transition-colors duration-300 hover:text-[#8B5CF6]"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Error message */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs sm:text-sm text-red-600 shadow-sm backdrop-blur-sm">
                  <p className="font-semibold">{error}</p>

                  {error.includes('not purchased Stalight Sync') && (
                    <div className="mt-2.5 border-t border-red-200/60 pt-2.5">
                      <Link
                        to="/signup"
                        className="inline-flex items-center rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700 transition-colors hover:bg-red-200"
                      >
                        Enable Sync for your Organization
                        <span className="ml-1 text-sm leading-none">→</span>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={pending}
                className="w-full mt-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-3 text-sm sm:text-base font-semibold text-white shadow-[0_8px_25px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_12px_30px_rgba(124,58,237,0.38)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {pending ? 'Signing In...' : 'Sign In'}
              </button>

              {/* Footer */}
              <p className="pt-2 text-center text-xs sm:text-sm text-gray-600">
                Don&apos;t have an account?{' '}
                <Link
                  to="/signup"
                  className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6]"
                >
                  Sign Up
                </Link>
              </p>

            </form>
          </div>
        </section>
      </div>
    </main>
  )
}

export default Login