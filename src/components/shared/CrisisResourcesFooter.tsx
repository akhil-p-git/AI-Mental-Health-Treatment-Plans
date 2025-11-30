"use client";

import { CrisisResources } from "./CrisisResources";

interface CrisisResourcesFooterProps {
  therapistContact?: {
    name?: string;
    email?: string;
    phone?: string;
  };
}

export function CrisisResourcesFooter({ therapistContact }: CrisisResourcesFooterProps) {
  return (
    <footer className="mt-8 space-y-3">
      <CrisisResources variant="footer" />
      {therapistContact && (
        <div className="rounded-2xl border border-red-100 bg-white/70 p-4 text-sm text-red-900 shadow-sm dark:border-red-900 dark:bg-red-950/30 dark:text-red-100">
          <p className="font-semibold">
            Contact {therapistContact.name ?? "your therapist"} between sessions:
          </p>
          {therapistContact.email && <p>{therapistContact.email}</p>}
          {therapistContact.phone && <p>{therapistContact.phone}</p>}
        </div>
      )}
    </footer>
  );
}

