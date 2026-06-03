import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API } from '@/lib/api'

const ForgotPassword = () => {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')

  const [pending, setPending] = useState(false)

  const [message, setMessage] = useState('')

  const [error, setError] = useState('')

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault()

    setPending(true)

    setError('')

    setMessage('')

    try {
      await API.post(
        '/auth/forgot-password/request-otp/',
        { email }
      )

      setMessage(
        'Verification code has been sent to your email.'
      )

      setTimeout(() => {
        navigate('/verify-otp', {
          state: { email },
        })
      }, 2000)
    } catch (err: any) {
      setError(
        err?.response?.data?.error ||
          'Failed to send OTP. Please try again.'
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7F4FF]">

      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">

        {/* Blur Effects */}
        <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-[#7C3AED]/10 blur-3xl"></div>

        <div className="absolute bottom-[-120px] right-[-120px] h-[320px] w-[320px] rounded-full bg-[#8B5CF6]/10 blur-3xl"></div>

      </div>

      {/* Main Layout */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4 lg:p-8">

        {/* Main Card */}
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[40px] bg-white shadow-[0_25px_80px_rgba(124,58,237,0.12)] lg:grid-cols-2">

          {/* LEFT SIDE */}
          <section className="relative hidden min-h-[720px] overflow-hidden bg-gradient-to-br from-[#8B7CF7] via-[#7C3AED] to-[#6D28D9] lg:flex items-center justify-center">

            {/* Shapes */}
            <div className="absolute right-[-180px] top-[-180px] h-[500px] w-[500px] rounded-full bg-white/10"></div>

            <div className="absolute bottom-[-220px] left-[-120px] h-[500px] w-[500px] rounded-full bg-white/5"></div>

            {/* Illustration */}
            <img
              src="/forgotphoto.png"
              alt="Forgot Password Illustration"
              className="relative z-10 w-[90%] max-w-[500px] object-contain drop-shadow-[0_25px_60px_rgba(0,0,0,0.25)]"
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
                  src="/forgotphoto.png"
                  alt="Forgot Password Illustration"
                  className="w-[240px] object-contain"
                />

              </div>

              {/* Logo */}
              <div className="flex justify-center">

                <div className="rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] px-8 py-3 shadow-[0_10px_30px_rgba(124,58,237,0.28)]">

                  <h1 className="text-3xl font-black text-white">
                    Stalight Sync
                  </h1>

                </div>
              </div>

              {/* Heading */}
              <div className="mt-10 text-center">

                <h2 className="text-4xl font-black text-gray-900">
                  Forgot Password
                </h2>

                <p className="mt-3 text-gray-500 leading-7">
                  Enter your registered email address
                  and we’ll send you a verification code.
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
                    placeholder="Enter your email"
                    required
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-gray-900 shadow-sm outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                  />

                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                {/* Success */}
                {message && (
                  <div className="rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {message}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={pending}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-4 font-semibold text-white shadow-[0_12px_35px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_18px_45px_rgba(124,58,237,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {pending
                    ? 'Sending Verification Code...'
                    : 'Send Verification Code'}
                </button>

                {/* Footer */}
                <p className="pt-4 text-center text-sm text-gray-600">

                  Remember your password?{' '}

                  <Link
                    to="/login"
                    className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6]"
                  >
                    Back to Login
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

export default ForgotPassword