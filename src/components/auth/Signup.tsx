import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { persistAuth, getDefaultRedirectPath } from '@/context/AuthContext'
const AuthIllustration = lazy(() => import('./AuthIllustration'))

declare global {
  interface Window {
    Razorpay: any
  }
}

const PLANS = [
  {
    id: 'basic',
    label: 'Basic',
    price: 0,
    priceLabel: 'Free',
    description: '14-day trial · Up to 50 students',
  },
  {
    id: 'pro',
    label: 'Pro',
    price: 9999,
    priceLabel: '₹9,999 / year',
    description: 'Up to 500 students · Priority support',
  },
  {
    id: 'advance',
    label: 'Advance',
    price: 29999,
    priceLabel: '₹29,999 / year',
    description: 'Unlimited students · Dedicated support',
  },
]

const API_BASE =
  ((import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api').replace(/\/+$/, '')

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

const Signup = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2>(1)
  const [formData, setFormData] = useState({
    orgname: '',
    fullname: '',
    email: '',
  })
  const [isExistingCampusCustomer, setIsExistingCampusCustomer] = useState(false)
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [otpPending, setOtpPending] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string>('basic')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name] || errors.general) {
      setErrors((prev) => {
        const copy = { ...prev }
        delete copy[name]
        delete copy.general
        return copy
      })
    }
  }

  const handleStep1 = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errs: Record<string, string> = {}

    if (!formData.orgname.trim()) errs.orgname = 'Organization name is required'
    if (!isExistingCampusCustomer && !formData.fullname.trim()) errs.fullname = 'Full name is required'
    if (!formData.email.trim()) errs.email = 'Email is required'

    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    setErrors({})

    if (isExistingCampusCustomer) {
      setOtpPending(true)
      try {
        const res = await fetch(`${API_BASE}/org/request-link-otp/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ org_name: formData.orgname.trim(), email: formData.email.trim() })
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Failed to send OTP')
        }
        setErrors({})
        setShowOtpInput(true)
      } catch (err: any) {
        setErrors({ general: err.message })
      } finally {
        setOtpPending(false)
      }
    } else {
      setStep(2)
    }
  }

  const handleVerifyOtp = async () => {
    if (!otpCode.trim() || otpCode.length < 6) {
      setErrors({ otp: 'Please enter a valid 6-digit code' })
      return
    }
    setOtpPending(true)
    setErrors({})
    try {
      const res = await fetch(`${API_BASE}/org/verify-link-otp/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email.trim(), otp: otpCode })
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid OTP')
      }
      setShowOtpInput(false)
      setStep(2)
    } catch (err: any) {
      setErrors({ otp: err.message })
    } finally {
      setOtpPending(false)
    }
  }

  const handlePlanSubmit = async () => {
    setPending(true)
    setErrors({})
    const plan = PLANS.find((p) => p.id === selectedPlan)!

    try {
      if (plan.price === 0) {
        const res = await fetch(`${API_BASE}/org/create-free/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            org_name: formData.orgname.trim(),
            name: isExistingCampusCustomer ? 'Existing Admin' : formData.fullname.trim(),
            email: formData.email.trim(),
            plan_type: 'basic',
          }),
        })

        const data = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || 'Signup failed')

        handleAuthSuccess(data)
        return
      }

      const orderRes = await fetch(`${API_BASE}/org/create-order/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan_type: selectedPlan,
          org_name: formData.orgname.trim(),
          email: formData.email.trim(),
          name: isExistingCampusCustomer ? 'Existing Admin' : formData.fullname.trim(),
        }),
      })

      const orderData = await orderRes.json()
      if (!orderRes.ok || !orderData.success) throw new Error(orderData.message || 'Could not create payment order')

      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) throw new Error('Failed to load payment gateway.')

      await new Promise<void>((resolve, reject) => {
        const options = {
          key: orderData.key_id,
          amount: orderData.amount_paise,
          currency: orderData.currency || 'INR',
          name: 'Stalight Sync',
          description: `${plan.label} Plan`,
          order_id: orderData.order_id,
          prefill: {
            name: formData.fullname.trim(),
            email: formData.email.trim(),
          },
          theme: { color: '#7C3AED' },
          modal: {
            ondismiss: () => {
              setPending(false)
              reject(new Error('Payment cancelled.'))
            },
          },
          handler: async (paymentResponse: any) => {
            try {
              const confirmRes = await fetch(`${API_BASE}/org/confirm-payment/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_payment_id: paymentResponse.razorpay_payment_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                  org_name: formData.orgname.trim(),
                  email: formData.email.trim(),
                  name: isExistingCampusCustomer ? 'Existing Admin' : formData.fullname.trim(),
                  plan_type: selectedPlan,
                }),
              })

              const confirmData = await confirmRes.json()
              if (!confirmRes.ok || !confirmData.success) {
                throw new Error(confirmData.message || 'Payment verification failed')
              }

              handleAuthSuccess(confirmData)
              resolve()
            } catch (err: any) {
              reject(err)
            }
          },
        }

        const rzp = new window.Razorpay(options)
        rzp.open()
      })
    } catch (err: any) {
      setErrors({ general: err?.message || 'Something went wrong. Please try again.' })
    } finally {
      setPending(false)
    }
  }

  const handleAuthSuccess = (data: any) => {
    const access = data.access || data.token
    const refresh = data.refresh || data.refresh_token
    const user = data.user

    if (access) {
      try {
        persistAuth({ access, refresh, user })
      } catch (_) { }
      const redirect = getDefaultRedirectPath(user?.role)
      navigate(redirect)
      return
    }

    setSuccess(true)
    setSuccessMsg(data.message || 'Account created successfully!')
    setTimeout(() => navigate('/login'), 3000)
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
          <div className="absolute right-[-150px] top-[-150px] h-[400px] w-[400px] rounded-full bg-white/10 pointer-events-none"></div>
          <div className="absolute bottom-[-150px] left-[-100px] h-[400px] w-[400px] rounded-full bg-white/5 pointer-events-none"></div>

          <div className="relative z-10 w-full max-w-[85%] h-full flex items-center justify-center p-6">
            <div className="w-full max-h-full flex items-center justify-center">
              <Suspense fallback={<div className="w-[400px] h-[400px] bg-white/5 animate-pulse rounded-full" />}>
                <AuthIllustration />
              </Suspense>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE - Using m-auto avoids clipping top/bottom content */}
        <section className="relative flex w-full md:w-1/2 flex-col bg-[#FCFAFF] overflow-y-auto">

          <div className="absolute right-[-80px] top-[-80px] h-[200px] w-[200px] rounded-full bg-[#7C3AED]/5 pointer-events-none"></div>

          {/* FIX: m-auto and shrink-0 ensures the form centers if tall, but gracefully scrolls without clipping if short */}
          <div className="relative z-10 w-full max-w-[440px] m-auto p-5 md:p-6 lg:p-10 shrink-0">

            {/* Mobile Illustration */}
            <div className="mb-4 hidden justify-center md:hidden">
              <div className="w-[160px] h-[160px]">
                <Suspense fallback={<div className="w-[160px] h-[160px] bg-slate-100 animate-pulse rounded-full" />}>
                  <AuthIllustration />
                </Suspense>
              </div>
            </div>

            {/* Logo */}
            <div className="flex justify-center mb-3">
              <div className="rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] px-4 py-1.5 shadow-[0_8px_20px_rgba(124,58,237,0.25)]">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Stalight Sync
                </h1>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-3.5 text-center">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
                Create Account
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                Setup your organization account
              </p>
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <form onSubmit={handleStep1} className="space-y-2.5">

                {/* Campus Customer Toggle */}
                <label
                  htmlFor="existingCustomer"
                  className={`flex cursor-pointer items-start space-x-2 sm:space-x-3 rounded-xl border-2 p-2.5 transition-all duration-300 ${isExistingCampusCustomer
                      ? 'border-[#7C3AED] bg-[#7C3AED]/5 shadow-sm'
                      : 'border-gray-100 bg-gray-50 hover:border-[#7C3AED]/30'
                    }`}
                >
                  <div className="flex h-5 items-center mt-0.5">
                    <input
                      type="checkbox"
                      id="existingCustomer"
                      checked={isExistingCampusCustomer}
                      onChange={(e) => {
                        setIsExistingCampusCustomer(e.target.checked)
                        setShowOtpInput(false)
                      }}
                      className="h-4 w-4 sm:h-5 sm:w-5 rounded border-gray-300 text-[#7C3AED] focus:ring-[#7C3AED] focus:ring-offset-1 transition-all"
                    />
                  </div>
                  <div>
                    <span className="block text-xs sm:text-sm font-bold text-gray-900">
                      Link existing Campus Organization
                    </span>
                    <span className="block mt-0.5 text-[10px] sm:text-xs leading-relaxed text-gray-500">
                      Check this if you use Stalight Campus. We'll upgrade your account without a new setup.
                    </span>
                  </div>
                </label>

                {/* Informational Banner if checked */}
                {isExistingCampusCustomer && (
                  <div className="rounded-xl border border-[#7C3AED]/20 bg-[#7C3AED]/5 p-3">
                    <p className="text-xs leading-relaxed text-[#5b2ab0]">
                      <strong className="font-bold">Welcome back!</strong> Please enter your exact <strong className="font-bold">Organization Name</strong> and an <strong className="font-bold">authorized Leader's Email</strong> below.
                    </p>
                  </div>
                )}

                {/* Organization */}
                <div>
                  <label className="mb-1.5 block text-xs sm:text-sm font-semibold text-gray-700">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    name="orgname"
                    placeholder="Enter organization name"
                    value={formData.orgname}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                  />
                  {errors.orgname && <p className="mt-1 text-xs text-red-500">{errors.orgname}</p>}
                </div>

                {/* Fullname */}
                {!isExistingCampusCustomer && (
                  <div>
                    <label className="mb-1.5 block text-xs sm:text-sm font-semibold text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="fullname"
                      placeholder="Enter full name"
                      value={formData.fullname}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                    />
                    {errors.fullname && <p className="mt-1 text-xs text-red-500">{errors.fullname}</p>}
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="mb-1.5 block text-xs sm:text-sm font-semibold text-gray-700">
                    {isExistingCampusCustomer ? "Campus Leader's Email" : "Email Address"}
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder={isExistingCampusCustomer ? "Enter admin email" : "Enter your email"}
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 sm:py-2.5 text-xs sm:text-sm text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                </div>

                {/* OTP Input Block */}
                {showOtpInput && (
                  <div className="mt-2 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/5 p-4 shadow-inner">
                    <label className="mb-2 block text-center text-xs sm:text-sm font-semibold text-gray-700">
                      Verification Code (OTP)
                    </label>
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="000000"
                      className="mx-auto block w-2/3 rounded-xl border border-gray-200 bg-white px-4 py-2 text-center text-xl sm:text-2xl font-black tracking-[0.4em] text-gray-900 shadow-sm outline-none transition-all focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                      maxLength={6}
                    />
                    {errors.otp && (
                      <p className="mt-2 text-center text-xs font-medium text-red-500">{errors.otp}</p>
                    )}
                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpPending}
                      className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:opacity-90 disabled:opacity-50"
                    >
                      {otpPending ? 'Verifying...' : 'Verify & Continue'}
                    </button>
                  </div>
                )}

                {errors.general && (
                  <div className="mt-2 rounded-xl border border-red-200 bg-red-50/80 px-4 py-2.5 text-xs sm:text-sm text-red-600 shadow-sm backdrop-blur-sm">
                    <p className="font-semibold text-center">{errors.general}</p>
                  </div>
                )}

                {/* Continue Button */}
                {!showOtpInput && (
                  <button
                    type="submit"
                    disabled={otpPending}
                    className="w-full mt-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-3 text-sm sm:text-base font-semibold text-white shadow-[0_8px_25px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_12px_30px_rgba(124,58,237,0.38)] disabled:opacity-50"
                  >
                    {otpPending ? 'Sending...' : isExistingCampusCustomer ? 'Send Verification Code' : 'Continue'}
                  </button>
                )}
              </form>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="mt-3 space-y-3">
                <button
                  onClick={() => setStep(1)}
                  className="text-xs sm:text-sm font-medium text-[#7C3AED] hover:text-[#8B5CF6] transition-colors"
                >
                  ← Back to Details
                </button>

                <div className="space-y-2">
                  {PLANS.map((plan) => (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`w-full rounded-xl border p-2.5 md:p-3 text-left transition-all duration-300 ${selectedPlan === plan.id
                          ? 'border-[#7C3AED] bg-[#F7F2FF] shadow-md'
                          : 'border-gray-200 bg-white hover:border-[#7C3AED]/40'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs md:text-sm font-bold text-gray-900">{plan.label}</h3>
                          <p className="mt-0.5 text-[10px] md:text-xs text-gray-500">{plan.description}</p>
                        </div>
                        <span className="text-xs md:text-sm font-bold text-[#7C3AED]">{plan.priceLabel}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {errors.general && <p className="text-xs sm:text-sm text-red-500 text-center">{errors.general}</p>}
                {success && <p className="text-xs sm:text-sm text-green-600 text-center font-medium">{successMsg}</p>}

                <button
                  onClick={handlePlanSubmit}
                  disabled={pending}
                  className="w-full mt-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-3 text-sm sm:text-base font-semibold text-white shadow-[0_8px_25px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.01] hover:shadow-[0_12px_30px_rgba(124,58,237,0.38)] disabled:opacity-50"
                >
                  {pending
                    ? 'Processing...'
                    : selectedPlan === 'basic'
                      ? 'Create Free Account'
                      : `Pay ${PLANS.find((p) => p.id === selectedPlan)?.priceLabel}`}
                </button>
              </div>
            )}

            {/* Footer */}
            <p className="pt-4 sm:pt-5 text-center text-xs sm:text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6] transition-colors"
              >
                Sign In
              </Link>
            </p>

          </div>
        </section>
      </div>
    </main>
  )
}

export default Signup