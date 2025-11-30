"use client"

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDistanceToNow } from 'date-fns'
import { PresentingConcernsList } from './plan/PresentingConcernsList'
import { GoalsList } from './plan/GoalsList'
import { InterventionsList } from './plan/InterventionsList'
import { RiskAssessmentCard } from './plan/RiskAssessmentCard'
import { StrengthsSection } from './plan/StrengthsSection'
import { HomeworkList } from './plan/HomeworkList'
import type { TreatmentPlanContent } from '@/types/plan'
import { PenLine, RefreshCw, History, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TherapistPlanViewerProps {
  clientName: string
  plan?: {
    id: string
    status: string
    updatedAt?: string | Date | null
    currentVersion: {
      versionNumber: number
      createdAt?: string | Date | null
      planContent: TreatmentPlanContent
    }
  } | null
  isLoading?: boolean
  onEdit?: () => void
  onGenerateUpdate?: () => void
  onExport?: () => void
  onViewHistory?: () => void
}

export function TherapistPlanViewer({
  clientName,
  plan,
  isLoading,
  onEdit,
  onGenerateUpdate,
  onExport,
  onViewHistory,
}: TherapistPlanViewerProps) {
  if (isLoading) {
    return <PlanSkeleton />
  }

  if (!plan || !plan.currentVersion?.planContent) {
    return (
      <Card className="flex flex-col items-center justify-center space-y-4 border-dashed py-16 text-center">
        <p className="text-lg font-semibold">No treatment plan available</p>
        <p className="max-w-md text-sm text-muted-foreground">
          Generate a plan from recent transcripts or create one manually to capture goals, interventions,
          and homework for {clientName}.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={onGenerateUpdate}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Generate with AI
          </Button>
          <Button variant="outline" onClick={onEdit}>
            <PenLine className="mr-2 h-4 w-4" />
            Create Manually
          </Button>
        </div>
      </Card>
    )
  }

  const content = plan.currentVersion.planContent
  const lastUpdated = plan.updatedAt ?? plan.currentVersion.createdAt
  const relativeUpdated = lastUpdated
    ? formatDistanceToNow(new Date(lastUpdated), { addSuffix: true })
    : 'n/a'

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-zinc-500">Treatment Plan for</p>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{clientName}</h2>
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
            <Badge variant="outline" className={cn(getStatusClass(plan.status))}>
              {plan.status}
            </Badge>
            <span>Version v{plan.currentVersion.versionNumber}</span>
            <span>Last updated {relativeUpdated}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={onGenerateUpdate}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Generate Update
          </Button>
          <Button variant="outline" onClick={onViewHistory}>
            <History className="mr-2 h-4 w-4" />
            History
          </Button>
          <Button variant="outline" onClick={onExport}>
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button onClick={onEdit}>
            <PenLine className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </Card>

      <div className="grid gap-6">
        <PresentingConcernsList
          concerns={content.presentingConcerns}
          clinicalImpressions={content.clinicalImpressions}
          diagnosis={content.diagnosis}
        />
        <GoalsList goals={content.goals} />
        <InterventionsList interventions={content.interventions} />
        <RiskAssessmentCard assessment={content.riskAssessment} />
        <StrengthsSection
          strengths={content.strengths}
          protectiveFactors={content.riskAssessment.protectiveFactors}
        />
        <HomeworkList homework={content.homework} />
      </div>
    </div>
  )
}

function getStatusClass(status: string) {
  switch (status) {
    case 'ACTIVE':
      return 'border-emerald-200 text-emerald-700 dark:border-emerald-900 dark:text-emerald-200'
    case 'DRAFT':
      return 'border-amber-200 text-amber-700 dark:border-amber-900 dark:text-amber-200'
    case 'ARCHIVED':
      return 'border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-300'
    default:
      return 'border-blue-200 text-blue-700'
  }
}

function PlanSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-28 w-full rounded-xl" />
      <div className="grid gap-6 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    </div>
  )
}

