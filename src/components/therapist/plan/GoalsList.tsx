"use client"

import { PlanSection } from '@/components/therapist/PlanSection'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import type { Goal } from '@/types/plan'
import { Target } from 'lucide-react'

interface GoalsListProps {
  goals: Goal[]
}

const statusVariant: Record<Goal['status'], string> = {
  not_started: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-100',
  in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200',
  achieved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
}

export function GoalsList({ goals }: GoalsListProps) {
  const shortTerm = goals.filter((goal) => goal.type === 'short_term')
  const longTerm = goals.filter((goal) => goal.type === 'long_term')
  const initialTab = shortTerm.length ? 'short_term' : 'long_term'

  return (
    <PlanSection
      title="Treatment Goals"
      icon={Target}
      description="SMART goals organized by timeline"
      contentClassName="space-y-4"
    >
      <Tabs defaultValue={initialTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="short_term">Short Term (4-6 weeks)</TabsTrigger>
          <TabsTrigger value="long_term">Long Term (3-6 months)</TabsTrigger>
        </TabsList>
        <TabsContent value="short_term" className="space-y-4">
          {shortTerm.length ? shortTerm.map(renderGoalItem) : renderEmptyState('short-term')}
        </TabsContent>
        <TabsContent value="long_term" className="space-y-4">
          {longTerm.length ? longTerm.map(renderGoalItem) : renderEmptyState('long-term')}
        </TabsContent>
      </Tabs>
    </PlanSection>
  )
}

function renderGoalItem(goal: Goal) {
  return (
    <div
      key={goal.id}
      className="space-y-3 rounded-lg border border-zinc-100 p-4 shadow-sm dark:border-zinc-800"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">{goal.description}</p>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusVariant[goal.status]}`}
        >
          {goal.status.replace('_', ' ')}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
        {goal.targetDate && <span>Target date: {goal.targetDate}</span>}
        {typeof goal.progress === 'number' && (
          <span className="font-medium text-zinc-700 dark:text-zinc-200">
            {goal.progress}% complete
          </span>
        )}
      </div>
      {typeof goal.progress === 'number' && <Progress value={goal.progress} />}
      {goal.milestones && goal.milestones.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Milestones
          </p>
          <div className="space-y-1">
            {goal.milestones.map((milestone, index) => (
              <label
                key={`${goal.id}-milestone-${index}`}
                className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-200"
              >
                <Checkbox disabled checked={goal.status === 'achieved'} />
                <span>{milestone}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function renderEmptyState(label: string) {
  return (
    <p className="rounded-md border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-700">
      No {label} goals defined.
    </p>
  )
}

