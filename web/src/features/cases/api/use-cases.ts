import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';

export type CasesQueryParams = {
  limit?: number;
  cursor?: string;
};

export function useCases(params: CasesQueryParams = {}) {
  return useQuery({
    queryKey: ['cases', params.limit ?? 20, params.cursor ?? null],

    queryFn: async () => {
      const { data, error, response } = await apiClient.GET('/api/v1/cases', {
        params: {
          query: {
            limit: params.limit ?? 20,
            ...(params.cursor ? { cursor: params.cursor } : {}),
          },
        },
      });

      if (error) {
        throw new Error(`Failed to load cases (${response.status}).`);
      }

      if (!data) {
        throw new Error('The cases API returned an empty response.');
      }

      return data;
    },

    // Keep the previous page visible while the next page loads.
    placeholderData: keepPreviousData,
  });
}
