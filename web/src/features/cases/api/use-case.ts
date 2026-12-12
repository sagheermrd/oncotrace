import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';

export type CasesQueryParams = {
  limit?: number;
  cursor?: string;
};

export function useCase(caseId: string) {
  return useQuery({
    queryKey: ['case', caseId],
    enabled: Boolean(caseId),

    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        '/api/v1/cases/{caseId}',
        {
          params: {
            path: { caseId },
          },
        },
      );

      if (error) {
        throw new Error(`Failed to load case (${response.status}).`);
      }

      if (!data) {
        throw new Error('The case API returned an empty response.');
      }

      return data;
    },
  });
}
