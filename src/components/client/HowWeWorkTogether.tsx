"use client"

interface HowWeWorkTogetherProps {
  description: string
}

export function HowWeWorkTogether({ description }: HowWeWorkTogetherProps) {
  return (
    <section className="rounded-3xl bg-gradient-to-r from-indigo-50 to-sky-50 p-5 text-slate-800 dark:from-indigo-950 dark:to-slate-900 dark:text-slate-100">
      <h2 className="text-xl font-semibold">How we’ll work together</h2>
      <p className="mt-2 leading-relaxed">{description}</p>
    </section>
  )
}

