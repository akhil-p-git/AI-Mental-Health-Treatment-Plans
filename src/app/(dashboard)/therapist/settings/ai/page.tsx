"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAIPreferences } from "@/hooks/useAIPreferences";
import { AIPreferencesForm, type AIPreferencesFormValues } from "@/components/therapist/AIPreferencesForm";

const settingsNav = [
  { label: "AI Preferences", href: "/therapist/settings/ai" },
  { label: "Golden Examples", href: "/therapist/settings/examples" },
];

export default function AIPreferencesPage() {
  const { preferences, isLoading, updatePreferences, isUpdating } = useAIPreferences();

  const handleSave = async (values: AIPreferencesFormValues) => {
    await updatePreferences(values);
    toast.success("AI preferences saved");
  };

  return (
    <div className="space-y-6">
      <div>
        <nav className="text-sm text-slate-500">
          <Link href="/therapist/settings/ai" className="text-slate-700 dark:text-slate-200">
            Settings
          </Link>{" "}
          / <span className="text-slate-400">AI Preferences</span>
        </nav>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          AI Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Customize how AI-assisted plans and summaries adapt to your clinical style.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="rounded-3xl border bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Settings</p>
          <ul className="mt-3 space-y-1 text-sm">
            {settingsNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center rounded-xl px-3 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <section>
          {isLoading || !preferences ? (
            <div className="flex items-center justify-center rounded-3xl border bg-white p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
            </div>
          ) : (
            <AIPreferencesForm preferences={preferences} onSave={handleSave} isSaving={isUpdating} />
          )}
        </section>
      </div>
    </div>
  );
}

