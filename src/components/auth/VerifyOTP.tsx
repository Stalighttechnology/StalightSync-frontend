import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { API } from '@/lib/api'

const VerifyOTP = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [resendPending, setResendPending] = useState(false)

  const isForced = location.state?.isForced || false
  const otpAlreadySent = location.state?.otpAlreadySent || false
  const forcedMessage = location.state?.message || ''

  useEffect(() => {
    const stateEmail = location.state?.email
    if (stateEmail) {
      setEmail(stateEmail)
      if (isForced && !otpAlreadySent) {
        // Automatically request OTP for forced reset if login didn't already send one
        handleResendOTP(stateEmail)
      }
    } else if (!isForced) {
      // If not forced and no email, go back to forgot-password
      navigate('/forgot-password')
    }
  }, [location.state])

  const handleResendOTP = async (targetEmail: string = email) => {
    if (!targetEmail) return
    setResendPending(true)
    setError('')
    try {
      await API.post('/auth/forgot-password/request-otp/', { email: targetEmail })
      setMessage('A new verification code has been sent to your email.')
    } catch (err: any) {
      setError('Failed to resend code. Please try again.')
    } finally {
      setResendPending(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit code.')
      return
    }

    setPending(true)
    setError('')

    try {
      await API.post('/auth/verify-otp/', { email, otp })
      navigate('/reset-password', { state: { email, otp } })
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Invalid or expired code.')
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="bg-[#F5F6FA] flex items-center gap-6 flex-col justify-center min-h-screen px-4 py-6">
      <section className="flex flex-col gap-4 items-center justify-center w-full max-w-md text-center">
        <Link to="/">
          <h3 className="text-3xl hover:shadow-md hover:scale-[1.02] border border-gray-200 rounded-xl px-6 py-3 font-semibold flex items-center bg-white transition-all duration-200 mb-4">
            <span className="font-bold text-4xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">Stalight Sync</span>
          </h3>
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">Verify Your Email</h2>
        <p className="text-sm text-gray-500 max-w-sm">
          {forcedMessage || `We've sent a 6-digit verification code to ${email || 'your email'}.`}
        </p>
      </section>

      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <section className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700 text-center mb-2" htmlFor="otp">
                Enter 6-digit code
              </label>
              <div className="flex justify-center">
                <input
                  type="text"
                  id="otp"
                  maxLength={6}
                  placeholder="000000"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-40 text-center text-3xl tracking-[0.5em] font-bold rounded-md border border-gray-200 bg-white py-3 px-3 text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200"
                />
              </div>
            </section>

            {error && <p className="text-sm text-red-600 bg-red-50 py-2 px-3 rounded-md text-center">{error}</p>}
            {message && <p className="text-sm text-green-700 bg-green-50 py-2 px-3 rounded-md text-center">{message}</p>}

            <button
              type="submit"
              disabled={pending || otp.length !== 6}
              className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white py-2.5 text-sm font-semibold rounded-md hover:shadow-md hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pending ? 'Verifying...' : 'Verify Code'}
            </button>
          </form>

          <div className="text-center mt-8">
            <p className="text-sm text-gray-600">
              Didn't receive the code?{' '}
              <button
                type="button"
                onClick={() => handleResendOTP()}
                disabled={resendPending}
                className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6] transition-colors duration-200 disabled:opacity-50"
              >
                {resendPending ? 'Sending...' : 'Resend Code'}
              </button>
            </p>
            <Link to="/login" className="inline-block mt-4 text-xs font-medium text-gray-400 hover:text-gray-600 transition-colors duration-200 underline">
              Cancel and go back
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default VerifyOTP
