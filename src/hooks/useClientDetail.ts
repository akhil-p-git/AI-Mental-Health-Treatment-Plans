import { useQuery } from '@tanstack/react-query';

export function useClientDetail(clientId: string) {
  return useQuery({
    queryKey: ['client', clientId],
    queryFn: async () => {
      const res = await fetch(`/api/clients/${clientId}`);
      if (!res.ok) {
        throw new Error('Failed to fetch client details');
      }
      return res.json();
    },
    enabled: !!clientId,
  });
}


