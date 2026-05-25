import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { persistAuth, getDefaultRedirectPath } from '@/context/AuthContext'

// ── Razorpay type shim ───────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay: any
  }
}

// ── Plan config (mirrors backend PLAN_PRICES) ────────────────────────────────
const PLANS = [
  {
    id: 'basic',
    label: 'Basic',
    price: 0,
    priceLabel: 'Free',
    description: '14-day trial · Up to 50 students',
    color: 'border-gray-300 dark:border-gray-600',
    highlight: false,
  },
  {
    id: 'pro',
    label: 'Pro',
    price: 9999,
    priceLabel: '₹9,999 / year',
    description: 'Up to 500 students · Priority support',
    color: 'border-blue-500',
    highlight: true,
  },
  {
    id: 'advance',
    label: 'Advance',
    price: 29999,
    priceLabel: '₹29,999 / year',
    description: 'Unlimited students · Dedicated support',
    color: 'border-purple-500',
    highlight: false,
  },
]

const API_BASE =
  (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8000/api'

// ── Helper: load Razorpay checkout script on demand ──────────────────────────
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

// ── Component ────────────────────────────────────────────────────────────────
const Signup = () => {
  const navigate = useNavigate()

  // Step 1 = fill details, Step 2 = choose plan, Step 3 = paying / done
  const [step, setStep] = useState<1 | 2>(1)
  const [formData, setFormData] = useState({
    orgname: '',
    fullname: '',
    email: '',
  })
  const [selectedPlan, setSelectedPlan] = useState<string>('basic')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  // ── Field change ───────────────────────────────────────────────────────────
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // ── Step 1 submit → validate → go to plan selection ───────────────────────
  const handleStep1 = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!formData.orgname.trim()) errs.orgname = 'Organization name is required'
    if (!formData.fullname.trim()) errs.fullname = 'Full name is required'
    if (!formData.email.trim()) errs.email = 'Email is required'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setStep(2)
  }

  // ── Step 2 submit → create order or free org ──────────────────────────────
  const handlePlanSubmit = async () => {
    setPending(true)
    setErrors({})

    const plan = PLANS.find((p) => p.id === selectedPlan)!

    try {
      // ── FREE plan ─────────────────────────────────────────────────────────
      if (plan.price === 0) {
        const res = await fetch(`${API_BASE}/org/create-free/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            org_name: formData.orgname.trim(),
            name: formData.fullname.trim(),
            email: formData.email.trim(),
            plan_type: 'basic',
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) throw new Error(data.message || 'Signup failed')
        handleAuthSuccess(data)
        return
      }

      // ── PAID plan: Step A — create Razorpay order ─────────────────────────
      const orderRes = await fetch(`${API_BASE}/org/create-order/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan_type: selectedPlan,
          org_name: formData.orgname.trim(),
          email: formData.email.trim(),
          name: formData.fullname.trim(),
        }),
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.message || 'Could not create payment order')
      }

      // ── PAID plan: Step B — open Razorpay Checkout ────────────────────────
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        throw new Error('Failed to load payment gateway. Check your internet connection.')
      }

      await new Promise<void>((resolve, reject) => {
        const options = {
          key: orderData.key_id,
          amount: orderData.amount_paise,
          currency: orderData.currency || 'INR',
          name: 'NeuroSync',
          description: `${plan.label} Plan — Organization Signup`,
          order_id: orderData.order_id,
          prefill: {
            name: formData.fullname.trim(),
            email: formData.email.trim(),
          },
          theme: { color: '#1d243c' },
          modal: {
            ondismiss: () => {
              setPending(false)
              reject(new Error('Payment cancelled. You can try again.'))
            },
          },
          handler: async (paymentResponse: {
            razorpay_order_id: string
            razorpay_payment_id: string
            razorpay_signature: string
          }) => {
            try {
              // ── PAID plan: Step C — confirm payment + create org ──────────
              const confirmRes = await fetch(`${API_BASE}/org/confirm-payment/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_payment_id: paymentResponse.razorpay_payment_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                  org_name: formData.orgname.trim(),
                  email: formData.email.trim(),
                  name: formData.fullname.trim(),
                  plan_type: selectedPlan,
                }),
              })
              const confirmData = await confirmRes.json()
              if (!confirmRes.ok || !confirmData.success) {
                throw new Error(
                  confirmData.message ||
                    `Payment received but org setup failed. Contact support with Payment ID: ${paymentResponse.razorpay_payment_id}`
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
      setErrors({ general: err?.message || 'Something went wrong. Please try again.' })
    } finally {
      setPending(false)
    }
  }

  // ── Persist auth + redirect on success ────────────────────────────────────
  const handleAuthSuccess = (data: any) => {
    const access = data.access || data.token
    const refresh = data.refresh || data.refresh_token
    const user = data.user

    if (access) {
      try { persistAuth({ access, refresh, user }) } catch (_) {}
      const redirect = getDefaultRedirectPath(user?.role)
      navigate(redirect)
      return
    }

    // No token (rare edge-case) — show success + redirect to login
    setSuccess(true)
    setSuccessMsg(data.message || 'Account created! Check your email for login credentials.')
    setTimeout(() => navigate('/login'), 3000)
  }

  // ─────────────────────────────────────────────────────────────────────────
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
                true 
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
                false 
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
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{step === 1 ? 'Create a new account' : 'Choose your plan'}</h2>
            <p className="text-sm text-gray-500">{step === 1 ? 'Welcome! Please enter your details to sign up.' : 'Select a plan to complete your organization setup.'}</p>
          </div>

          {/* Forms (kept logic identical) */}
          {step === 1 && (
            <form onSubmit={handleStep1} className="flex flex-col gap-3">
              {[{ name: 'orgname', label: 'Organization Name', type: 'text', placeholder: 'enter organization name' }, { name: 'fullname', label: 'Full Name', type: 'text', placeholder: 'enter full name' }, { name: 'email', label: 'Email', type: 'email', placeholder: 'enter email' }].map((field) => (
                <section key={field.name} className="flex flex-col gap-1">
                  <label className="text-sm md:text-[16px]" htmlFor={field.name}>{field.label}</label>
                  <input id={field.name} name={field.name} type={field.type} placeholder={field.placeholder} required value={formData[field.name as keyof typeof formData]} onChange={handleChange} className="rounded-md border border-gray-200 bg-white py-2.5 px-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:border-[#7C3AED] transition-all duration-200" />
                  {errors[field.name] && <p className="text-sm text-red-600">{errors[field.name]}</p>}
                </section>
              ))}

              {errors.general && <span className="text-center text-sm text-red-600">{errors.general}</span>}

              <button type="submit" className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white py-2.5 text-md font-semibold rounded-md hover:shadow-md hover:scale-[1.02] transition-all duration-200">Continue →</button>
            </form>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <button onClick={() => { setStep(1); setErrors({}) }} className="text-sm text-gray-500 dark:text-gray-400 hover:underline self-start">← Back to details</button>

              <div className="flex flex-col gap-3">
                {PLANS.map((plan) => (
                  <button key={plan.id} type="button" id={`plan-${plan.id}`} onClick={() => setSelectedPlan(plan.id)} className={`w-full text-left border rounded-md px-4 py-3 transition-all duration-200 ${selectedPlan === plan.id ? 'bg-gray-100' : 'bg-white hover:bg-gray-50'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-base">{plan.label}</span>
                        {plan.highlight && <span className="ml-2 text-xs bg-blue-500 text-white rounded-full px-2 py-0.5">Popular</span>}
                        <p className="text-xs text-gray-500 mt-0.5">{plan.description}</p>
                      </div>
                      <div className="text-right shrink-0 ml-4"><span className="font-bold text-sm">{plan.priceLabel}</span></div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="text-xs text-gray-500 bg-gray-50 rounded-xl px-3 py-2">Signing up as: <strong>{formData.fullname}</strong> · <strong>{formData.orgname}</strong></div>

              {errors.general && <span className="text-center text-sm text-red-600">{errors.general}</span>}
              {success && <p className="text-center text-green-600 text-sm">✅ {successMsg} Redirecting…</p>}

              <button type="button" id="signup-pay-btn" disabled={pending} onClick={handlePlanSubmit} className="bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] text-white py-2.5 text-md font-semibold rounded-md hover:shadow-md hover:scale-[1.02] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed">{pending ? 'Processing…' : selectedPlan === 'basic' ? 'Create Free Account' : `Pay ${PLANS.find((p) => p.id === selectedPlan)?.priceLabel} & Create Account`}</button>

              <p className="text-center text-xs text-gray-400">Payments are securely processed by Razorpay. Your organization is only created after successful payment.</p>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default Signup
