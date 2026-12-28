import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';

type UseReconcileInputFileParams = {
  caseId: string;
  sampleId: string;
  inputFileId: string;
};

export function useReconcileInputFile({
  caseId,
  sampleId,
  inputFileId,
}: UseReconcileInputFileParams) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error, response } = await apiClient.POST(
        '/api/v1/input-files/{inputFileId}/reconcile',
        {
          params: {
            path: { inputFileId },
          },
        },
      );

      if (error) {
        if (response.status === 409) {
          throw new Error(
            'The stored file could not be verified. Its status will be refreshed.',
          );
        }

        throw new Error(
          `Could not check upload status (${response.status}). Please try again.`,
        );
      }

      if (!data) {
        throw new Error('The reconciliation API returned an empty response.');
      }

      return data;
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['sample', caseId, sampleId],
      });
    },
  });
}
