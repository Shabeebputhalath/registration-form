import { useEffect, useState } from 'react'
import { AdminPanel } from './components/AdminPanel.jsx'
import { GuestIntro } from './components/GuestIntro.jsx'
import { RegistrationCard } from './components/RegistrationCard.jsx'
import { SuccessReveal } from './components/SuccessReveal.jsx'

function isAdminLocation() {
  if (typeof window === 'undefined') return false
  const path = window.location.pathname.replace(/\/+$/, '')
  return path === '/admin' || window.location.hash === '#admin'
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminLocation)
  const [progress, setProgress] = useState({ activeStep: 1, isComplete: false })
  const [submittedRecord, setSubmittedRecord] = useState(null)

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminLocation())
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
    }
  }, [])

  function openAdmin() {
    window.location.hash = '#admin'
    setIsAdminRoute(true)
  }

  function closeAdmin() {
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname || '/')
    } else if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      window.history.pushState(null, '', '/')
    }
    setIsAdminRoute(false)
  }

  function handleReset() {
    setSubmittedRecord(null)
    setProgress({ activeStep: 1, isComplete: false })
  }

  if (isAdminRoute) {
    return <AdminPanel onBack={closeAdmin} />
  }

  if (submittedRecord) {
    return <SuccessReveal record={submittedRecord} onReset={handleReset} />
  }

  return (
    <div className="relative min-h-dvh w-full bg-black">
      <main className="grid min-h-dvh w-full grid-cols-1 gap-3 bg-black p-3 sm:p-4 lg:grid-cols-[minmax(0,1.24fr)_minmax(440px,1fr)] lg:gap-0 lg:p-5">
        <GuestIntro activeStep={progress.activeStep} isComplete={progress.isComplete} />
        <RegistrationCard
          onProgressChange={setProgress}
          onSuccess={setSubmittedRecord}
        />
      </main>

      {/* Subtle corner link to Admin Panel */}
      <button
        type="button"
        onClick={openAdmin}
        className="fixed bottom-3 right-4 z-20 cursor-pointer rounded px-2 py-1 text-[11px] font-medium tracking-[0.06em] text-zinc-700 transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
      >
        Admin
      </button>
    </div>
  )
}
