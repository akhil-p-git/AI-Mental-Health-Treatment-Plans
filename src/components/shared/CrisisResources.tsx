"use client";

import { Phone, HeartHandshake, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "full" | "compact" | "footer";

interface CrisisResourcesProps {
  variant?: Variant;
  showEmergencyContact?: boolean;
  className?: string;
}

export function CrisisResources({
  variant = "full",
  showEmergencyContact = true,
  className,
}: CrisisResourcesProps) {
  if (variant === "footer") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-red-100 bg-red-50/70 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200",
          className
        )}
      >
        In crisis? Call or text <strong>988</strong> or text <strong>HOME</strong> to{" "}
        <strong>741741</strong> for the Crisis Text Line.
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "rounded-3xl border border-red-100 bg-white p-4 text-sm text-red-800 shadow-sm dark:border-red-900 dark:bg-red-950/30 dark:text-red-100",
          className
        )}
      >
        <p className="text-base font-semibold text-red-900 dark:text-red-100">
          Need help right now?
        </p>
        <p className="mt-2 flex items-center gap-2">
          <Phone className="h-4 w-4" />
          <span>
            Call or text <strong>988</strong> — Suicide & Crisis Lifeline
          </span>
        </p>
        <Link
          href="/resources"
          className="mt-3 inline-flex items-center text-sm font-semibold text-red-700 underline dark:text-red-200"
        >
          Get help now <ArrowUpRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "space-y-4 rounded-3xl border border-red-100 bg-gradient-to-br from-red-50 via-rose-50 to-orange-50 p-6 text-red-900 dark:border-red-900 dark:from-red-950 dark:via-rose-950 dark:to-orange-950",
        className
      )}
    >
      <h3 className="text-xl font-semibold">If you're in crisis or having thoughts of suicide:</h3>
      <div className="space-y-3 text-sm">
        <div>
          <p className="font-semibold">📞 988 Suicide & Crisis Lifeline</p>
          <p>Call or text 988 (available 24/7)</p>
        </div>
        <div>
          <p className="font-semibold">💬 Crisis Text Line</p>
          <p>Text HOME to 741741</p>
        </div>
        <div>
          <p className="font-semibold">🚨 Emergency Services</p>
          <p>Call 911 or go to your nearest emergency room</p>
        </div>
        {showEmergencyContact && (
          <div className="flex items-start gap-2 text-sm text-red-800/80 dark:text-red-200/80">
            <HeartHandshake className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <p>Your life matters. Help is available.</p>
          </div>
        )}
      </div>
    </div>
  );
}

