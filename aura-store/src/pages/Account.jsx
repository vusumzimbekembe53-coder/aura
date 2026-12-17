
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import {
  ArrowRight,
  Package,
  UserRound,
  LogOut,
  Settings,
  ShoppingBag,
  Mail,
  Phone,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Save,
  Pencil,
  X,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function Account() {
  const { user, token, logout, refreshAuth } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Overview')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })

  useEffect(() => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    })
  }, [user])

  const firstName = user?.firstName || 'Customer'
  const lastName = user?.lastName || ''
  const fullName = `${firstName} ${lastName}`.trim()
  const initial = firstName.charAt(0).toUpperCase()
  const email = user?.email || 'Not provided'
  const phone = user?.phone || 'Not provided'

  const handleSignOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleCancelEdit = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    })

    setIsEditing(false)
    setMessage('')
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    setMessage('')

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim()
    ) {
      setMessageType('error')
      setMessage('First name, last name and email are required.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setMessageType('error')
      setMessage('Please enter a valid email address.')
      return
    }

    if (!token) {
      setMessageType('error')
      setMessage('Your session has expired. Please log in again.')
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update your profile.')
      }

      if (data.user) {
        const storage = localStorage.getItem('aura-token')
          ? localStorage
          : sessionStorage

        storage.setItem('aura-user', JSON.stringify(data.user))
        refreshAuth()
      }

      setIsEditing(false)
      setMessageType('success')
      setMessage(data.message || 'Your profile has been updated.')

      if (data.requiresVerification) {
        navigate('/verify-email', {
          replace: true,
          state: { email: data.email || formData.email.trim() },
        })
      }
    } catch (error) {
      setMessageType('error')
      setMessage(error.message || 'Something went wrong. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const inputClass =
    'w-full border border-[#DCC6C8] bg-white px-4 py-3 text-sm text-[#38232D] outline-none transition placeholder:text-[#A18D95] focus:border-[#4A192F] focus:ring-1 focus:ring-[#4A192F]'

  return (
    <main className="min-h-screen bg-[#F8EDE8]">
      <section className="relative overflow-hidden bg-[#4A192F] px-5 py-16 text-white md:px-10 md:py-24">
        <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-7xl">
          <p className="mb-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-[#D8A9A8]">
            <Sparkles size={14} />
            Your Personal Space
          </p>

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl">
            My Account
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-white/80">
            Manage your personal details and keep track of your AURA shopping
            experience.
          </p>
        </div>
      </section>

      <section className="px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#B98583]">
                Account Overview
              </p>

              <h2 className="mt-2 font-display text-3xl text-[#4A192F] sm:text-4xl">
                Hello, {firstName}.
              </h2>

              <p className="mt-2 text-sm text-[#806C75]">
                Welcome back to your personal AURA account.
              </p>
            </div>

            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 self-start bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#321020] sm:self-auto"
            >
              Continue Shopping
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {message && (
            <div
              role="alert"
              className={`mb-7 flex items-start gap-3 border p-4 text-sm ${
                messageType === 'success'
                  ? 'border-[#A9B9A3] bg-[#EEF3EB] text-[#36513A]'
                  : 'border-[#D9A5A5] bg-[#FBECEC] text-[#8A3030]'
              }`}
            >
              {messageType === 'success' ? (
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
              )}
              <p>{message}</p>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
            <aside className="h-fit border border-[#E8D4D2] bg-white/50 p-5">
              <div className="mb-7 flex items-center gap-4 border-b border-[#E8D4D2] pb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6E4E3] font-display text-xl text-[#4A192F]">
                  {initial}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-display text-xl text-[#4A192F]">
                    {fullName}
                  </h3>
                  <p className="truncate text-xs text-[#806C75]">{email}</p>
                </div>
              </div>

              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('Overview')}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition ${
                    activeTab === 'Overview'
                      ? 'bg-[#4A192F] text-white'
                      : 'bg-transparent text-[#806C75] hover:bg-[#F6E4E3] hover:text-[#4A192F]'
                  }`}
                >
                  <Settings size={16} />
                  Overview
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('My Profile')
                    setMessage('')
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition ${
                    activeTab === 'My Profile'
                      ? 'bg-[#4A192F] text-white'
                      : 'bg-transparent text-[#806C75] hover:bg-[#F6E4E3] hover:text-[#4A192F]'
                  }`}
                >
                  <UserRound size={16} />
                  My Profile
                </button>

                <Link
                  to="/orders"
                  className="flex w-full items-center gap-3 px-4 py-3 text-xs text-[#806C75] transition hover:bg-[#F6E4E3] hover:text-[#4A192F]"
                >
                  <Package size={16} />
                  My Orders
                </Link>
              </nav>

              <button
                type="button"
                onClick={handleSignOut}
                className="mt-7 flex w-full items-center gap-3 border-t border-[#E8D4D2] pt-6 text-xs text-[#9A697A] transition hover:text-[#4A192F]"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </aside>

            <div className="min-w-0 space-y-8">
              {activeTab === 'Overview' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="border border-[#E8D4D2] bg-white/60 p-6">
                      <div className="mb-5 flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#806C75]">
                          Account
                        </p>
                        <UserRound size={18} className="text-[#B98583]" />
                      </div>

                      <p className="font-display text-2xl text-[#4A192F]">
                        Customer Profile
                      </p>
                      <p className="mt-2 text-xs text-[#806C75]">
                        Your personal account details.
                      </p>
                    </div>

                    <div className="border border-[#E8D4D2] bg-white/60 p-6">
                      <div className="mb-5 flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#806C75]">
                          Account Status
                        </p>
                        <ShieldCheck size={18} className="text-[#B98583]" />
                      </div>

                      <p className="font-display text-2xl text-[#4A192F]">
                        {user?.isActive === false ? 'Inactive' : 'Active'}
                      </p>
                      <p className="mt-2 text-xs text-[#806C75]">
                        Your AURA account status.
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#E8D4D2] bg-white/60">
                    <div className="border-b border-[#E8D4D2] px-6 py-5">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                        Personal Information
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-[#4A192F]">
                        My Profile
                      </h3>
                    </div>

                    <div className="grid gap-6 p-6 sm:grid-cols-2">
                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-[#806C75]">
                          Full Name
                        </p>
                        <p className="text-sm text-[#4A192F]">{fullName}</p>
                      </div>

                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-[#806C75]">
                          Email Address
                        </p>
                        <p className="flex items-center gap-2 break-all text-sm text-[#4A192F]">
                          <Mail size={14} className="shrink-0 text-[#B98583]" />
                          {email}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-[#806C75]">
                          Phone Number
                        </p>
                        <p className="flex items-center gap-2 text-sm text-[#4A192F]">
                          <Phone size={14} className="text-[#B98583]" />
                          {phone}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.15em] text-[#806C75]">
                          Account Type
                        </p>
                        <p className="text-sm capitalize text-[#4A192F]">
                          {user?.role || 'Customer'}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#E8D4D2] px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setActiveTab('My Profile')}
                        className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#4A192F] hover:text-[#B98583]"
                      >
                        Edit Profile
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'My Profile' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-[#E8D4D2] bg-white/60"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#E8D4D2] px-6 py-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                        Your Details
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-[#4A192F]">
                        My Profile
                      </h3>
                      <p className="mt-2 text-xs text-[#806C75]">
                        Keep your personal information up to date.
                      </p>
                    </div>

                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setMessage('')
                          setIsEditing(true)
                        }}
                        className="inline-flex items-center justify-center gap-2 bg-[#4A192F] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#321020]"
                      >
                        <Pencil size={14} />
                        Edit Details
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveProfile}>
                    <div className="grid gap-6 p-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="firstName"
                          className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#806C75]"
                        >
                          First Name
                        </label>
                        {isEditing ? (
                          <input
                            id="firstName"
                            name="firstName"
                            type="text"
                            autoComplete="given-name"
                            required
                            value={formData.firstName}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        ) : (
                          <p className="text-sm text-[#4A192F]">{firstName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="lastName"
                          className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#806C75]"
                        >
                          Last Name
                        </label>
                        {isEditing ? (
                          <input
                            id="lastName"
                            name="lastName"
                            type="text"
                            autoComplete="family-name"
                            required
                            value={formData.lastName}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        ) : (
                          <p className="text-sm text-[#4A192F]">
                            {lastName || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#806C75]"
                        >
                          Email Address
                        </label>
                        {isEditing ? (
                          <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className={inputClass}
                          />
                        ) : (
                          <p className="break-all text-sm text-[#4A192F]">
                            {email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#806C75]"
                        >
                          Phone Number
                        </label>
                        {isEditing ? (
                          <input
                            id="phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            className={inputClass}
                            placeholder="Enter your phone number"
                          />
                        ) : (
                          <p className="text-sm text-[#4A192F]">
                            {phone}
                          </p>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="flex flex-col gap-3 border-t border-[#E8D4D2] px-6 py-5 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={isSaving}
                          className="inline-flex items-center justify-center gap-2 border border-[#4A192F] bg-white px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#4A192F] transition hover:bg-[#F6E4E3] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <X size={15} />
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={isSaving}
                          className="inline-flex items-center justify-center gap-2 bg-[#4A192F] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isSaving ? (
                            <>
                              <LoaderCircle size={15} className="animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save size={15} />
                              Save Changes
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </form>

                  {!isEditing && (
                    <div className="border-t border-[#E8D4D2] px-6 py-5">
                      <p className="text-xs leading-6 text-[#806C75]">
                        Your profile information is securely saved to your
                        AURA account.
                      </p>
                    </div>
                  )}
                </motion.div>
              )}

              <Link
                to="/orders"
                className="group flex items-center justify-between border border-[#E8D4D2] bg-white/60 p-6 transition hover:border-[#B98583]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#F6E4E3] text-[#4A192F]">
                    <ShoppingBag size={19} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl text-[#4A192F]">
                      My Orders
                    </h3>
                    <p className="mt-1 text-xs text-[#806C75]">
                      View your purchases and order updates.
                    </p>
                  </div>
                </div>

                <ChevronRight
                  size={19}
                  className="text-[#B98583] transition-transform group-hover:translate-x-1"
                />
              </Link>

              <div className="relative overflow-hidden bg-[#F6E4E3] p-8 sm:p-10">
                <div className="relative z-10 max-w-lg">
                  <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-[#9A666D]">
                    A little something for you
                  </p>

                  <h3 className="font-display text-3xl text-[#4A192F] sm:text-4xl">
                    Your next favourite is waiting.
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#806C75]">
                    Explore our collection of beautiful hair and fragrances
                    selected to make you feel extraordinary.
                  </p>

                  <Link
                    to="/shop"
                    className="group mt-6 inline-flex items-center gap-3 bg-[#4A192F] px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-[#321020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A192F]"
                  >
                    Explore Collection
                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>

                <Sparkles
                  size={120}
                  strokeWidth={0.5}
                  className="absolute -bottom-8 -right-5 text-[#D8A9A8]/50"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Account
