"use client"

import type { ClientFacingContent } from '@/types/plan'
import { ClientPlanHeader } from './ClientPlanHeader'
import { WhatBroughtMeHere } from './WhatBroughtMeHere'
import { MyGoalsSection } from './MyGoalsSection'
import { HowWeWorkTogether } from './HowWeWorkTogether'
import { MyActionItems } from './MyActionItems'
import { MyStrengths } from './MyStrengths'
import { CrisisResourcesFooter } from '@/components/shared/CrisisResourcesFooter'
import { ClientPlanDisclaimer } from '@/components/shared/ClientPlanDisclaimer'
import { Skeleton } from '@/components/ui/skeleton'

interface ClientPlanViewerProps {
  content?: ClientFacingContent | null
  lastUpdated?: string | Date | null
  therapistName?: string
  therapistContact?: {
    name?: string
    email?: string
    phone?: string
  }
  isLoading?: boolean
  onActionItemToggle?: (index: number, completed: boolean) => void
}

export function ClientPlanViewer({
  content,
  lastUpdated,
  therapistName,
  therapistContact,
  isLoading,
  onActionItemToggle,
}: ClientPlanViewerProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-24 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    )
  }

  if (!content) {
    return (
      <div className="rounded-3xl border border-dashed p-6 text-center text-sm text-slate-500">
        Your treatment plan will appear here after it’s created.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <ClientPlanHeader lastUpdated={lastUpdated} therapistName={therapistName} />
      <ClientPlanDisclaimer />
      <WhatBroughtMeHere summary={content.whatBroughtYouHere} />
      <MyGoalsSection goals={content.myGoals} />
      <HowWeWorkTogether description={content.howWeWorkTogether} />
      <MyActionItems actionItems={content.actionItems} onToggle={onActionItemToggle} />
      <MyStrengths strengths={content.myStrengths} />
      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Encouragement</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-200">{content.encouragement}</p>
      </section>
      <CrisisResourcesFooter therapistContact={therapistContact} />
    </div>
  )
}

