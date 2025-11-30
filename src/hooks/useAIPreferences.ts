"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TherapistAIPreference } from "@prisma/client";

async function fetchPreferences(): Promise<TherapistAIPreference> {
  const res = await fetch("/api/therapist/preferences");
  if (!res.ok) {
    throw new Error("Failed to load AI preferences");
  }
  return res.json();
}

async function patchPreferences(
  data: Partial<TherapistAIPreference>
): Promise<TherapistAIPreference> {
  const res = await fetch("/api/therapist/preferences", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.error ?? "Failed to update AI preferences");
  }

  return res.json();
}

export function useAIPreferences() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["therapist", "preferences"],
    queryFn: fetchPreferences,
  });

  const mutation = useMutation({
    mutationFn: patchPreferences,
    onSuccess: (data) => {
      queryClient.setQueryData(["therapist", "preferences"], data);
    },
  });

  return {
    preferences: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    updatePreferences: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}

