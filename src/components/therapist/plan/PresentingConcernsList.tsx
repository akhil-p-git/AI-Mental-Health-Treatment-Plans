"use client"

import { PlanSection } from '@/components/therapist/PlanSection'
import { Badge } from '@/components/ui/badge'
import { ClipboardList, Stethoscope } from 'lucide-react'

interface PresentingConcernsListProps {
  concerns: string[]
  clinicalImpressions: string
  diagnosis?: string | null
}

export function PresentingConcernsList({
  concerns,
  clinicalImpressions,
  diagnosis,
}: PresentingConcernsListProps) {
  return (
    <PlanSection
      title="Presenting Concerns"
      icon={ClipboardList}
      description="Key themes driving treatment"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {concerns.map((concern, index) => (
            <Badge key={`${concern}-${index}`} variant="secondary" className="text-sm">
              {concern}
            </Badge>
          ))}
          {concerns.length === 0 && (
            <p className="text-sm text-zinc-500">No concerns documented.</p>
          )}
        </div>
        <div className="space-y-2 rounded-md bg-zinc-50 p-3 text-sm dark:bg-zinc-900/30">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">Clinical Impressions</p>
          <p className="text-zinc-600 dark:text-zinc-300">{clinicalImpressions}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          <Stethoscope className="h-4 w-4 text-emerald-500" />
          <span>
            Diagnosis:{' '}
            <strong className="text-zinc-900 dark:text-zinc-100">
              {diagnosis || 'Not specified'}
            </strong>
          </span>
        </div>
      </div>
    </PlanSection>
  )
}

