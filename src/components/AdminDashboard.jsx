import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Download,
  GraduationCap,
  Layers,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import {
  deleteRegistration,
  exportRegistrationsCsv,
  fetchRegistrations,
  signOutAdmin,
} from '../services/adminService.js'
import { ALLOWED_CLASSES, LEVEL_OPTIONS } from '../utils/validation.js'

const LEVEL_MAP = Object.fromEntries(LEVEL_OPTIONS.map((opt) => [opt.value, opt]))

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function AdminDashboard({ user, onBack, onSignedOut }) {
  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [classFilter, setClassFilter] = useState('ALL')
  const [levelFilter, setLevelFilter] = useState('ALL')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }
    setError('')

    try {
      const data = await fetchRegistrations()
      setRows(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch registrations.')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Include both canonical classes and any legacy class values (e.g., "5")
  const allClassOptions = useMemo(() => {
    const extras = new Set()
    for (const row of rows) {
      if (row.class && !ALLOWED_CLASSES.includes(row.class)) {
        extras.add(row.class)
      }
    }
    return [...ALLOWED_CLASSES, ...Array.from(extras).sort()]
  }, [rows])

  const stats = useMemo(() => {
    const levelCounts = { Beginner: 0, Intermediate: 0, Expert: 0 }
    const classCounts = {}

    for (const cls of ALLOWED_CLASSES) {
      classCounts[cls] = 0
    }

    for (const row of rows) {
      if (row.level in levelCounts) {
        levelCounts[row.level] += 1
      }
      classCounts[row.class] = (classCounts[row.class] || 0) + 1
    }

    return {
      total: rows.length,
      levelCounts,
      classCounts,
    }
  }, [rows])

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return rows.filter((row) => {
      if (classFilter !== 'ALL' && row.class !== classFilter) return false
      if (levelFilter !== 'ALL' && row.level !== levelFilter) return false
      if (!q) return true
      return (
        row.name.toLowerCase().includes(q) ||
        row.admission_number.toLowerCase().includes(q) ||
        row.class.toLowerCase().includes(q)
      )
    })
  }, [rows, searchQuery, classFilter, levelFilter])

  const hasActiveFilters =
    searchQuery.trim() !== '' || classFilter !== 'ALL' || levelFilter !== 'ALL'

  async function handleDelete(id) {
    setDeletingId(id)
    setError('')
    try {
      await deleteRegistration(id)
      setRows((prev) => prev.filter((row) => row.id !== id))
      setConfirmDeleteId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete registration.')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSignOut() {
    await signOutAdmin()
    onSignedOut?.()
  }

  function clearFilters() {
    setSearchQuery('')
    setClassFilter('ALL')
    setLevelFilter('ALL')
  }

  return (
    <div className="min-h-dvh w-full bg-black text-white">
      {/* Subtle top emerald glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[280px] bg-gradient-to-b from-emerald-950/45 via-emerald-950/10 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Top bar */}
        <header className="mb-8 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-emerald-300/90">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Programme Admin</span>
            </div>
            <h1 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-white sm:text-[30px]">
              Registrations Dashboard
            </h1>
            <p className="mt-1 text-[13.5px] text-[#8f8f8f]">
              Guest: Salman Faizy Kavanur
              {user?.email ? ` • Signed in as ${user.email}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[9px] border border-white/[0.1] bg-[#121212] px-3.5 text-[13px] font-medium text-zinc-200 transition-colors hover:border-white/[0.2] hover:bg-[#191919] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Registration Form</span>
            </button>

            <button
              type="button"
              onClick={() => loadData({ silent: true })}
              disabled={isLoading || isRefreshing}
              className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[9px] border border-white/[0.1] bg-[#121212] px-3.5 text-[13px] font-medium text-zinc-200 transition-colors hover:border-emerald-500/40 hover:bg-[#191919] hover:text-white disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => exportRegistrationsCsv(filteredRows)}
              disabled={filteredRows.length === 0}
              className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[9px] bg-white px-3.5 text-[13px] font-semibold text-[#0a0a0a] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-[9px] border border-white/[0.1] bg-transparent px-3 text-[13px] font-medium text-zinc-400 transition-colors hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Stats overview */}
        <section
          aria-label="Registration summary statistics"
          className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-3"
        >
          {/* Total registrations hero card */}
          <div className="green-hero-panel relative overflow-hidden rounded-[18px] border border-white/[0.08] p-6">
            <div className="relative z-10 flex h-full flex-col justify-between gap-6">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-emerald-100/85">
                  Total Registrations
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.12] text-white backdrop-blur-md">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <div>
                <p className="font-display text-5xl font-bold tracking-[-0.04em] text-white">
                  {isLoading ? '—' : stats.total}
                </p>
                <p className="mt-1.5 text-[12.5px] text-white/70">
                  {hasActiveFilters
                    ? `Showing ${filteredRows.length} matching current filters`
                    : 'Confirmed participants in Supabase'}
                </p>
              </div>
            </div>
          </div>

          {/* Level breakdown */}
          <div className="rounded-[18px] border border-white/[0.08] bg-[#0e0e0e] p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[13px] font-medium text-zinc-200">
                Breakdown by Level
              </span>
              <Layers className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            </div>

            <div className="space-y-3.5">
              {LEVEL_OPTIONS.map((option) => {
                const count = stats.levelCounts[option.value] || 0
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                return (
                  <div key={option.value}>
                    <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                      <span className="flex items-center gap-2 text-zinc-200">
                        <span
                          className={`h-2 w-2 rounded-full ${option.dotClass}`}
                          aria-hidden="true"
                        />
                        {option.label}
                      </span>
                      <span className="font-mono text-zinc-300">
                        {count}{' '}
                        <span className="text-zinc-500">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-green-600 to-emerald-400 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Class breakdown */}
          <div className="rounded-[18px] border border-white/[0.08] bg-[#0e0e0e] p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[13px] font-medium text-zinc-200">
                Breakdown by Class
              </span>
              <GraduationCap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {allClassOptions.map((cls) => {
                const count = stats.classCounts[cls] || 0
                const isSelected = classFilter === cls
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassFilter(isSelected ? 'ALL' : cls)}
                    className={`flex cursor-pointer items-center justify-between rounded-[10px] border px-3 py-2 text-left text-[12.5px] transition-colors ${
                      isSelected
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-white'
                        : 'border-white/[0.07] bg-[#151515] text-zinc-300 hover:border-white/[0.16] hover:text-white'
                    }`}
                  >
                    <span className="truncate font-medium">{cls}</span>
                    <span className="ml-2 font-mono text-[12px] font-semibold text-emerald-300">
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section
          aria-label="Filter registrations"
          className="mb-4 flex flex-col gap-3 rounded-[14px] border border-white/[0.08] bg-[#0e0e0e] p-3.5 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, admission number, or class..."
              className="h-[40px] w-full rounded-[9px] border border-white/[0.06] bg-[#161616] pl-10 pr-4 text-[13.5px] text-white placeholder:text-[#737373] caret-emerald-400 transition-colors focus:border-emerald-500/70 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="h-[40px] cursor-pointer rounded-[9px] border border-white/[0.06] bg-[#161616] px-3 text-[13px] text-zinc-200 focus:border-emerald-500/70 focus:outline-none"
            >
              <option value="ALL">All Classes</option>
              {allClassOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="h-[40px] cursor-pointer rounded-[9px] border border-white/[0.06] bg-[#161616] px-3 text-[13px] text-zinc-200 focus:border-emerald-500/70 focus:outline-none"
            >
              <option value="ALL">All Levels</option>
              {LEVEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-[40px] cursor-pointer items-center gap-1 rounded-[9px] border border-white/[0.1] px-3 text-[12.5px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </section>

        {/* Error notice */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-[12px] border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-[13px] text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Registrations Table / Cards */}
        <section
          aria-label="Registrations list"
          className="overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#0e0e0e]"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-white">
              Registered Participants
            </h2>
            <span className="font-mono text-[12px] text-zinc-400">
              Showing {filteredRows.length} of {stats.total}
            </span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-400" aria-hidden="true" />
              <span className="text-[13.5px]">Loading registrations...</span>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Users className="mb-3 h-8 w-8 text-zinc-600" aria-hidden="true" />
              <p className="text-[15px] font-medium text-zinc-200">
                {stats.total === 0
                  ? 'No registrations yet'
                  : 'No registrations match your filters'}
              </p>
              <p className="mt-1 text-[13px] text-zinc-500">
                {stats.total === 0
                  ? 'New submissions will appear here automatically.'
                  : 'Try adjusting your search or filter selections.'}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-[13.5px]">
                  <thead className="border-b border-white/[0.07] bg-[#121212] text-[11.5px] uppercase tracking-[0.08em] text-zinc-400">
                    <tr>
                      <th className="py-3 pl-5 pr-3 font-semibold">#</th>
                      <th className="px-3 py-3 font-semibold">Name</th>
                      <th className="px-3 py-3 font-semibold">Class</th>
                      <th className="px-3 py-3 font-semibold">Admission No.</th>
                      <th className="px-3 py-3 font-semibold">Level</th>
                      <th className="px-3 py-3 font-semibold">Registered At</th>
                      <th className="py-3 pl-3 pr-5 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredRows.map((row, index) => {
                      const levelMeta = LEVEL_MAP[row.level]
                      const isConfirming = confirmDeleteId === row.id
                      const isDeleting = deletingId === row.id

                      return (
                        <tr
                          key={row.id}
                          className="transition-colors hover:bg-white/[0.03]"
                        >
                          <td className="py-3.5 pl-5 pr-3 font-mono text-[12px] text-zinc-500">
                            {index + 1}
                          </td>
                          <td className="px-3 py-3.5 font-medium text-white">
                            {row.name}
                          </td>
                          <td className="px-3 py-3.5">
                            <span className="inline-flex rounded-md border border-white/[0.09] bg-[#181818] px-2.5 py-0.5 text-[12px] font-medium text-zinc-200">
                              {row.class}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 font-mono text-[13px] text-zinc-200">
                            {row.admission_number}
                          </td>
                          <td className="px-3 py-3.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[12px] font-medium text-emerald-100">
                              {levelMeta && (
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${levelMeta.dotClass}`}
                                  aria-hidden="true"
                                />
                              )}
                              {row.level}
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-[12.5px] text-zinc-400">
                            {formatDateTime(row.created_at)}
                          </td>
                          <td className="py-3.5 pl-3 pr-5 text-right">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => handleDelete(row.id)}
                                  className="cursor-pointer rounded-md bg-rose-600 px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
                                >
                                  {isDeleting ? 'Deleting...' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="cursor-pointer rounded-md border border-white/[0.12] px-2 py-1 text-[12px] text-zinc-300 hover:bg-white/[0.06]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete ${row.name}`}
                                onClick={() => setConfirmDeleteId(row.id)}
                                className="inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <ul className="divide-y divide-white/[0.07] md:hidden">
                {filteredRows.map((row, index) => {
                  const levelMeta = LEVEL_MAP[row.level]
                  const isConfirming = confirmDeleteId === row.id
                  const isDeleting = deletingId === row.id

                  return (
                    <li key={row.id} className="space-y-2.5 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[14.5px] font-semibold text-white">
                            <span className="mr-2 font-mono text-[12px] text-zinc-500">
                              #{index + 1}
                            </span>
                            {row.name}
                          </p>
                          <p className="mt-0.5 text-[12px] text-zinc-400">
                            {formatDateTime(row.created_at)}
                          </p>
                        </div>

                        {isConfirming ? (
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDelete(row.id)}
                              className="cursor-pointer rounded-md bg-rose-600 px-2.5 py-1 text-[11.5px] font-semibold text-white"
                            >
                              {isDeleting ? '...' : 'Delete'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded-md border border-white/[0.12] px-2 py-1 text-[11.5px] text-zinc-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete ${row.name}`}
                            onClick={() => setConfirmDeleteId(row.id)}
                            className="shrink-0 cursor-pointer rounded-md p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="rounded-md border border-white/[0.09] bg-[#181818] px-2 py-0.5 font-medium text-zinc-200">
                          Class: {row.class}
                        </span>
                        <span className="rounded-md border border-white/[0.09] bg-[#181818] px-2 py-0.5 font-mono text-zinc-200">
                          Adm: {row.admission_number}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-100">
                          {levelMeta && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${levelMeta.dotClass}`}
                              aria-hidden="true"
                            />
                          )}
                          {row.level}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
