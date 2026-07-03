import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API } from '@/lib/api'

const ForgotPassword = () => {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPending(true)
    setError('')
    setMessage('')

    try {
      await API.post('/auth/forgot-password/request-otp/', { email })

      setMessage('Verification code has been sent to your email.')

      setTimeout(() => {
        navigate('/verify-otp', {
          state: { email },
        })
      }, 2000)
    } catch (err: any) {
      setError(
        err?.response?.data?.error || 'Failed to send OTP. Please try again.'
      )
    } finally {
      setPending(false)
    }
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

        {/* LEFT SIDE */}
        <section className="relative hidden md:flex md:w-1/2 h-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#8B7CF7] via-[#7C3AED] to-[#6D28D9]">
          
          {/* Decorative Shapes */}
          <div className="absolute right-[-150px] top-[-150px] h-[400px] w-[400px] rounded-full bg-white/10 pointer-events-none"></div>
          <div className="absolute bottom-[-150px] left-[-100px] h-[400px] w-[400px] rounded-full bg-white/5 pointer-events-none"></div>

          {/* Illustration Container */}
          <div className="relative z-10 w-full max-w-[85%] h-full flex items-center justify-center p-6">
            <img
              src="/forgotphoto.png"
              alt="Forgot Password Illustration"
              className="w-full max-h-full object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.25)]"
            />
          </div>

        </section>

        {/* RIGHT SIDE - Scrollable container but defaults to center */}
        <section className="relative flex w-full md:w-1/2 flex-col bg-[#FCFAFF] overflow-hidden">
          
          {/* Soft Shape */}
          <div className="absolute right-[-80px] top-[-80px] h-[200px] w-[200px] rounded-full bg-[#7C3AED]/5 pointer-events-none"></div>

          {/* m-auto & shrink-0 strictly centers content but allows safe scrolling without clipping */}
          <div className="relative z-10 w-full max-w-[440px] m-auto p-6 sm:p-10 shrink-0">

            {/* Mobile Image */}
            <div className="mb-6 hidden justify-center md:hidden">
              <img
                src="/forgotphoto.png"
                alt="Forgot Password Illustration"
                className="w-[180px] sm:w-[220px] object-contain"
              />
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
            <div className="mb-6 text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                Forgot Password
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-gray-500 leading-relaxed">
                Enter your registered email address and we’ll send you a verification code.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              
              {/* Email */}
              <div>
                <label className="mb-1.5 block text-xs sm:text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-gray-900 shadow-sm outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs sm:text-sm text-red-600 font-medium text-center">
                  {error}
                </div>
              )}

              {/* Success Message */}
              {message && (
                <div className="rounded-xl border border-green-200 bg-green-50/80 px-4 py-3 text-xs sm:text-sm text-green-700 font-medium text-center">
                  {message}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={pending}
                className="w-full mt-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-3 text-sm sm:text-base font-semibold text-white shadow-[0_8px_25px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_12px_30px_rgba(124,58,237,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pending ? 'Sending Code...' : 'Send Verification Code'}
              </button>

              {/* Footer Links */}
              <p className="pt-4 text-center text-xs sm:text-sm text-gray-600">
                Remember your password?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6] transition-colors duration-300"
                >
                  Back to Login
                </Link>
              </p>

            </form>
          </div>
        </section>
      </div>
    </main>
  )
}

export default ForgotPassword