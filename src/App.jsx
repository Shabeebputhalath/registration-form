import { useState } from 'react'
import { GuestIntro } from './components/GuestIntro.jsx'
import { RegistrationCard } from './components/RegistrationCard.jsx'
import { SuccessReveal } from './components/SuccessReveal.jsx'
import { UpdatesPage } from './components/UpdatesPage.jsx'

export default function App() {
  const [progress, setProgress] = useState({ activeStep: 1, isComplete: false })
  const [submittedRecord, setSubmittedRecord] = useState(null)
  const [view, setView] = useState('form') // 'form' | 'reveal' | 'updates'
  const [skipRevealAnimation, setSkipRevealAnimation] = useState(false)

  function handleSuccess(record) {
    setSubmittedRecord(record)
    setSkipRevealAnimation(false)
    setView('reveal')
  }

  function handleReset() {
    setSubmittedRecord(null)
    setSkipRevealAnimation(false)
    setProgress({ activeStep: 1, isComplete: false })
    setView('form')
  }

  function handleBackFromUpdates() {
    setSkipRevealAnimation(true)
    setView('reveal')
  }

  if (submittedRecord && view === 'updates') {
    return (
      <UpdatesPage
        record={submittedRecord}
        onBack={handleBackFromUpdates}
        onRegisterAnother={handleReset}
      />
    )
  }

  if (submittedRecord && view === 'reveal') {
    return (
      <SuccessReveal
        record={submittedRecord}
        skipAnimation={skipRevealAnimation}
        onReset={handleReset}
        onViewUpdates={() => setView('updates')}
      />
    )
  }

  return (
    <main className="grid min-h-dvh w-full grid-cols-1 gap-3 bg-black p-3 sm:p-4 lg:grid-cols-[minmax(0,1.24fr)_minmax(440px,1fr)] lg:gap-0 lg:p-5">
      <GuestIntro activeStep={progress.activeStep} isComplete={progress.isComplete} />
      <RegistrationCard
        onProgressChange={setProgress}
        onSuccess={handleSuccess}
      />
    </main>
  )
}
