"use client"

import { PlanSection } from '@/components/therapist/PlanSection'
import type { RiskAssessment } from '@/types/plan'
import { ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RiskAssessmentCardProps {
  assessment: RiskAssessment
}

const levelStyles: Record<RiskAssessment['overallLevel'], string> = {
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
  moderate: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-200',
  critical: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-200',
}

const factorSeverity: Record<'low' | 'medium' | 'high', string> = {
  low: 'text-emerald-600',
  medium: 'text-amber-600',
  high: 'text-red-600',
}

export function RiskAssessmentCard({ assessment }: RiskAssessmentCardProps) {
  return (
    <PlanSection
      title="Risk Assessment"
      icon={ShieldAlert}
      description="Current safety assessment and mitigation plan"
      contentClassName="space-y-4"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-zinc-500">Overall level</span>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-sm font-semibold capitalize',
            levelStyles[assessment.overallLevel]
          )}
        >
          {assessment.overallLevel}
        </span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Risk Factors
          </p>
          <div className="space-y-2">
            {assessment.riskFactors.map((risk, index) => (
              <div
                key={`${risk.factor}-${index}`}
                className="rounded-md border border-zinc-100 p-3 text-sm dark:border-zinc-800"
              >
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{risk.factor}</p>
                <p className={cn('text-xs font-semibold uppercase', factorSeverity[risk.severity])}>
                  {risk.severity} severity
                </p>
              </div>
            ))}
            {!assessment.riskFactors.length && (
              <p className="text-sm text-zinc-500">No risk factors documented.</p>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Protective Factors
          </p>
          <div className="space-y-1 text-sm text-zinc-600 dark:text-zinc-200">
            {assessment.protectiveFactors.map((factor, index) => (
              <p key={`${factor}-${index}`}>• {factor}</p>
            ))}
            {!assessment.protectiveFactors.length && (
              <p className="text-sm text-zinc-500">No protective factors documented.</p>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Mitigation Strategies
        </p>
        <div className="space-y-1 text-sm text-zinc-600 dark:text-zinc-200">
          {assessment.mitigationStrategies.map((strategy, index) => (
            <p key={`${strategy}-${index}`}>• {strategy}</p>
          ))}
          {!assessment.mitigationStrategies.length && (
            <p className="text-sm text-zinc-500">No mitigation strategies documented.</p>
          )}
        </div>
      </div>
      <div className="rounded-md border border-dashed border-red-300 p-3 text-sm">
        <p className="font-semibold text-red-600">
          Safety plan {assessment.safetyPlanRequired ? 'required' : 'not required presently'}
        </p>
        {assessment.safetyPlanRequired && (
          <p className="text-zinc-600">
            Ensure crisis resources and emergency contacts remain up to date.
          </p>
        )}
      </div>
    </PlanSection>
  )
}

