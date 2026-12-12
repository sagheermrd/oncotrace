import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';

export type CaseSamplesQueryParams = {
  limit?: number;
  cursor?: string;
};

export function useCaseSamples(
  caseId: string,
  params: CaseSamplesQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: [
      'case-samples',
      caseId,
      params.limit ?? 10,
      params.cursor ?? null,
    ],

    enabled: Boolean(caseId) && enabled,

    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        '/api/v1/cases/{caseId}/samples',
        {
          params: {
            path: { caseId },
            query: {
              limit: params.limit ?? 10,
              ...(params.cursor ? { cursor: params.cursor } : {}),
            },
          },
        },
      );

      if (error) {
        throw new Error(`Failed to load samples (${response.status}).`);
      }

      if (!data) {
        throw new Error('The samples API returned an empty response.');
      }

      return data;
    },

    placeholderData: keepPreviousData,
  });
}
