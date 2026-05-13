import { useState, useEffect } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getDefaultRedirectPath, useAuth } from '@/context/AuthContext'
import { Eye, EyeOff } from "lucide-react"
import { API } from '@/lib/api'

const formItems = [
  { name: 'Email', type: 'email', placeHolder: 'enter your email' },
  { name: 'Password', type: 'password', placeHolder: 'enter your password' },
]

const headerData = {
  login: {
    header: 'Log in to your account',
    subheader: 'Welcome back! Please Enter your details.',
  },
  signup: {
    header: 'Create a new account',
    subheader: 'Welcome! Please enter your details to sign up.',
  },
}

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn, isAuthenticated, role, isReady, user, requiresPasswordChange } = useAuth()
  const isSignUpSelected = location.pathname === '/signup'
  const key = isSignUpSelected ? 'signup' : 'login'
  const { header, subheader } = headerData[key]
  const [showPassword, setShowPassword] = useState(false)
  const redirectFromState =
    typeof location.state === 'object' && location.state && 'from' in location.state
      ? String(location.state.from)
      : null

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isFromOnboarding, setIsFromOnboarding] = useState(false)

  // Pre-fill credentials from company onboarding if passed via state.
  // Run once and do not override if user already typed values.
  useEffect(() => {
    const state = (location.state || {}) as Record<string, any>
    const prefillEmail = state?.prefillEmail
    const prefillPassword = state?.prefillPassword
    const fromOnboarding = state?.fromOnboarding === true

    if (prefillEmail || prefillPassword) {
      setFormData(prev => ({
        email: prev.email || String(prefillEmail || ''),
        password: prev.password || String(prefillPassword || ''),
      }))
      if (fromOnboarding) setIsFromOnboarding(true)
    }
    // Intentionally run once on mount so we don't clobber user input later
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPending(true)
    setErrors({})
    setSuccess(false)

    try {
      const response = await API.post('/auth/login/', {
          email: formData.email,
          password: formData.password,
      })
      const data = response.data
      signIn(data)

      const userRole = data.user.role
      const requiresReset = data.requires_password_change || data.user.needs_password_change

      if (requiresReset) {
        navigate('/verify-otp', { 
          state: { 
            email: formData.email, 
            isForced: true,
            message: 'For security, you must verify your email and change your password before continuing.'
          } 
        })
        return
      }

      const redirectUrl = redirectFromState || getDefaultRedirectPath(userRole)

      setSuccess(true)
      setTimeout(() => {
        navigate(redirectUrl)
      }, 1000)
    } catch (error: any) {
      setErrors({
        general:
          error?.response?.data?.error ||
          'Unable to reach backend. Check that Django is running on localhost:8000.',
      })
    } finally {
      setPending(false)
    }
  }

  if (isReady && isAuthenticated) {
    if (requiresPasswordChange) {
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
    return <Navigate to={getDefaultRedirectPath(role)} replace />
  }

  return (
    <article className="bg-[#F5F6FA] flex items-center gap-6 flex-col justify-center min-h-screen px-4 py-6">
      <section className="flex flex-col gap-4 items-center justify-center w-full max-w-md">
        <div className="flex items-center flex-col font-bold justify-center">
          <Link to="/">
            <h3 className="text-3xl hover:shadow-md hover:scale-[1.02] border border-gray-200 rounded-xl px-6 py-3 font-semibold flex items-center bg-white transition-all duration-200">
              <span className="font-bold text-4xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] bg-clip-text text-transparent">NeuroSync</span>
            </h3>
          </Link>
        </div>
        
        <div className="flex flex-row items-center justify-center w-full text-center gap-2">
          <Link to="/signup" className="flex-1">
            <div
              className={`w-full py-2.5 rounded-md font-semibold transition-all duration-200 ${
                isSignUpSelected 
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white shadow-sm' 
                  : 'bg-white text-gray-700 border border-gray-200 hover:shadow-md hover:scale-[1.02]'
              }`}
            >
              Sign up
            </div>
          </Link>

          <Link to="/login" className="flex-1">
            <div
              className={`w-full py-2.5 rounded-md font-semibold transition-all duration-200 ${
                !isSignUpSelected 
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white shadow-sm' 
                  : 'bg-white text-gray-700 border border-gray-200 hover:shadow-md hover:scale-[1.02]'
              }`}
            >
              Log in
            </div>
          </Link>
        </div>
      </section>

      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{header}</h2>
            <p className="text-sm text-gray-500">{subheader}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formItems.map((item) => {
              const fieldName = item.name.replace(/ /g, '').toLowerCase()
              return (
                <section key={fieldName} className="flex flex-col gap-2">
                  <label
                    className="text-sm font-medium text-gray-700"
                    htmlFor={fieldName}
                  >
                    {item.name}
                  </label>
                  {fieldName === 'password' ? (
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name={fieldName}
                        id={fieldName}
                        placeholder={item.placeHolder}
                        required
                        value={formData[fieldName as keyof typeof formData]}
                        onChange={handleChange}
                        className="w-full rounded-md border border-gray-200 bg-white py-2.5 px-3 pr-10 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setShowPassword(true)
                          setTimeout(() => {
                            setShowPassword(false)
                          }, 2000)
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  ) : (
                    <input
                      type={item.type}
                      name={fieldName}
                      id={fieldName}
                      placeholder={item.placeHolder}
                      required
                      value={formData[fieldName as keyof typeof formData]}
                      onChange={handleChange}
                      className="rounded-md border border-gray-200 bg-white py-2.5 px-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200"
                    />
                  )}
                  {errors[fieldName] && <p className="text-sm text-red-600">{errors[fieldName]}</p>}
                </section>
              )
            })}
            {errors.general && <span className="text-center text-sm text-red-600 bg-red-50 py-2 px-3 rounded-md">{errors.general}</span>}
            {success && <p className="text-center text-green-700 bg-green-50 py-2 px-3 rounded-md">Login successful! Redirecting...</p>}
            <button
              type="submit"
              disabled={pending}
              className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white py-2.5 text-sm font-semibold rounded-md hover:shadow-md hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pending ? 'Signing in...' : 'Sign in'}
            </button>
            <div className="flex justify-center mt-2">
              <Link 
                to="/forgot-password" 
                className="text-sm font-medium text-[#7C3AED] hover:text-[#8B5CF6] transition-colors duration-200"
              >
                Forgot Password?
              </Link>
            </div>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don&apos;t have account?{' '}
            <Link to="/signup" className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6] transition-colors duration-200">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </article>
  )
}

export default Login
