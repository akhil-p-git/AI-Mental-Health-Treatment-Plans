"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TherapistDisclaimerProps {
  dismissible?: boolean;
  className?: string;
}

const STORAGE_KEY = "therapist_disclaimer_dismissed_at";
const RESET_DAYS = 7;

export function TherapistDisclaimer({
  dismissible = true,
  className,
}: TherapistDisclaimerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      setVisible(true);
      return;
    }

    const dismissedAt = new Date(stored);
    const now = new Date();
    const diffDays = (now.getTime() - dismissedAt.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays >= RESET_DAYS) {
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    }
  };

  if (!visible) {
    return null;
  }

  return (
    <div
      className={cn(
        "mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-amber-900 shadow-sm dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
        className
      )}
    >
      <AlertTriangle className="mt-1 h-5 w-5 flex-shrink-0 text-amber-500" />
      <div className="space-y-1 text-sm">
        <p className="font-semibold">Clinical judgment required</p>
        <p>
          AI-generated content is a draft tool for clinical review. All treatment
          plans and summaries must be reviewed and finalized by you before use with
          clients.
        </p>
      </div>
      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss disclaimer"
          onClick={handleDismiss}
          className="ml-auto text-amber-700 transition hover:text-amber-900 dark:text-amber-200 dark:hover:text-amber-50"
        >
          ×
        </button>
      )}
    </div>
  );
}

