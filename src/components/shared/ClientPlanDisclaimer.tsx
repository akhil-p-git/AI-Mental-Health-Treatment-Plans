"use client";

import { HandHeart } from "lucide-react";

export function ClientPlanDisclaimer() {
  return (
    <div className="rounded-3xl border border-blue-100 bg-gradient-to-r from-sky-50 to-indigo-50 p-4 text-sm text-slate-700 dark:border-blue-900 dark:from-slate-900 dark:to-indigo-950 dark:text-slate-200">
      <div className="flex items-start gap-3">
        <HandHeart className="h-5 w-5 flex-shrink-0 text-indigo-500 dark:text-indigo-300" />
        <p>
          This plan was created together with your therapist. It’s a guide for our work,
          not a replacement for professional care. Bring any questions to your next
          session so we can review them together.
        </p>
      </div>
    </div>
  );
}

