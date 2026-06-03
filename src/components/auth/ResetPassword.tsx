import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from "lucide-react"
import { API } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'

const ResetPassword = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const { signOut } = useAuth()
  const email = location.state?.email
  const otp = location.state?.otp

  useEffect(() => {
    if (!email || !otp) {
      navigate('/forgot-password')
    }
  }, [email, otp, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    setPending(true)
    setError('')

    try {
      await API.post('/auth/reset-password/', { email, otp, password })
      setSuccess(true)
      // Logout and clear session after password reset
      signOut() 
      setTimeout(() => {
        navigate('/login', { state: { prefillEmail: email } })
      }, 2000)
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to reset password. Session may have expired.')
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
        <h2 className="text-2xl font-bold text-gray-900">Set New Password</h2>
        <p className="text-sm text-gray-500 max-w-sm">
          Please enter your new password below. Make sure it's secure and easy to remember.
        </p>
      </section>

      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <section className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="password">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="minimum 8 characters"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-gray-200 bg-white py-2.5 px-3 pr-10 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </section>

            <section className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="confirmPassword">
                Confirm New Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                id="confirmPassword"
                placeholder="re-enter new password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-md border border-gray-200 bg-white py-2.5 px-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200"
              />
            </section>

            {error && <p className="text-sm text-red-600 bg-red-50 py-2 px-3 rounded-md">{error}</p>}
            {success && <p className="text-sm text-green-700 bg-green-50 py-2 px-3 rounded-md">Password reset successfully! Redirecting to login...</p>}

            <button
              type="submit"
              disabled={pending || success}
              className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white py-2.5 text-sm font-semibold rounded-md hover:shadow-md hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {pending ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <Link to="/login" className="block text-center mt-6 text-sm font-medium text-gray-400 hover:text-gray-600 transition-colors duration-200">
            Cancel
          </Link>
        </div>
      </div>
    </article>
  )
}

export default ResetPassword
