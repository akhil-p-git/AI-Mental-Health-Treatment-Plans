"use client"

import { useEffect, useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { formatDistanceToNowStrict } from 'date-fns'
import type { ClientFacingContent } from '@/types/plan'

type ActionItem = ClientFacingContent['actionItems'][number] & {
  dueDate?: string
  completed?: boolean
}

interface MyActionItemsProps {
  actionItems: ActionItem[]
  onToggle?: (index: number, completed: boolean) => void
}

export function MyActionItems({ actionItems, onToggle }: MyActionItemsProps) {
  const [items, setItems] = useState(actionItems)

  useEffect(() => {
    setItems(actionItems)
  }, [actionItems])

  const handleToggle = (index: number) => {
    const updated = [...items]
    const next = !updated[index].completed
    updated[index].completed = next
    setItems(updated)
    onToggle?.(index, next)
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">My Action Items</h2>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={`${item.task}-${index}`}
            className="flex items-start gap-3 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <Checkbox checked={item.completed} onCheckedChange={() => handleToggle(index)} />
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">{item.task}</p>
              {item.tip && <p className="text-sm text-slate-500 dark:text-slate-300">{item.tip}</p>}
              {item.dueDate && !isNaN(new Date(item.dueDate).getTime()) && (
                <p className="text-xs text-slate-400">
                  Do this by{' '}
                  {formatDistanceToNowStrict(new Date(item.dueDate), {
                    addSuffix: true,
                  })}
                </p>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-slate-500">We’ll add new action items after our next visit.</p>
        )}
      </div>
    </section>
  )
}

