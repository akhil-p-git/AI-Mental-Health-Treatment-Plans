"use client"

import { PlanSection } from '@/components/therapist/PlanSection'
import { Badge } from '@/components/ui/badge'
import { Sparkles } from 'lucide-react'

interface StrengthsSectionProps {
  strengths: string[]
  protectiveFactors?: string[]
}

export function StrengthsSection({
  strengths,
  protectiveFactors = [],
}: StrengthsSectionProps) {
  return (
    <PlanSection
      title="Client Strengths"
      icon={Sparkles}
      description="Protective factors to leverage during treatment"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {strengths.length ? (
            strengths.map((strength, index) => (
              <Badge
                key={`${strength}-${index}`}
                className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-100"
              >
                {strength}
              </Badge>
            ))
          ) : (
            <p className="text-sm text-zinc-500">No strengths documented.</p>
          )}
        </div>
        {protectiveFactors.length > 0 && (
          <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <p className="font-semibold uppercase tracking-wide">Protective Factors</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {protectiveFactors.map((factor, index) => (
                <li key={`${factor}-${index}`}>{factor}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </PlanSection>
  )
}

