"use client";

import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

const severityStyles: Record<Severity, string> = {
  LOW: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-900/50 dark:text-zinc-200",
  MEDIUM: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200",
  HIGH: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-200",
  CRITICAL: "bg-red-50 text-red-800 border-red-200 animate-pulse dark:bg-red-950/40 dark:text-red-200",
};

interface RiskFlagAlertProps {
  severity?: Severity;
  className?: string;
}

export function RiskFlagAlert({ severity = "LOW", className }: RiskFlagAlertProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border p-4 text-sm shadow-sm",
        severityStyles[severity],
        className
      )}
    >
      <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
      <div>
        <p className="font-semibold">Potential risk language detected</p>
        <p className="mt-1">
          This is an AI-generated assessment and must be reviewed by a clinician before taking any action.
        </p>
      </div>
    </div>
  );
}

