"use client"

import { PlanSection } from '@/components/therapist/PlanSection'
import type { Homework } from '@/types/plan'
import { ClipboardCheck } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { formatDistanceToNowStrict, format } from 'date-fns'

interface HomeworkListProps {
  homework: Homework[]
}

export function HomeworkList({ homework }: HomeworkListProps) {
  return (
    <PlanSection
      title="Between-Session Homework"
      icon={ClipboardCheck}
      description="Track client action items and completion"
    >
      <div className="space-y-3">
        {homework.length === 0 && (
          <p className="text-sm text-zinc-500">No homework assignments created.</p>
        )}
        {homework.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 rounded-lg border border-zinc-100 p-4 dark:border-zinc-800"
          >
            <Checkbox checked={item.completed} disabled className="mt-1" />
            <div className="space-y-1">
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{item.task}</p>
              {item.description && (
                <p className="text-sm text-zinc-500">{item.description}</p>
              )}
              <div className="text-xs text-zinc-500">
                {item.dueDate && renderDueDate(item.dueDate)}
                {item.notes && <p className="mt-1 text-zinc-500">Notes: {item.notes}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </PlanSection>
  )
}

function renderDueDate(dueDate: string) {
  const parsed = new Date(dueDate)
  if (isNaN(parsed.getTime())) {
    return null
  }

  const relative = formatDistanceToNowStrict(parsed, { addSuffix: true })
  const absolute = format(parsed, 'PPP')
  return (
    <span>
      Due {absolute} ({relative})
    </span>
  )
}

