import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { persistAuth, getDefaultRedirectPath } from '@/context/AuthContext'
import AuthIllustration from './AuthIllustration'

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
  (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api'

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)

    const script = document.createElement('script')

    script.src =
      'https://checkout.razorpay.com/v1/checkout.js'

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

  const [selectedPlan, setSelectedPlan] =
    useState<string>('basic')

  const [errors, setErrors] = useState<
    Record<string, string>
  >({})

  const [pending, setPending] = useState(false)

  const [success, setSuccess] = useState(false)

  const [successMsg, setSuccessMsg] = useState('')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleStep1 = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    const errs: Record<string, string> = {}

    if (!formData.orgname.trim())
      errs.orgname = 'Organization name is required'

    if (!isExistingCampusCustomer && !formData.fullname.trim())
      errs.fullname = 'Full name is required'

    if (!formData.email.trim())
      errs.email = 'Email is required'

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

    const plan = PLANS.find(
      (p) => p.id === selectedPlan
    )!

    try {
      if (plan.price === 0) {
        const res = await fetch(
          `${API_BASE}/org/create-free/`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              org_name: formData.orgname.trim(),
              name: isExistingCampusCustomer ? 'Existing Admin' : formData.fullname.trim(),
              email: formData.email.trim(),
              plan_type: 'basic',
            }),
          }
        )

        const data = await res.json()

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || 'Signup failed'
          )
        }

        handleAuthSuccess(data)

        return
      }

      const orderRes = await fetch(
        `${API_BASE}/org/create-order/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            plan_type: selectedPlan,
            org_name: formData.orgname.trim(),
            email: formData.email.trim(),
            name: isExistingCampusCustomer ? 'Existing Admin' : formData.fullname.trim(),
          }),
        }
      )

      const orderData = await orderRes.json()

      if (!orderRes.ok || !orderData.success) {
        throw new Error(
          orderData.message ||
            'Could not create payment order'
        )
      }

      const scriptLoaded =
        await loadRazorpayScript()

      if (!scriptLoaded) {
        throw new Error(
          'Failed to load payment gateway.'
        )
      }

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

          theme: {
            color: '#7C3AED',
          },

          modal: {
            ondismiss: () => {
              setPending(false)

              reject(
                new Error('Payment cancelled.')
              )
            },
          },

          handler: async (
            paymentResponse: any
          ) => {
            try {
              const confirmRes = await fetch(
                `${API_BASE}/org/confirm-payment/`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type':
                      'application/json',
                  },
                  body: JSON.stringify({
                    razorpay_order_id:
                      paymentResponse.razorpay_order_id,

                    razorpay_payment_id:
                      paymentResponse.razorpay_payment_id,

                    razorpay_signature:
                      paymentResponse.razorpay_signature,

                    org_name:
                      formData.orgname.trim(),

                    email:
                      formData.email.trim(),

                    name:
                      isExistingCampusCustomer ? 'Existing Admin' : formData.fullname.trim(),

                    plan_type: selectedPlan,
                  }),
                }
              )

              const confirmData =
                await confirmRes.json()

              if (
                !confirmRes.ok ||
                !confirmData.success
              ) {
                throw new Error(
                  confirmData.message ||
                    'Payment verification failed'
                )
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
      setErrors({
        general:
          err?.message ||
          'Something went wrong. Please try again.',
      })
    } finally {
      setPending(false)
    }
  }

  const handleAuthSuccess = (data: any) => {
    const access = data.access || data.token

    const refresh =
      data.refresh || data.refresh_token

    const user = data.user

    if (access) {
      try {
        persistAuth({
          access,
          refresh,
          user,
        })
      } catch (_) {}

      const redirect =
        getDefaultRedirectPath(user?.role)

      navigate(redirect)

      return
    }

    setSuccess(true)

    setSuccessMsg(
      data.message ||
        'Account created successfully!'
    )

    setTimeout(() => navigate('/login'), 3000)
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7F4FF]">

      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">

        <div className="absolute left-[-120px] top-[-120px] h-[320px] w-[320px] rounded-full bg-[#7C3AED]/10 blur-3xl"></div>

        <div className="absolute bottom-[-120px] right-[-120px] h-[320px] w-[320px] rounded-full bg-[#8B5CF6]/10 blur-3xl"></div>

      </div>

      {/* Layout */}
      <div className="relative z-10 flex min-h-screen items-center justify-center p-4 lg:p-8">

        {/* Main Card */}
        <div className="grid w-full max-w-7xl overflow-hidden rounded-[40px] bg-white shadow-[0_25px_80px_rgba(124,58,237,0.12)] lg:grid-cols-2">

          {/* Left Side */}
          <section className="relative hidden min-h-[760px] overflow-hidden bg-gradient-to-br from-[#8B7CF7] via-[#7C3AED] to-[#6D28D9] lg:flex items-center justify-center">

            {/* Shapes */}
            <div className="absolute right-[-180px] top-[-180px] h-[500px] w-[500px] rounded-full bg-white/10"></div>

            <div className="absolute bottom-[-220px] left-[-120px] h-[500px] w-[500px] rounded-full bg-white/5"></div>

            {/* Illustration */}
            <AuthIllustration />
          </section>

          {/* Right Side */}
          <section className="relative flex items-center justify-center bg-[#FCFAFF] px-6 py-12 sm:px-10 lg:px-14">

            <div className="absolute right-[-100px] top-[-100px] h-[250px] w-[250px] rounded-full bg-[#7C3AED]/5"></div>

            <div className="relative z-10 w-full max-w-md">

              {/* Mobile Illustration */}
              <div className="mb-8 flex justify-center lg:hidden">
                <div className="w-[240px]">
                  <AuthIllustration />
                </div>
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
                  Create Account
                </h2>

                <p className="mt-3 text-gray-500">
                  Setup your organization account
                </p>

              </div>

              {/* STEP 1 */}
              {step === 1 && (
                <form
                  onSubmit={handleStep1}
                  className="mt-10 space-y-6"
                >

                  {/* Campus Customer Toggle */}
                  <label 
                    htmlFor="existingCustomer"
                    className={`flex cursor-pointer items-start space-x-3 rounded-2xl border-2 p-5 transition-all duration-300 ${
                      isExistingCampusCustomer 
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
                        className="h-5 w-5 rounded border-gray-300 text-[#7C3AED] focus:ring-[#7C3AED] focus:ring-offset-1 transition-all"
                      />
                    </div>
                    <div>
                      <span className="block text-sm font-bold text-gray-900">
                        Link existing Campus Organization
                      </span>
                      <span className="block mt-1 text-xs leading-relaxed text-gray-500">
                        Check this if you already use Stalight Campus. We'll instantly upgrade your existing account without requiring a new setup.
                      </span>
                    </div>
                  </label>

                  {/* Informational Banner if checked */}
                  {isExistingCampusCustomer && (
                    <div className="rounded-xl border border-[#7C3AED]/20 bg-[#7C3AED]/5 p-4">
                      <p className="text-sm leading-relaxed text-[#5b2ab0]">
                        <strong className="font-bold">Welcome back!</strong> Please enter your exact <strong className="font-bold">Organization Name</strong> and an <strong className="font-bold">authorized Campus Leader's Email (Principal, Dean, or Org Admin)</strong> below to authorize and activate Stalight Sync.
                      </p>
                    </div>
                  )}

                  {/* Organization */}
                  <div>

                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Organization Name
                    </label>

                    <input
                      type="text"
                      name="orgname"
                      placeholder="Enter organization name"
                      value={formData.orgname}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                    />

                    {errors.orgname && (
                      <p className="mt-2 text-sm text-red-500">
                        {errors.orgname}
                      </p>
                    )}

                  </div>

                  {/* Fullname */}
                  {!isExistingCampusCustomer && (
                    <div>

                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Full Name
                      </label>

                      <input
                        type="text"
                        name="fullname"
                        placeholder="Enter full name"
                        value={formData.fullname}
                        onChange={handleChange}
                        className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                      />

                      {errors.fullname && (
                        <p className="mt-2 text-sm text-red-500">
                          {errors.fullname}
                        </p>
                      )}

                    </div>
                  )}

                  {/* Email */}
                  <div>

                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      {isExistingCampusCustomer ? "Campus Leader's Email" : "Email Address"}
                    </label>

                    <input
                      type="email"
                      name="email"
                      placeholder={isExistingCampusCustomer ? "Enter principal, dean, or admin email" : "Enter your email"}
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-4 text-gray-900 shadow-sm outline-none transition-all duration-300 focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                    />

                    {errors.email && (
                      <p className="mt-2 text-sm text-red-500">
                        {errors.email}
                      </p>
                    )}

                  </div>

                  {/* OTP Input Block */}
                  {showOtpInput && (
                    <div className="mt-4 rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/5 p-6 shadow-inner">
                      <label className="mb-2 block text-center text-sm font-semibold text-gray-700">
                        Verification Code (OTP)
                      </label>
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="000000"
                        className="mx-auto block w-3/4 rounded-xl border border-gray-200 bg-white px-5 py-4 text-center text-3xl font-black tracking-[0.5em] text-gray-900 shadow-sm outline-none transition-all focus:border-[#7C3AED] focus:ring-4 focus:ring-[#7C3AED]/10"
                        maxLength={6}
                      />
                      {errors.otp && (
                        <p className="mt-3 text-center text-sm font-medium text-red-500">
                          {errors.otp}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={otpPending}
                        className="mt-6 w-full rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-3.5 font-bold text-white shadow-sm transition-all hover:opacity-90 disabled:opacity-50"
                      >
                        {otpPending ? 'Verifying...' : 'Verify & Continue'}
                      </button>
                    </div>
                  )}

                  {errors.general && (
                    <div className="mt-4 rounded-2xl border border-red-200 bg-red-50/80 px-5 py-4 text-sm text-red-600 shadow-sm backdrop-blur-sm">
                      <p className="font-semibold text-center">{errors.general}</p>
                    </div>
                  )}

                  {/* Continue Button */}
                  {!showOtpInput && (
                    <button
                      type="submit"
                      disabled={otpPending}
                      className="w-full rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-4 font-semibold text-white shadow-[0_12px_35px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.02] disabled:opacity-50"
                    >
                      {otpPending ? 'Sending...' : isExistingCampusCustomer ? 'Send Verification Code' : 'Continue'}
                    </button>
                  )}

                </form>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="mt-10 space-y-5">

                  {/* Back */}
                  <button
                    onClick={() => setStep(1)}
                    className="text-sm font-medium text-[#7C3AED]"
                  >
                    ← Back
                  </button>

                  {/* Plans */}
                  <div className="space-y-4">

                    {PLANS.map((plan) => (
                      <button
                        key={plan.id}
                        onClick={() =>
                          setSelectedPlan(plan.id)
                        }
                        className={`w-full rounded-2xl border p-5 text-left transition-all duration-300 ${
                          selectedPlan === plan.id
                            ? 'border-[#7C3AED] bg-[#F7F2FF] shadow-md'
                            : 'border-gray-200 bg-white hover:border-[#7C3AED]/40'
                        }`}
                      >

                        <div className="flex items-center justify-between">

                          <div>
                            <h3 className="text-lg font-bold text-gray-900">
                              {plan.label}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                              {plan.description}
                            </p>
                          </div>

                          <span className="text-sm font-bold text-[#7C3AED]">
                            {plan.priceLabel}
                          </span>

                        </div>
                      </button>
                    ))}

                  </div>

                  {/* Error */}
                  {errors.general && (
                    <p className="text-sm text-red-500">
                      {errors.general}
                    </p>
                  )}

                  {/* Success */}
                  {success && (
                    <p className="text-sm text-green-600">
                      {successMsg}
                    </p>
                  )}

                  {/* Submit */}
                  <button
                    onClick={handlePlanSubmit}
                    disabled={pending}
                    className="w-full rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] py-4 font-semibold text-white shadow-[0_12px_35px_rgba(124,58,237,0.28)] transition-all duration-300 hover:scale-[1.02] disabled:opacity-50"
                  >
                    {pending
                      ? 'Processing...'
                      : selectedPlan === 'basic'
                      ? 'Create Free Account'
                      : `Pay ${
                          PLANS.find(
                            (p) =>
                              p.id === selectedPlan
                          )?.priceLabel
                        }`}
                  </button>

                </div>
              )}

              {/* Footer */}
              <p className="pt-8 text-center text-sm text-gray-600">

                Already have an account?{' '}

                <Link
                  to="/login"
                  className="font-semibold text-[#7C3AED] hover:text-[#8B5CF6]"
                >
                  Sign In
                </Link>

              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Signup