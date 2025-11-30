"use client"

import type { ClientFacingContent } from '@/types/plan'
import { Star, Target, Compass } from 'lucide-react'

interface MyGoalsSectionProps {
  goals: ClientFacingContent['myGoals']
}

const icons = [Target, Star, Compass]

export function MyGoalsSection({ goals }: MyGoalsSectionProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">My Goals</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {goals.map((goal, index) => {
          const Icon = icons[index % icons.length]
          return (
            <div
              key={`${goal.goal}-${index}`}
              className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <Icon className="h-5 w-5 text-indigo-500" />
              <p className="mt-3 text-lg font-medium text-slate-900 dark:text-white">
                {goal.goal}
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                {goal.whyItMatters}
              </p>
            </div>
          )
        })}
        {goals.length === 0 && (
          <p className="text-sm text-slate-500">We’ll add your goals after our next visit.</p>
        )}
      </div>
    </section>
  )
}

