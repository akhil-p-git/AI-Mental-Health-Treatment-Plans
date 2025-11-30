import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface GeneratePlanInput {
  sessionId?: string;
  transcriptId?: string;
}

interface PlanResponse {
  success: boolean;
  plan: { id: string };
}

interface UpdatePlanInput {
  planId: string;
  transcriptId: string;
}

export function usePlanGeneration(options?: {
  onSuccess?: (planId: string) => void;
}) {
  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: async (input: GeneratePlanInput) => {
      const response = await fetch('/api/plans/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      const data = (await response.json()) as PlanResponse;

      if (!response.ok) {
        throw new Error((data as unknown as { error?: string })?.error || 'Failed to generate plan');
      }

      return data;
    },
    onSuccess: (data) => {
      toast.success('Treatment plan generated');
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      options?.onSuccess?.(data.plan.id);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Unable to generate plan');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ planId, transcriptId }: UpdatePlanInput) => {
      const response = await fetch(`/api/plans/${planId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcriptId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Failed to update plan');
      }

      return data;
    },
    onSuccess: () => {
      toast.success('Treatment plan updated');
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Unable to update plan');
    },
  });

  return {
    generatePlan: generateMutation.mutateAsync,
    updatePlan: updateMutation.mutateAsync,
    isGenerating: generateMutation.isPending,
    isUpdating: updateMutation.isPending,
    error: generateMutation.error ?? updateMutation.error,
  };
}

