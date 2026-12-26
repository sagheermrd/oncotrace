import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { components } from '@/lib/api/schema';
import { apiClient } from '@/lib/api/client';

export type CreateInputFileInput = components['schemas']['CreateInputFileDto'];

type UseCreateInputFileParams = {
  caseId: string;
  sampleId: string;
};

export function useCreateInputFile({
  caseId,
  sampleId,
}: UseCreateInputFileParams) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateInputFileInput) => {
      const { data, error } = await apiClient.POST(
        '/api/v1/cases/{caseId}/samples/{sampleId}/input-files',
        {
          params: {
            path: { caseId, sampleId },
          },
          body: input,
        },
      );

      if (error) {
        throw new Error('Failed to register input file.');
      }

      if (!data) {
        throw new Error('The input-file API returned an empty response.');
      }

      return data;
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['sample', caseId, sampleId],
      });
    },
  });
}
