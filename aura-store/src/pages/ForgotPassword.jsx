
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    setError('')

    // Password reset email functionality will be connected to the backend later.
    setSubmitted(true)
  }

  return (
    <main className="min-h-screen bg-[#F6E4E3] px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-6xl overflow-hidden bg-[#F8EDE8] shadow-[0_20px_70px_rgba(74,25,47,0.08)] md:grid-cols-2">

        {/* Editorial image */}
        <motion.div
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="relative hidden min-h-[650px] overflow-hidden md:block"
        >
          <img
            src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&q=85"
            alt="Luxury beauty editorial portrait"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#321020]/90 via-[#321020]/15 to-transparent" />

          <div className="absolute bottom-0 left-0 p-12 text-white">
            <Sparkles size={25} className="mb-6 text-[#D8A9A8]" />

            <p className="mb-4 text-[10px] uppercase tracking-[0.4em] text-[#F6E4E3]">
              AURA Beauty
            </p>

            <h2 className="mb-5 max-w-sm font-display text-5xl leading-[1.05]">
              Your beauty journey is worth remembering.
            </h2>

            <p className="max-w-sm text-sm leading-7 text-white/75">
              A little help getting back to the things that make you feel
              beautiful.
            </p>
          </div>
        </motion.div>

        {/* Reset form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex items-center justify-center px-6 py-20 sm:px-12 lg:px-16"
        >
          <div className="w-full max-w-md">

            {/* Brand */}
            <div className="mb-14 text-center">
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

            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.div
                  key="reset-form"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Icon */}
                  <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-full bg-[#F6E4E3] text-[#4A192F]">
                    <ShieldCheck size={25} strokeWidth={1.5} />
                  </div>

                  {/* Heading */}
                  <div className="mb-9">
                    <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98583]">
                      Account Recovery
                    </p>

                    <h1 className="font-display text-4xl leading-tight text-[#4A192F] sm:text-5xl">
                      Forgot your password?
                    </h1>

                    <p className="mt-5 text-sm leading-7 text-[#806C75]">
                      It happens. Enter the email address associated with
                      your AURA account and we'll help you get back in.
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-6">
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
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setError('')
                          }}
                          placeholder="you@example.com"
                          required
                          autoComplete="email"
                          className="w-full border border-[#E8D4D2] bg-white/60 py-4 pl-12 pr-4 text-sm text-[#38232D] outline-none transition focus:border-[#4A192F]"
                        />
                      </div>
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="border border-[#D8A9A8] bg-[#F6E4E3] px-4 py-3 text-xs text-[#4A192F]"
                      >
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="group flex w-full items-center justify-center gap-3 bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-[#321020]"
                    >
                      Send Reset Instructions

                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </button>
                  </form>

                  <div className="mt-9 text-center">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 text-xs text-[#806C75] transition hover:text-[#4A192F]"
                    >
                      <ArrowLeft size={15} />
                      Back to Sign In
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                  className="text-center"
                >
                  <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-[#E9EFE4] text-[#6D8060]">
                    <CheckCircle2 size={30} strokeWidth={1.5} />
                  </div>

                  <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98583]">
                    Request Submitted
                  </p>

                  <h1 className="font-display text-4xl text-[#4A192F] sm:text-5xl">
                    Check your inbox.
                  </h1>

                  <p className="mt-5 text-sm leading-7 text-[#806C75]">
                    If an account exists for{' '}
                    <span className="font-semibold text-[#4A192F]">
                      {email}
                    </span>
                    , password reset instructions will be sent to that address
                    once this feature is connected.
                  </p>

                  <div className="mt-8 border border-[#E8D4D2] bg-white/50 p-5 text-left">
                    <p className="text-xs font-semibold text-[#4A192F]">
                      What's next?
                    </p>

                    <p className="mt-2 text-xs leading-6 text-[#806C75]">
                      Check your email for a password reset link. Follow the
                      instructions to choose a new password.
                    </p>
                  </div>

                  <Link
                    to="/login"
                    className="group mt-8 flex w-full items-center justify-center gap-3 bg-[#4A192F] px-6 py-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-[#321020]"
                  >
                    Return to Sign In
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 text-xs text-[#9A697A] underline underline-offset-4 transition hover:text-[#4A192F]"
                  >
                    Try another email address
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="mt-12 text-center text-xs text-[#9A858D]">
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

export default ForgotPassword
