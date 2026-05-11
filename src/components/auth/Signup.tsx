import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CreateNewUser } from '@/lib/users'
import { persistAuth, getDefaultRedirectPath } from '@/context/AuthContext'

const formItems = [
  { name: 'Organization Name', type: 'text', placeHolder: 'enter organization name' },
  { name: 'Full Name', type: 'text', placeHolder: 'enter full name' },
  { name: 'Email', type: 'email', placeHolder: 'enter email' },
  { name: 'Password', type: 'password', placeHolder: 'enter password' },
  { name: 'Confirm Password', type: 'password', placeHolder: 'enter confirm password' },
]

const Signup = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    orgname: '',
    fullname: '',
    email: '',
    password: '',
    confirmpassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState(false)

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

    if (formData.password !== formData.confirmpassword) {
      setErrors({ confirmpassword: 'Passwords do not match' })
      setPending(false)
      return
    }

    try {
      const data = await CreateNewUser({
        fullname: formData.fullname,
        email: formData.email,
        password: formData.password,
        orgName: formData.orgname,
      })

      // If backend returned tokens and user, persist and redirect to dashboard
      if (data && (data.access || data.token)) {
        const access = data.access || data.token || data.access_token
        const refresh = data.refresh || data.refresh_token
        const user = data.user
        try {
          persistAuth({ access, refresh, user })
        } catch (e) {
          // Best-effort; continue
        }
        const redirect = getDefaultRedirectPath(user?.role)
        navigate(redirect)
        return
      }

      setSuccess(true)
      setTimeout(() => {
        navigate('/login')
      }, 1000)
    } catch (error: any) {
      setErrors({ general: error?.message || 'Failed to create account' })
    } finally {
      setPending(false)
    }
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
          <h2 className=" font-semibold text-xl md:text-2xl">Create a new account</h2>
          <p className="text-sm md:text-[16px]">Welcome! Please enter your details to sign up.</p>
        </div>
        <div className="flex flex-row items-center justify-center w-full text-center">
          <Link to="/signup" className="flex-1">
            <div className="w-full border-none py-2 rounded-tl-3xl rounded-br-2xl-2xl font-semibold btn-select">
              Sign up
            </div>
          </Link>

          <Link to="/login" className="flex-1">
            <div className="w-full border-none py-2 rounded-br-3xl font-semibold btn-deselect">
              Log in
            </div>
          </Link>
        </div>
      </section>

      <div className="w-full max-w-md">
        <div className="flex gap-3 flex-col">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {formItems.map((item) => {
              // Map display names to formData keys. Keep `orgname` key for Organization Name
              const fieldName = item.name === 'Organization Name' ? 'orgname' : item.name.replace(/ /g, '').toLowerCase()
              return (
                <section key={fieldName} className="flex flex-col gap-1">
                  <label className="text-sm md:text-[16px]" htmlFor={fieldName}>
                    {item.name}
                  </label>
                  <input
                    type={item.type}
                    name={fieldName}
                    id={fieldName}
                    placeholder={item.placeHolder}
                    required
                    value={formData[fieldName as keyof typeof formData]}
                    onChange={handleChange}
                    className="rounded-tl-2xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-0 py-5 px-3"
                  />
                  {errors[fieldName] && <p className="text-sm text-red-600">{errors[fieldName]}</p>}
                </section>
              )
            })}
            {errors.general && <span className=" text-center text-sm text-red-600">{errors.general}</span>}
            {success && (
              <p className="text-center opacity-80">
                Account Successfully Created, please
                <Link to="/login" className="flex-1 text-center">
                  <span className="font-bold opacity-100"> login</span>
                </Link>
              </p>
            )}
            <button
              type="submit"
              className="!bg-[#1d243c] hover:!bg-black !text-white py-2.5 text-md font-semibold rounded-4xl cursor-pointer transition ease-in-out duration-500"
            >
              {pending ? 'Signing up...' : 'Sign up'}
            </button>
          </form>
        </div>
      </div>
    </article>
  )
}

export default Signup
