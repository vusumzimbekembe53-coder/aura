
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    email: '',
    password: '',
    remember: false,
  })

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
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed. Please try again.')
      }

      if (!data.token || !data.user) {
        throw new Error('The server returned an incomplete login response.')
      }

      // Save authentication through the shared context.
      login(data.token, data.user, form.remember)

      // Redirect according to the user's role.
      if (data.user.role === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/account', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F6E4E3] px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-6xl overflow-hidden bg-[#F8EDE8] shadow-[0_20px_70px_rgba(74,25,47,0.08)] md:grid-cols-2">

        {/* Image panel */}
        <motion.div
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="relative hidden min-h-[680px] overflow-hidden md:block"
        >
          <img
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200&q=85"
            alt="Luxury beauty editorial"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#321020]/85 via-[#321020]/10 to-transparent" />

          <div className="absolute bottom-0 left-0 p-12 text-white">
            <Sparkles size={25} className="mb-6 text-[#D8A9A8]" />

            <p className="mb-4 text-[10px] uppercase tracking-[0.4em] text-[#F6E4E3]">
              The AURA Experience
            </p>

            <h2 className="mb-5 max-w-sm font-display text-5xl leading-[1.05]">
              Beauty begins with the way you feel.
            </h2>

            <p className="max-w-sm text-sm leading-7 text-white/75">
              Discover beauty essentials chosen to make every detail feel
              special. Welcome back to AURA.
            </p>
          </div>
        </motion.div>

        {/* Login form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex items-center justify-center px-6 py-16 sm:px-12 lg:px-16"
        >
          <div className="w-full max-w-md">

            <div className="mb-12 text-center">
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

            <div className="mb-9">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98583]">
                Welcome Back
              </p>

              <h1 className="font-display text-4xl text-[#4A192F] sm:text-5xl">
                Sign in to your account.
              </h1>

              <p className="mt-4 text-sm leading-7 text-[#806C75]">
                Welcome back. Enter your details to access your AURA account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A192F]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-12 pr-4 text-sm text-[#38232D] outline-none transition focus:border-[#4A192F] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A192F]"
                  >
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#9A697A] transition hover:text-[#4A192F]"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B98583]"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-12 pr-12 text-sm text-[#38232D] outline-none transition focus:border-[#4A192F] disabled:opacity-60"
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

              {/* Remember me */}
              <label className="flex cursor-pointer items-center gap-3 text-xs text-[#806C75]">
                <input
                  type="checkbox"
                  name="remember"
                  checked={form.remember}
                  onChange={handleChange}
                  disabled={loading}
                  className="h-4 w-4 accent-[#4A192F]"
                />
                Remember me
              </label>

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="border border-red-200 bg-red-50 px-4 py-3 text-xs leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Sign In'}

                {!loading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="my-9 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E8D4D2]" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#B98583]">
                New to AURA?
              </span>
              <div className="h-px flex-1 bg-[#E8D4D2]" />
            </div>

            <Link
              to="/register"
              className="flex w-full items-center justify-center border border-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#4A192F] transition hover:bg-[#4A192F] hover:text-white"
            >
              Create an Account
            </Link>

            <p className="mt-10 text-center text-xs text-[#9A858D]">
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

export default Login
