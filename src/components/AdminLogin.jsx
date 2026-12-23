import { useState } from 'react'
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react'
import { signInAdmin } from '../services/adminService.js'

export function AdminLogin({ onBack, onAuthenticated }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const session = await signInAdmin({ email, password })
      onAuthenticated?.(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-black px-4 py-10">
      {/* Subtle emerald ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-600/20 blur-[120px]"
      />

      <div className="animate-fade-up relative z-10 w-full max-w-[410px]">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-md"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Registration</span>
        </button>

        <div className="rounded-[20px] border border-white/[0.08] bg-[#0c0c0c] p-7 shadow-[0_30px_70px_-24px_rgba(0,0,0,0.95)] sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/12 text-emerald-400">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-white">
              Admin Panel
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[#8f8f8f]">
              Sign in with your Supabase admin account to view registrations.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="admin-email"
                className="block text-[13px] font-medium text-zinc-100"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Enter admin email"
                autoComplete="email"
                disabled={isSubmitting}
                className="h-[46px] w-full rounded-[10px] border border-white/[0.06] bg-[#161616] px-4 text-[14px] text-white placeholder:text-[#737373] caret-emerald-400 transition-all duration-200 hover:border-white/[0.15] focus:border-emerald-500/75 focus:bg-[#1a1a1a] focus:outline-none focus:ring-4 focus:ring-emerald-500/18 disabled:opacity-60"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="admin-password"
                className="block text-[13px] font-medium text-zinc-100"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  className="h-[46px] w-full rounded-[10px] border border-white/[0.06] bg-[#161616] pl-4 pr-11 text-[14px] text-white placeholder:text-[#737373] caret-emerald-400 transition-all duration-200 hover:border-white/[0.15] focus:border-emerald-500/75 focus:bg-[#1a1a1a] focus:outline-none focus:ring-4 focus:ring-emerald-500/18 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 transition-colors hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[10px] border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-white px-5 text-[14px] font-semibold text-[#0a0a0a] transition-all duration-150 hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-700" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
