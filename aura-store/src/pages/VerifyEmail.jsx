
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Mail, ShieldCheck, RefreshCw } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function VerifyEmail() {
  const location = useLocation()
  const navigate = useNavigate()

  const [email, setEmail] = useState(location.state?.email || '')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (!/^\d{6}$/.test(code)) {
      setError('Please enter the six-digit verification code.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/verify-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Email verification failed.')
      }

      setMessage(data.message || 'Your email has been verified successfully.')

      setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: {
            email: email.trim().toLowerCase(),
            message: 'Your email has been verified. You can now sign in.',
          },
        })
      }, 1500)
    } catch (err) {
      setError(err.message || 'Unable to verify your email.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Please enter your email address first.')
      return
    }

    setResending(true)

    try {
      const response = await fetch(`${API_URL}/auth/resend-verification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to resend verification code.')
      }

      setMessage(data.message || 'A new verification code has been sent.')
    } catch (err) {
      setError(err.message || 'Unable to resend verification code.')
    } finally {
      setResending(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6E4E3] px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg bg-[#F8EDE8] px-6 py-12 shadow-[0_20px_70px_rgba(74,25,47,0.08)] sm:px-12"
      >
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

        <div className="mb-8 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
            <ShieldCheck size={30} />
          </div>

          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98583]">
            Account Security
          </p>

          <h1 className="font-display text-4xl text-[#4A192F]">
            Verify your email.
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#806C75]">
            Enter the six-digit code we sent to your email address to activate
            your AURA account.
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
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
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                disabled={loading || resending}
                className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-11 pr-4 text-sm outline-none transition focus:border-[#4A192F] disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="code"
              className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4A192F]"
            >
              Six-Digit Verification Code
            </label>

            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                setError('')
              }}
              placeholder="000000"
              required
              disabled={loading}
              className="w-full border border-[#E8D4D2] bg-white/60 px-4 py-5 text-center text-2xl tracking-[0.6em] text-[#4A192F] outline-none transition focus:border-[#4A192F] disabled:opacity-60"
            />

            <p className="mt-2 text-xs text-[#9A858D]">
              Your verification code expires after 10 minutes.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="border border-[#D8A9A8] bg-[#F6E4E3] px-4 py-3 text-xs leading-5 text-[#4A192F]"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="border border-[#B98583] bg-white/60 px-4 py-3 text-xs leading-5 text-[#4A192F]"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || resending}
            className="group flex w-full items-center justify-center gap-3 bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-[#321020] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Verify Email'}

            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={loading || resending}
          className="mt-6 flex w-full items-center justify-center gap-2 text-xs font-semibold text-[#4A192F] transition hover:text-[#B98583] disabled:opacity-50"
        >
          <RefreshCw size={14} className={resending ? 'animate-spin' : ''} />
          {resending ? 'Sending...' : 'Resend verification code'}
        </button>

        <p className="mt-8 text-center text-sm text-[#806C75]">
          Already verified?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#4A192F] underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  )
}

export default VerifyEmail
