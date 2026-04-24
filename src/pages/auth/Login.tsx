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
  const { signIn, isAuthenticated, role, isReady } = useAuth()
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
      const redirectUrl = redirectFromState || getDefaultRedirectPath(userRole)

      setSuccess(true)
      setTimeout(() => {
        navigate(redirectUrl)
      }, 1000)
    } catch (error: any) {
      setErrors({
        general:
          error?.response?.data?.error ||
          'Unable to reach backend. Check that Django is running on localhost:8001.',
      })
    } finally {
      setPending(false)
    }
  }

  if (isReady && isAuthenticated) {
    return <Navigate to={getDefaultRedirectPath(role)} replace />
  }

  return (
    <article className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex items-center gap-5 flex-col justify-center h-full px-4">
      <section className="flex flex-col gap-3 items-center justify-center w-full max-w-md pb-3">
        <div className="flex items-center flex-col font-bold justify-center">
          <Link to="/">
            <h3 className="text-3xl hover:bg-blue-200 dark:hover:bg-gray-700 border-[1px] border-black dark:border-gray-600 rounded-3xl px-3 py-2.5 font-semibold flex items-center">
              <span className="font-bold text-4xl">NeuroSync</span>
            </h3>
          </Link>
        </div>
        <div className="text-center flex flex-col gap-1">
          <h2 className=" font-semibold text-xl md:text-2xl">{header}</h2>
          <p className="text-sm md:text-[16px]">{subheader}</p>
          {isFromOnboarding && formData.email && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium animate-pulse">✓ Your credentials have been pre-filled</p>
          )}
        </div>
        <div className="flex flex-row items-center justify-center w-full text-center">
          <Link to="/signup" className="flex-1">
            <div
              className={`w-full border-none py-2 rounded-tl-3xl rounded-br-2xl-2xl font-semibold  ${
                isSignUpSelected ? 'btn-select' : 'btn-deselect'
              }`}
            >
              Sign up
            </div>
          </Link>

          <Link to="/login" className="flex-1">
            <div
              className={`w-full border-none py-2 rounded-br-3xl font-semibold  ${
                !isSignUpSelected ? 'btn-select' : 'btn-deselect'
              }`}
            >
              Log in
            </div>
          </Link>
        </div>
      </section>

      <div className="w-full max-w-md">
        <div className="flex gap-3 flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {formItems.map((item) => {
              const fieldName = item.name.replace(/ /g, '').toLowerCase()
              return (
                <section key={fieldName} className="flex flex-col gap-1">
                  <label
                    className="text-sm md:text-[16px]"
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
      className="w-full rounded-tl-2xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-5 px-3 pr-10"
    />

    {/* 👁 Eye Icon */}
    <button
      type="button"
      onClick={() => {
        setShowPassword(true)

        // ⏳ auto hide after 2 seconds
        setTimeout(() => {
          setShowPassword(false)
        }, 2000)
      }}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
    >
      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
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
    className="rounded-tl-2xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 py-5 px-3"
  />
)}
                  {errors[fieldName] && <p className="text-sm text-red-600">{errors[fieldName]}</p>}
                </section>
              )
            })}
            {errors.general && <span className=" text-center text-sm text-red-600">{errors.general}</span>}
            {success && <p className="text-center text-green-600">Login successful! Redirecting...</p>}
            <button
              type="submit"
              className="!bg-[#1d243c] hover:!bg-black !text-white py-2.5 text-md font-semibold rounded-4xl cursor-pointer transition ease-in-out duration-500"
            >
              {pending ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center opacity-80">
            Don&apos;t have account?
            <Link to="/signup" className="flex-1 text-center">
              <span className="font-semibold opacity-100"> Sign up</span>
            </Link>
          </p>
        </div>
      </div>
    </article>
  )
}

export default Login
