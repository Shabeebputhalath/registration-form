import { Check } from 'lucide-react'

const STEPS = [
  { number: 1, title: 'Enter your\ndetails' },
  { number: 2, title: 'Select your\nlevel' },
  { number: 3, title: 'Confirm\nregistration' },
]

export function GuestIntro({ activeStep = 1, isComplete = false }) {
  return (
    <aside
      aria-label="Guest introduction"
      className="green-hero-panel animate-panel-reveal relative flex min-h-[390px] w-full flex-col justify-end overflow-hidden rounded-[22px] border border-white/[0.06] p-6 sm:rounded-[24px] sm:p-9 lg:min-h-full lg:p-11 xl:p-14"
    >
      {/* Subtle drifting green glow orbs for living depth */}
      <div
        aria-hidden="true"
        className="animate-orb-a pointer-events-none absolute bottom-[-8%] right-[-8%] h-[62%] w-[68%] rounded-full bg-emerald-600/30 blur-[95px]"
      />
      <div
        aria-hidden="true"
        className="animate-orb-b pointer-events-none absolute left-[-10%] top-[-10%] h-[48%] w-[52%] rounded-full bg-green-950/50 blur-[90px]"
      />

      {/* Glossy depth sheen overlay */}
      <div aria-hidden="true" className="green-panel-sheen pointer-events-none absolute inset-0" />

      {/* Lower-anchored content mirroring the reference composition */}
      <div className="relative z-10 flex w-full flex-col gap-7 sm:gap-9 lg:gap-11">
        {/* Heading + Introduction row aligned on the bottom baseline */}
        <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] md:gap-7">
          <div className="animate-fade-up-delay-1">
            <p className="mb-2.5 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-200/90">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.95)]"
              />
              <span>Meet Our Guest</span>
            </p>
            <h1 className="text-balance font-display text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.035em] text-white sm:text-[2.75rem] lg:text-[2.9rem] xl:text-[3.3rem]">
              Salman Faizy Kavanur
            </h1>
          </div>

          <p className="animate-fade-up-delay-2 max-w-[360px] text-[13.5px] leading-[1.65] text-white/78 sm:text-[14px] md:justify-self-end md:pb-1">
            &ldquo;Hi, I&rsquo;m Salman &mdash; a designer who codes. For 7+ years
            I&rsquo;ve shipped fast, conversion-focused web, app, SEO, design &amp; video
            work for clients from Malappuram to the world.&rdquo;
          </p>
        </div>

        {/* 3 Step Cards mirroring reference white active card + 2 frosted glass cards */}
        <ol
          aria-label="Registration steps"
          className="animate-fade-up-delay-3 grid grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-4"
        >
          {STEPS.map((step) => {
            const isActive = isComplete ? step.number === 3 : activeStep === step.number
            const isDone = isComplete ? step.number < 3 : step.number < activeStep

            return (
              <li
                key={step.number}
                aria-current={isActive ? 'step' : undefined}
                className={`group flex min-h-[112px] flex-col justify-between rounded-[14px] p-3.5 transition-all duration-300 ease-out hover:-translate-y-0.5 sm:min-h-[132px] sm:rounded-[16px] sm:p-4 lg:min-h-[144px] lg:p-5 ${
                  isActive
                    ? 'animate-step-pop bg-white text-[#111111] shadow-[0_18px_36px_-14px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.6)]'
                    : 'border border-white/[0.11] bg-white/[0.1] text-white/80 backdrop-blur-md hover:border-white/[0.2] hover:bg-white/[0.15]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold transition-all duration-300 ${
                    isActive
                      ? 'bg-[#0e0e0e] text-white shadow-[0_2px_8px_rgba(0,0,0,0.28)]'
                      : isDone
                        ? 'bg-emerald-500 text-black shadow-[0_0_14px_rgba(16,185,129,0.5)]'
                        : 'bg-white/[0.2] text-white/95'
                  }`}
                >
                  {isDone ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />
                  ) : (
                    step.number
                  )}
                </span>

                <span
                  className={`mt-4 whitespace-pre-line text-[12px] leading-[1.35] tracking-[-0.01em] transition-colors duration-200 sm:text-[13.5px] lg:text-[14.5px] ${
                    isActive ? 'font-semibold text-[#111111]' : 'font-medium text-white/80 group-hover:text-white'
                  }`}
                >
                  {step.title}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </aside>
  )
}
