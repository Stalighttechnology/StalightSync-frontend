import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth, getDefaultRedirectPath } from '@/context/AuthContext'

const API_BASE =
  (import.meta as any)?.env?.VITE_API_URL ||
  'http://localhost:8001/api'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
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
        throw new Error(data.error || 'Invalid email or password')
      }

      // data contains: access, refresh, user, requires_password_change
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

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7F4FF]">

      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">

        {/* Blur */}
        <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-[#7C3AED]/10 blur-3xl"></div>

        <div className="absolute bottom-[-120px] right-[-120px] h-[320px] w-[320px] rounded-full bg-[#8B5CF6]/10 blur-3xl"></div>

      </div>

      {/* Main Layout */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4 lg:p-8">

        {/* Main Split Card */}
        <div className="grid w-full max-w-7xl overflow-hidden rounded-[40px] bg-white shadow-[0_25px_80px_rgba(124,58,237,0.12)] lg:grid-cols-2">

          {/* LEFT SIDE */}
          <section className="relative hidden min-h-[760px] overflow-hidden bg-gradient-to-br from-[#8B7CF7] via-[#7C3AED] to-[#6D28D9] lg:flex items-center justify-center">

            {/* Shapes */}
            <div className="absolute right-[-180px] top-[-180px] h-[500px] w-[500px] rounded-full bg-white/10"></div>

            <div className="absolute bottom-[-220px] left-[-120px] h-[500px] w-[500px] rounded-full bg-white/5"></div>

            {/* Floating Image */}
            <img
             // src="/loginicon1.png"
              //alt="Login Illustration"
              className="relative z-10 w-[78%] max-w-[520px] object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.25)]"
            />

          </section>

          {/* RIGHT SIDE */}
          <section className="relative flex items-center justify-center bg-[#FCFAFF] px-6 py-12 sm:px-10 lg:px-14">

            {/* Soft Shape */}
            <div className="absolute right-[-100px] top-[-100px] h-[250px] w-[250px] rounded-full bg-[#7C3AED]/5"></div>

            {/* Form Container */}
            <div className="relative z-10 w-full max-w-md">

              {/* Mobile Image */}
              <div className="mb-8 flex justify-center lg:hidden">

                <img
                 // src="/loginicon2.png"
                  //alt="Mobile Illustration"
                 // className="w-[240px] object-contain"
                />

              </div>

              {/* Logo */}
              <div className="flex justify-center">

                <div className="rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] px-8 py-3 shadow-[0_10px_30px_rgba(124,58,237,0.28)]">

                  <h1 className="text-3xl font-black text-white">
                    NeuroSync
                  </h1>

                </div>
              </div>

              {/* Heading */}
              <div className="mt-10 text-center">

                <h2 className="text-4xl font-black text-gray-900">
                  Welcome Back
                </h2>

                <p className="mt-3 text-gray-500">
                  Sign in to continue
                </p>

              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                className="mt-10 space-y-6"
              >

                {/* Email */}
                <div>

                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-gray-900 shadow-sm outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                  />

                </div>

                {/* Password */}
                <div>

                  <label className="mb-2 block text-sm font-semibold text-gray-700">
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
                      className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 pr-12 text-gray-900 shadow-sm outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-300 hover:text-[#7C3AED]"
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>

                  </div>
                </div>

                {/* Forgot Password */}
                <div className="flex justify-end">

                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium text-[#7C3AED] transition-colors duration-300 hover:text-[#8B5CF6]"
                  >
                    Forgot Password?
                  </Link>

                </div>

                {/* Error message */}
                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50/80 px-5 py-4 text-sm text-red-600 shadow-sm backdrop-blur-sm">
                    <p className="font-semibold">{error}</p>
                    
                    {error.includes('not purchased Stalight Sync') && (
                      <div className="mt-4 border-t border-red-200/60 pt-3">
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

                {/* Sign In */}
                <button
                  type="submit"
                  disabled={pending}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-4 font-semibold text-white shadow-[0_12px_35px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_18px_45px_rgba(124,58,237,0.38)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {pending ? 'Signing In...' : 'Sign In'}
                </button>

                {/* Footer */}
                <p className="pt-4 text-center text-sm text-gray-600">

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
      </div>
    </main>
  )
}

export default Login