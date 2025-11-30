import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

interface UseClientsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export function useClients({ page = 1, limit = 10, search = '', status = 'ALL' }: UseClientsParams) {
  // Keep local state for params to allow refetching when they change
  const [params, setParams] = useState({ page, limit, search, status });

  const query = useQuery({
    queryKey: ['clients', params],
    queryFn: async () => {
      const searchParams = new URLSearchParams({
        page: params.page.toString(),
        limit: params.limit.toString(),
        search: params.search,
        status: params.status,
      });
      
      const res = await fetch(`/api/clients?${searchParams}`);
      if (!res.ok) {
        throw new Error('Failed to fetch clients');
      }
      return res.json();
    },
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new
  });

  const updateParams = (newParams: Partial<UseClientsParams>) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  return {
    ...query,
    updateParams,
    params,
  };
}

