import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import { SESSION_CONFIG } from '../config/sessionConfig.js'
import { fetchRegistrations } from '../services/registrationService.js'
import { LEVEL_OPTIONS, normalizeAdmissionNumber } from '../utils/validation.js'

function getTimeRemaining(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)
  return { total: diff, days, hours, minutes, seconds }
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

function formatSubmittedTime(isoString) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoString))
  } catch {
    return 'Just now'
  }
}

export function UpdatesPage({ record, onBack, onRegisterAnother }) {
  const [countdown, setCountdown] = useState(() => getTimeRemaining(SESSION_CONFIG.startAt))
  const [registrations, setRegistrations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getTimeRemaining(SESSION_CONFIG.startAt))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const loadRegistrations = useCallback(async ({ manual = false } = {}) => {
    if (manual) setIsRefreshing(true)
    else setIsLoading(true)
    setLoadError('')

    try {
      const rows = await fetchRegistrations()
      setRegistrations(rows)
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Could not load registered users.',
      )
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadRegistrations()
  }, [loadRegistrations])

  const stats = useMemo(() => {
    const levels = { Beginner: 0, Intermediate: 0, Expert: 0 }
    const classes = {}
    for (const row of registrations) {
      if (row.level in levels) levels[row.level] += 1
      const cls = String(row.studentClass ?? '').trim()
      if (cls) classes[cls] = (classes[cls] ?? 0) + 1
    }
    return {
      total: registrations.length,
      levels,
      classEntries: Object.entries(classes).sort((a, b) => b[1] - a[1]),
    }
  }, [registrations])

  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return registrations
    return registrations.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.studentClass.toLowerCase().includes(q) ||
        row.admissionNumber.toLowerCase().includes(q) ||
        row.level.toLowerCase().includes(q),
    )
  }, [registrations, searchQuery])

  const myAdmissionNormalized = normalizeAdmissionNumber(record.admissionNumber)
  const levelMeta = LEVEL_OPTIONS.find((opt) => opt.value === record.level)

  const countdownUnits =
    countdown.days > 0
      ? [
          { label: 'Days', value: pad2(countdown.days) },
          { label: 'Hours', value: pad2(countdown.hours) },
          { label: 'Minutes', value: pad2(countdown.minutes) },
          { label: 'Seconds', value: pad2(countdown.seconds) },
        ]
      : [
          { label: 'Hours', value: pad2(countdown.hours) },
          { label: 'Minutes', value: pad2(countdown.minutes) },
          { label: 'Seconds', value: pad2(countdown.seconds) },
        ]

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden bg-black px-4 py-8 text-white sm:px-6 sm:py-12">
      {/* Subtle top green atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-[-160px] h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-emerald-600/18 blur-[120px]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-6">
        {/* Minimal top bar */}
        <div className="animate-fade-up flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[9px] border border-white/[0.1] bg-[#121212] px-3.5 py-2 text-[13px] font-medium text-zinc-300 transition-colors hover:border-emerald-500/40 hover:bg-[#181818] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11.5px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>{SESSION_CONFIG.statusLabel}</span>
          </span>
        </div>

        {/* Heading */}
        <header className="animate-fade-up">
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.03em] text-white sm:text-[34px]">
            Session Updates
          </h1>
          <p className="mt-1.5 text-[14px] text-[#8f8f8f]">
            {SESSION_CONFIG.title} &middot; {SESSION_CONFIG.displayDate}
          </p>
        </header>

        {/* 1. Live 1-Hour Registration Countdown */}
        <section
          aria-labelledby="countdown-heading"
          className="green-hero-panel animate-fade-up-delay-1 relative overflow-hidden rounded-[20px] border border-white/[0.08] p-6 sm:p-7"
        >
          <div aria-hidden="true" className="green-panel-sheen pointer-events-none absolute inset-0" />

          <div className="relative z-10">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-emerald-200/90">
                <CalendarClock className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <h2 id="countdown-heading">Registration Countdown</h2>
              </div>
              {countdown.total === 0 ? (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-black">
                  Time&rsquo;s Up
                </span>
              ) : (
                <span className="font-mono text-[11.5px] text-emerald-100/80">
                  1-hour window
                </span>
              )}
            </div>

            <div
              className={`grid gap-3 sm:gap-4 ${
                countdownUnits.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
              }`}
            >
              {countdownUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center justify-center rounded-[14px] border border-white/[0.12] bg-black/35 px-2 py-4 backdrop-blur-md sm:py-6"
                >
                  <span className="font-mono text-[30px] font-semibold leading-none tracking-[-0.02em] text-white sm:text-[46px]">
                    {unit.value}
                  </span>
                  <span className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.14em] text-emerald-100/75 sm:text-[11.5px]">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Summary Grid: Your Registration + Live Overview */}
        <div className="animate-fade-up-delay-2 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Your Registration Details */}
          <section
            aria-labelledby="your-details-heading"
            className="rounded-[18px] border border-white/[0.08] bg-[#0f0f0f] p-5 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2
                id="your-details-heading"
                className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white"
              >
                Your Registration
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11.5px] font-medium text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Confirmed
              </span>
            </div>

            <dl className="divide-y divide-white/[0.06] text-[13.5px]">
              <div className="flex items-center justify-between gap-3 py-3 first:pt-1">
                <dt className="text-[#8a8a8a]">Name</dt>
                <dd className="truncate font-medium text-white">{record.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-[#8a8a8a]">Class</dt>
                <dd className="font-medium text-zinc-100">{record.studentClass}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-[#8a8a8a]">Admission No.</dt>
                <dd className="font-mono text-[13px] font-medium text-zinc-100">
                  {record.admissionNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="text-[#8a8a8a]">Level</dt>
                <dd>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[12px] font-medium text-emerald-100">
                    {levelMeta && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${levelMeta.dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    {record.level}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
                <dt className="text-[#8a8a8a]">Submitted</dt>
                <dd className="text-[12.5px] text-zinc-300">
                  {formatSubmittedTime(record.submittedAt)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Live Overview Counts */}
          <section
            aria-labelledby="stats-heading"
            className="flex flex-col rounded-[18px] border border-white/[0.08] bg-[#0f0f0f] p-5 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2
                id="stats-heading"
                className="flex items-center gap-2 font-display text-[17px] font-semibold tracking-[-0.02em] text-white"
              >
                <Users className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Live Overview</span>
              </h2>
              {!isLoading && !loadError && (
                <span className="font-mono text-[12px] text-emerald-300">
                  {stats.total} registered
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-3 py-2">
                <div className="h-9 animate-pulse rounded-[10px] bg-white/[0.05]" />
                <div className="h-8 animate-pulse rounded-[8px] bg-white/[0.04]" />
                <div className="h-8 animate-pulse rounded-[8px] bg-white/[0.04]" />
              </div>
            ) : loadError ? (
              <p className="rounded-[10px] border border-white/[0.06] bg-[#161616] px-3.5 py-3 text-[12.5px] text-zinc-400">
                Could not load live overview right now.
              </p>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-5">
                <div className="space-y-3">
                  {LEVEL_OPTIONS.map((option) => {
                    const count = stats.levels[option.value] ?? 0
                    const pct =
                      stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                    return (
                      <div key={option.value} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[12.5px]">
                          <span className="flex items-center gap-2 text-zinc-300">
                            <span
                              className={`h-2 w-2 rounded-full ${option.dotClass}`}
                              aria-hidden="true"
                            />
                            {option.label}
                          </span>
                          <span className="font-mono text-zinc-400">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-green-600 to-emerald-400 transition-all duration-700"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>

                {stats.classEntries.length > 0 && (
                  <div className="border-t border-white/[0.07] pt-3.5">
                    <p className="mb-2 text-[11.5px] font-medium uppercase tracking-[0.08em] text-[#8a8a8a]">
                      By Class
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {stats.classEntries.map(([className, count]) => (
                        <span
                          key={className}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#161616] px-2.5 py-1 text-[12px] text-zinc-200"
                        >
                          <span>{className}</span>
                          <span className="font-mono text-[11px] text-emerald-400">
                            {count}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* 3. Full Scrollable Registered Users List */}
        <section
          aria-labelledby="registered-list-heading"
          className="animate-fade-up-delay-3 overflow-hidden rounded-[18px] border border-white/[0.08] bg-[#0f0f0f]"
        >
          {/* List header + search + refresh */}
          <div className="flex flex-col gap-3 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2
                id="registered-list-heading"
                className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white"
              >
                Registered Users
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#8a8a8a]">
                {isLoading
                  ? 'Loading registrations...'
                  : `Showing ${filteredRegistrations.length} of ${registrations.length} registered`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, class, no..."
                  aria-label="Search registered users"
                  className="h-[36px] w-full rounded-[9px] border border-white/[0.08] bg-[#161616] pl-8.5 pr-3 text-[13px] text-white placeholder:text-[#737373] transition-colors focus:border-emerald-500/70 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <button
                type="button"
                onClick={() => loadRegistrations({ manual: true })}
                disabled={isRefreshing || isLoading}
                aria-label="Refresh registrations list"
                className="inline-flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[9px] border border-white/[0.08] bg-[#161616] text-zinc-300 transition-colors hover:border-emerald-500/45 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Scrollable content area */}
          {isLoading ? (
            <div className="space-y-2.5 p-5 sm:p-6">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-[10px] bg-white/[0.04]"
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="p-6 text-center text-[13.5px] text-rose-300">
              {loadError}
            </div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[#8a8a8a]">
              {searchQuery
                ? 'No registered users match your search.'
                : 'No registrations yet.'}
            </div>
          ) : (
            <div className="custom-scrollbar max-h-[460px] overflow-y-auto">
              {/* Desktop / Tablet sticky table */}
              <table className="hidden w-full border-collapse text-left text-[13.5px] sm:table">
                <thead className="sticky top-0 z-10 border-b border-white/[0.07] bg-[#141414]/95 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8a8a8a] backdrop-blur-md">
                  <tr>
                    <th scope="col" className="w-12 py-3 pl-6 pr-2">
                      #
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Name
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Class
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Admission No.
                    </th>
                    <th scope="col" className="px-3 py-3">
                      Level
                    </th>
                    <th scope="col" className="py-3 pl-3 pr-6 text-right">
                      Registered
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredRegistrations.map((row, index) => {
                    const rowLevel = LEVEL_OPTIONS.find((opt) => opt.value === row.level)
                    const isCurrentUser =
                      normalizeAdmissionNumber(row.admissionNumber) ===
                      myAdmissionNormalized

                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors ${
                          isCurrentUser
                            ? 'bg-emerald-500/[0.08]'
                            : 'hover:bg-white/[0.025]'
                        }`}
                      >
                        <td className="py-3.5 pl-6 pr-2 font-mono text-[12px] text-[#737373]">
                          {index + 1}
                        </td>
                        <td className="px-3 py-3.5 font-medium text-white">
                          <span className="inline-flex items-center gap-2">
                            <span>{row.name}</span>
                            {isCurrentUser && (
                              <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-300">
                                You
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="px-3 py-3.5 text-zinc-200">
                          {row.studentClass}
                        </td>
                        <td className="px-3 py-3.5 font-mono text-[13px] text-zinc-200">
                          {row.admissionNumber}
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.04] px-2.5 py-0.5 text-[12px] font-medium text-zinc-100">
                            {rowLevel && (
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${rowLevel.dotClass}`}
                                aria-hidden="true"
                              />
                            )}
                            {row.level}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 pr-6 text-right text-[12px] text-[#8a8a8a]">
                          {formatSubmittedTime(row.createdAt)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {/* Mobile scrollable stacked cards */}
              <ul className="divide-y divide-white/[0.06] sm:hidden">
                {filteredRegistrations.map((row, index) => {
                  const rowLevel = LEVEL_OPTIONS.find((opt) => opt.value === row.level)
                  const isCurrentUser =
                    normalizeAdmissionNumber(row.admissionNumber) ===
                    myAdmissionNormalized

                  return (
                    <li
                      key={row.id}
                      className={`p-4 ${isCurrentUser ? 'bg-emerald-500/[0.08]' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 truncate text-[14px] font-medium text-white">
                            <span className="font-mono text-[11.5px] text-[#737373]">
                              #{index + 1}
                            </span>
                            <span className="truncate">{row.name}</span>
                            {isCurrentUser && (
                              <span className="shrink-0 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-300">
                                You
                              </span>
                            )}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12.5px] text-zinc-400">
                            <span>{row.studentClass}</span>
                            <span className="text-white/20">&middot;</span>
                            <span className="font-mono text-[12px] text-zinc-300">
                              Adm: {row.admissionNumber}
                            </span>
                          </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.04] px-2.5 py-0.5 text-[11.5px] font-medium text-zinc-100">
                          {rowLevel && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${rowLevel.dotClass}`}
                              aria-hidden="true"
                            />
                          )}
                          {row.level}
                        </span>
                      </div>

                      <p className="mt-2 text-[11.5px] text-[#7a7a7a]">
                        {formatSubmittedTime(row.createdAt)}
                      </p>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </section>

        {/* 4. Guest Info & Register Another CTA */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-[18px] border border-white/[0.08] bg-[#0f0f0f] p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-emerald-500/25 bg-emerald-500/12">
              <Sparkles className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold text-white">
                Guest Speaker: {SESSION_CONFIG.guestName}
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#8a8a8a]">
                Designer who codes &middot; 7+ years shipping web, app, SEO, design &amp;
                video work.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRegisterAnother}
            className="inline-flex h-[42px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-white px-4 text-[13.5px] font-semibold text-[#0a0a0a] transition-all duration-150 hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 sm:w-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Register another participant</span>
          </button>
        </section>
      </div>
    </main>
  )
}
