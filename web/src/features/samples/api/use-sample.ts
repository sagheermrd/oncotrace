import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';

type UseSampleParams = {
  caseId: string;
  sampleId: string;
};

export function useSample({ caseId, sampleId }: UseSampleParams) {
  return useQuery({
    queryKey: ['sample', caseId, sampleId],
    enabled: Boolean(caseId && sampleId),

    queryFn: async () => {
      const { data, error, response } = await apiClient.GET(
        '/api/v1/cases/{caseId}/samples/{sampleId}',
        {
          params: {
            path: { caseId, sampleId },
          },
        },
      );

      if (error) {
        throw new Error(
          `Failed to load sample (${response.status}).`,
        );
      }

      if (!data) {
        throw new Error('The sample API returned an empty response.');
      }

      return data;
    },
  });
}