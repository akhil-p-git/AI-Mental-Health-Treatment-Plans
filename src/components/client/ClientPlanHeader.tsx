"use client"

import { format } from 'date-fns'

interface ClientPlanHeaderProps {
  lastUpdated?: string | Date | null
  therapistName?: string
}

export function ClientPlanHeader({ lastUpdated, therapistName }: ClientPlanHeaderProps) {
  const formattedDate = lastUpdated ? format(new Date(lastUpdated), 'PPP') : 'recently'

  return (
    <header className="rounded-3xl bg-gradient-to-r from-sky-100 via-indigo-100 to-purple-100 p-6 text-slate-900 dark:from-slate-900 dark:via-indigo-950 dark:to-purple-950 dark:text-white">
      <p className="text-sm uppercase tracking-wide text-slate-600 dark:text-slate-300">
        Your roadmap to wellness
      </p>
      <h1 className="mt-2 text-3xl font-bold">Your Treatment Plan</h1>
      <p className="mt-2 text-base">
        Created with{' '}
        <span className="font-semibold">{therapistName ?? 'your therapist'}</span> · Updated{' '}
        {formattedDate}
      </p>
    </header>
  )
}

