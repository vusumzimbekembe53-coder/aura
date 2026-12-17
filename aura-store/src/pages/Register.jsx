
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Phone,
  Sparkles,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function Register() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    terms: false,
  })

  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    if (!form.terms) {
      setError('Please agree to the terms before creating your account.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          password: form.password,
        }),
      })

      const data = await response.json()

      // The backend may create the account but fail to send
      // the verification email. Do not pretend registration is complete.
      if (!response.ok || !data.success) {
        if (data.accountCreated && data.requiresVerification) {
          throw new Error(
            data.message ||
              'Your account was created, but the verification email could not be sent. Please try again later.'
          )
        }

        throw new Error(
          data.message || 'Registration failed. Please try again.'
        )
      }

      // New accounts must verify their email before logging in.
      navigate('/verify-email', {
        replace: true,
        state: {
          email: data.email || form.email.trim().toLowerCase(),
        },
      })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F6E4E3] px-5 py-12 md:px-10 md:py-20">
      <div className="mx-auto grid max-w-6xl overflow-hidden bg-[#F8EDE8] shadow-[0_20px_70px_rgba(74,25,47,0.08)] md:grid-cols-2">

        {/* Editorial image */}
        <motion.div
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="relative hidden min-h-[850px] overflow-hidden md:block"
        >
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=85"
            alt="Luxury beauty editorial portrait"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#321020]/90 via-[#321020]/15 to-transparent" />

          <div className="absolute bottom-0 left-0 p-12 text-white">
            <Sparkles size={25} className="mb-6 text-[#D8A9A8]" />

            <p className="mb-4 text-[10px] uppercase tracking-[0.4em] text-[#F6E4E3]">
              Your Beauty Journey
            </p>

            <h2 className="mb-5 max-w-sm font-display text-5xl leading-[1.05]">
              A little luxury, made personal.
            </h2>

            <p className="max-w-sm text-sm leading-7 text-white/75">
              Create your AURA account and enjoy a more personal way to
              discover the beauty essentials you love.
            </p>
          </div>
        </motion.div>

        {/* Registration form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex items-center justify-center px-6 py-14 sm:px-12 lg:px-16"
        >
          <div className="w-full max-w-md">

            {/* Brand */}
            <div className="mb-10 text-center">
              <Link
                to="/"
                className="font-display text-5xl tracking-[0.18em] text-[#4A192F]"
              >
                AURA
              </Link>

              <p className="mt-3 text-[10px] uppercase tracking-[0.3em] text-[#B98583]">
                Luxury in every detail
              </p>
            </div>

            {/* Heading */}
            <div className="mb-8">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98583]">
                Join AURA
              </p>

              <h1 className="font-display text-4xl text-[#4A192F] sm:text-5xl">
                Create your account.
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#806C75]">
                Become part of AURA and make every beauty purchase feel
                a little more special.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* First and last name */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
                  >
                    First Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                    />

                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="First name"
                      required
                      autoComplete="given-name"
                      disabled={loading}
                      className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-11 pr-3 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
                  >
                    Last Name
                  </label>

                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    required
                    autoComplete="family-name"
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 px-4 py-4 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-11 pr-4 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
                >
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                  />

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Your phone number"
                    required
                    autoComplete="tel"
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-11 pr-4 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-11 pr-12 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9A697A]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    required
                    autoComplete="new-password"
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-11 pr-12 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9A697A]"
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#806C75]">
                <input
                  type="checkbox"
                  name="terms"
                  checked={form.terms}
                  onChange={handleChange}
                  disabled={loading}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#4A192F]"
                />

                <span>
                  I agree to AURA's terms and conditions and privacy policy.
                </span>
              </label>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="border border-[#D8A9A8] bg-[#F6E4E3] px-4 py-3 text-xs leading-5 text-[#4A192F]"
                >
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}

                {!loading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            {/* Login link */}
            <p className="mt-8 text-center text-sm text-[#806C75]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#4A192F] underline underline-offset-4 transition hover:text-[#B98583]"
              >
                Sign In
              </Link>
            </p>

            <p className="mt-8 text-center text-xs text-[#9A858D]">
              <Link to="/" className="transition hover:text-[#4A192F]">
                ← Back to AURA
              </Link>
            </p>

          </div>
        </motion.div>
      </div>
    </main>
  )
}

export default Register
