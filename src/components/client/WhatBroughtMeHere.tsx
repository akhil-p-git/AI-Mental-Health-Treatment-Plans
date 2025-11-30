"use client"

import { Heart } from 'lucide-react'

interface WhatBroughtMeHereProps {
  summary: string
}

export function WhatBroughtMeHere({ summary }: WhatBroughtMeHereProps) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="mb-3 flex items-center gap-2 text-slate-700 dark:text-slate-200">
        <Heart className="h-4 w-4 text-rose-500" />
        <p className="text-sm font-semibold uppercase tracking-wide">What brought me here</p>
      </div>
      <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">{summary}</p>
    </section>
  )
}

