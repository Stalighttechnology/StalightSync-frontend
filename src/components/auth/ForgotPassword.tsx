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
        navigate('/verify-otp', { state: { email } })
      }, 2000)
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to send OTP. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="bg-[#F5F6FA] flex items-center gap-6 flex-col justify-center min-h-screen px-4 py-6">
      <section className="flex flex-col gap-4 items-center justify-center w-full max-w-md text-center">
        <Link to="/">
          <h3 className="text-3xl hover:shadow-md hover:scale-[1.02] border border-gray-200 rounded-xl px-6 py-3 font-semibold flex items-center bg-white transition-all duration-200 mb-4">
            <span className="font-bold text-4xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">NeuroSync</span>
          </h3>
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">Forgot Password</h2>
        <p className="text-sm text-gray-500 max-w-sm">
          Enter your email address and we'll send you a 6-digit verification code to reset your password.
        </p>
      </section>

      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <section className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="email">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                placeholder="enter your email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-md border border-gray-200 bg-white py-2.5 px-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200"
              />
            </section>

            {error && <p className="text-sm text-red-600 bg-red-50 py-2 px-3 rounded-md">{error}</p>}
            {message && <p className="text-sm text-green-700 bg-green-50 py-2 px-3 rounded-md">{message}</p>}

            <button
              type="submit"
              disabled={pending}
              className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white py-2.5 text-sm font-semibold rounded-md hover:shadow-md hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pending ? 'Sending...' : 'Send Verification Code'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Remember your password?{' '}
            <Link to="/login" className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6] transition-colors duration-200">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </article>
  )
}

export default ForgotPassword
