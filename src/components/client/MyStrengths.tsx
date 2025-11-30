"use client"

interface MyStrengthsProps {
  strengths: string[]
}

export function MyStrengths({ strengths }: MyStrengthsProps) {
  return (
    <section className="rounded-3xl border border-violet-100 bg-violet-50 p-5 text-violet-900 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-100">
      <h2 className="text-xl font-semibold">My strengths</h2>
      <p className="text-sm text-violet-700 dark:text-violet-200">
        These are the qualities you bring to healing.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {strengths.map((strength, index) => (
          <span
            key={`${strength}-${index}`}
            className="rounded-full bg-white/70 px-3 py-1 text-sm font-medium shadow-sm dark:bg-violet-900"
          >
            {strength}
          </span>
        ))}
        {strengths.length === 0 && (
          <p className="text-sm text-violet-700">
            We’ll add your strengths together during our next session.
          </p>
        )}
      </div>
    </section>
  )
}

