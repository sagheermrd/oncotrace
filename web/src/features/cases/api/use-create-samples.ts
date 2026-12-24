import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';

export type CreateSampleInput = {
  externalId: string;
  sampleType: string;
};

export function useCreateSample(caseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateSampleInput) => {
      const { data, error, response } = await apiClient.POST(
        '/api/v1/cases/{caseId}/samples',
        {
          params: {
            path: { caseId },
          },
          body: input,
        },
      );

      if (error) {
        throw new Error(
          `Failed to create sample (${response.status}).`,
        );
      }

      if (!data) {
        throw new Error(
          'The create-sample API returned an empty response.',
        );
      }

      return data;
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['case-samples', caseId],
      });
    },
  });
}