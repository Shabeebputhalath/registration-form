import { useEffect, useState } from 'react'

/**
 * Full-screen blank matte-black reveal sequence shown after successful registration:
 *   Stage 'submitted' → reveals: SUBMIT SUCCESSFULLY "{REGISTERED NAME}"
 *   Stage 'exiting'   → smoothly lifts & fades out the first line
 *   Stage 'welcome'   → reveals: WELCOME TO THE SESSION
 */
export function SuccessReveal({ record, onReset }) {
  const [stage, setStage] = useState('submitted')
  const [showReset, setShowReset] = useState(false)

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setStage('both')
      setShowReset(true)
      return undefined
    }

    const exitTimer = window.setTimeout(() => {
      setStage('exiting')
    }, 2700)

    const welcomeTimer = window.setTimeout(() => {
      setStage('welcome')
    }, 3350)

    const resetTimer = window.setTimeout(() => {
      setShowReset(true)
    }, 4550)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(welcomeTimer)
      window.clearTimeout(resetTimer)
    }
  }, [])

  const displayName = record.name.trim()

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-black px-6 text-center selection:bg-emerald-500/35 selection:text-white"
    >
      {/* Ultra-subtle emerald ambient breath on pure black */}
      <div
        aria-hidden="true"
        className="animate-welcome-glow pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[640px] rounded-full bg-emerald-600/20 blur-[120px]"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center justify-center">
        {/* Reduced-motion accessible fallback showing both messages cleanly */}
        {stage === 'both' ? (
          <div className="space-y-6">
            <h1 className="font-display text-balance text-2xl font-semibold uppercase tracking-[0.06em] text-white sm:text-4xl md:text-5xl">
              Submit Successfully{' '}
              <span className="text-emerald-400">&ldquo;{displayName}&rdquo;</span>
            </h1>
            <p className="font-display text-balance text-3xl font-bold uppercase tracking-[0.08em] text-white sm:text-5xl md:text-6xl">
              Welcome to the Session
            </p>
          </div>
        ) : stage === 'submitted' || stage === 'exiting' ? (
          /* Beat 1: SUBMIT SUCCESSFULLY "{REGISTERED NAME}" */
          <div
            className={
              stage === 'exiting' ? 'animate-reveal-exit' : 'animate-reveal-enter'
            }
          >
            <h1 className="font-display text-balance text-[1.6rem] font-semibold uppercase leading-[1.3] tracking-[0.08em] text-white sm:text-[2.45rem] md:text-[3.1rem]">
              Submit Successfully{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-green-300 bg-clip-text text-transparent">
                &ldquo;{displayName}&rdquo;
              </span>
            </h1>

            <div
              aria-hidden="true"
              className="animate-reveal-line mx-auto mt-6 h-px w-36 bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent sm:w-52"
            />
          </div>
        ) : (
          /* Beat 2: WELCOME TO THE SESSION */
          <div className="animate-reveal-enter">
            <h1 className="font-display text-balance text-[2rem] font-bold uppercase leading-[1.14] tracking-[0.09em] sm:text-[3.25rem] md:text-[4.25rem]">
              <span className="bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
                Welcome to the Session
              </span>
            </h1>

            <div
              aria-hidden="true"
              className="animate-reveal-line mx-auto mt-7 h-px w-28 bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent sm:w-44"
            />
          </div>
        )}
      </div>

      {/* Whisper-quiet reset button appearing after the reveal finishes */}
      <button
        type="button"
        onClick={onReset}
        className={`fixed bottom-8 left-1/2 -translate-x-1/2 cursor-pointer text-[12.5px] font-medium tracking-[0.04em] text-zinc-600 transition-all duration-700 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 rounded-md px-3 py-1.5 ${
          showReset
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-2 opacity-0'
        }`}
      >
        Register another participant
      </button>
    </div>
  )
}
