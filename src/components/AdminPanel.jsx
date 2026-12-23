import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AdminDashboard } from './AdminDashboard.jsx'
import { AdminLogin } from './AdminLogin.jsx'
import {
  getAdminSession,
  isAdminUser,
  onAdminAuthChange,
  signOutAdmin,
} from '../services/adminService.js'

export function AdminPanel({ onBack }) {
  const [session, setSession] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    let active = true

    getAdminSession().then(async (initialSession) => {
      if (!active) return
      if (initialSession && !isAdminUser(initialSession.user)) {
        await signOutAdmin()
        setSession(null)
      } else {
        setSession(initialSession)
      }
      setCheckingAuth(false)
    })

    const unsubscribe = onAdminAuthChange(async (nextSession) => {
      if (!active) return
      if (nextSession && !isAdminUser(nextSession.user)) {
        await signOutAdmin()
        setSession(null)
        return
      }
      setSession(nextSession)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  if (checkingAuth) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-black text-zinc-400">
        <div className="flex items-center gap-2.5 text-[13.5px]">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-400" aria-hidden="true" />
          <span>Checking admin session...</span>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <AdminLogin
        onBack={onBack}
        onAuthenticated={(newSession) => setSession(newSession)}
      />
    )
  }

  return (
    <AdminDashboard
      user={session.user}
      onBack={onBack}
      onSignedOut={() => setSession(null)}
    />
  )
}
