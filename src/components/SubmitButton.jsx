import { ArrowRight, Loader2 } from 'lucide-react'

export function SubmitButton({ isSubmitting, disabled = false }) {
  const isDisabled = isSubmitting || disabled

  return (
    <button
      type="submit"
      disabled={isDisabled}
      aria-busy={isSubmitting}
      className="group relative flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-white px-5 text-[14.5px] font-semibold text-[#0a0a0a] shadow-[0_8px_24px_-12px_rgba(255,255,255,0.4)] transition-all duration-200 ease-out hover:-translate-y-[1px] hover:bg-white hover:shadow-[0_14px_34px_-10px_rgba(16,185,129,0.5)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:translate-y-0 disabled:hover:shadow-none"
    >
      {/* Subtle animated green-tinted light sweep on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-emerald-500/18 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />

      <span className="relative flex items-center gap-2">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" aria-hidden="true" />
            <span>Submitting Registration...</span>
          </>
        ) : (
          <>
            <span>Submit Registration</span>
            <ArrowRight
              className="h-4 w-4 text-[#0a0a0a] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-600"
              aria-hidden="true"
            />
          </>
        )}
      </span>
    </button>
  )
}
