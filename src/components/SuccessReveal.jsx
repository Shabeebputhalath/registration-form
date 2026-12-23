import { useEffect, useState } from 'react'

/**
 * Full-screen blank matte-black reveal sequence shown after successful registration:
 *   Stage 'submitted' → reveals: SUBMIT SUCCESSFULLY "{REGISTERED NAME}"
 *   Stage 'exiting'   → smoothly lifts & fades out the first line
 *   Stage 'welcome'   → reveals: WELCOME TO THE SESSION
 */
export function SuccessReveal({ record, onReset, onViewUpdates, skipAnimation = false }) {
  const [stage, setStage] = useState(skipAnimation ? 'welcome' : 'submitted')
  const [showActions, setShowActions] = useState(skipAnimation)

  useEffect(() => {
    if (skipAnimation) {
      setStage('welcome')
      setShowActions(true)
      return undefined
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setStage('both')
      setShowActions(true)
      return undefined
    }

    const exitTimer = window.setTimeout(() => {
      setStage('exiting')
    }, 2700)

    const welcomeTimer = window.setTimeout(() => {
      setStage('welcome')
    }, 3350)

    const actionsTimer = window.setTimeout(() => {
      setShowActions(true)
    }, 4350)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(welcomeTimer)
      window.clearTimeout(actionsTimer)
    }
  }, [skipAnimation])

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
          <div className={skipAnimation ? '' : 'animate-reveal-enter'}>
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

      {/* Action buttons fading in after the reveal completes */}
      <div
        className={`fixed bottom-8 left-1/2 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col items-center justify-center gap-2.5 transition-all duration-700 sm:w-auto sm:max-w-none sm:flex-row sm:gap-3 ${
          showActions
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={onReset}
          className="h-[40px] w-full cursor-pointer rounded-[9px] border border-white/[0.12] bg-[#101010] px-4 text-[12.5px] font-medium tracking-[0.02em] text-zinc-300 transition-all duration-200 hover:border-white/[0.25] hover:bg-[#181818] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 sm:w-auto"
        >
          Register another participant
        </button>

        <button
          type="button"
          onClick={onViewUpdates}
          className="h-[40px] w-full cursor-pointer rounded-[9px] bg-white px-5 text-[12.5px] font-semibold tracking-[0.02em] text-[#0a0a0a] transition-all duration-200 hover:bg-emerald-100 hover:shadow-[0_0_24px_-6px_rgba(16,185,129,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 sm:w-auto"
        >
          View Updates
        </button>
      </div>
    </div>
  )
}
