"use client"

import { PlanSection } from '@/components/therapist/PlanSection'
import type { Intervention } from '@/types/plan'
import { Pill } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InterventionsListProps {
  interventions: Intervention[]
}

const modalityStyles: Record<string, string> = {
  CBT: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200',
  DBT: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200',
  ACT: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
  EMDR: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200',
}

const statusColors: Record<Intervention['status'], string> = {
  active: 'text-emerald-600',
  planned: 'text-blue-600',
  completed: 'text-zinc-500',
}

export function InterventionsList({ interventions }: InterventionsListProps) {
  return (
    <PlanSection
      title="Interventions"
      icon={Pill}
      description="Evidence-based techniques aligned with goals"
    >
      <div className="space-y-4">
        {interventions.length === 0 && (
          <p className="text-sm text-zinc-500">No interventions documented.</p>
        )}
        {interventions.map((intervention) => (
          <div
            key={intervention.id}
            className="rounded-lg border border-zinc-100 p-4 shadow-sm dark:border-zinc-800"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {intervention.technique}
                </p>
                <p className="text-sm text-zinc-500">{intervention.description}</p>
              </div>
              <span
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium',
                  modalityStyles[intervention.modality] ??
                    'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
                )}
              >
                {intervention.modality}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-300">
              <span>Frequency: {intervention.frequency}</span>
              <span className={statusColors[intervention.status]}>
                Status: {intervention.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </PlanSection>
  )
}

