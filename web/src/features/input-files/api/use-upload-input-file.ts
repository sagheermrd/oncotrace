import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getUploadContentType } from '@/features/input-files/lib/get-upload-content-type';
import { apiClient } from '@/lib/api/client';

export type UploadPhase =
  'requesting-url' | 'transferring' | 'verifying' | 'recovering';

type UploadInputFileParams = {
  file: File;
  onProgress?: (percentage: number) => void;
  onPhaseChange?: (phase: UploadPhase) => void;
};

type UseUploadInputFileParams = {
  caseId: string;
  sampleId: string;
  inputFileId: string;
};

export function useUploadInputFile({
  caseId,
  sampleId,
  inputFileId,
}: UseUploadInputFileParams) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      onProgress,
      onPhaseChange,
    }: UploadInputFileParams) => {
      onPhaseChange?.('requesting-url');

      const {
        data: uploadData,
        error: uploadError,
        response: uploadResponse,
      } = await apiClient.POST('/api/v1/input-files/{inputFileId}/upload-url', {
        params: {
          path: { inputFileId },
        },
        body: {
          contentType: getUploadContentType(file),
        },
      });

      if (uploadError) {
        throw new Error(
          `Could not create upload URL (${uploadResponse.status}).`,
        );
      }

      if (!uploadData) {
        throw new Error('The upload URL API returned an empty response.');
      }

      try {
        // Step 2: Transfer the file directly to private storage.
        onPhaseChange?.('transferring');

        await putFileToStorage(
          uploadData.uploadUrl,
          uploadData.method,
          uploadData.requiredHeaders,
          file,
          onProgress,
        );

        // Step 3: Verify and complete the upload through the API.
        onPhaseChange?.('verifying');

        const {
          data: completeData,
          error: completeError,
          response: completeResponse,
        } = await apiClient.POST('/api/v1/input-files/{inputFileId}/complete', {
          params: {
            path: { inputFileId },
          },
          body: {
            uploadSessionId: uploadData.uploadSessionId,
          },
        });

        if (completeError) {
          throw new Error(
            `Upload completion failed (${completeResponse.status}).`,
          );
        }

        if (!completeData) {
          throw new Error(
            'The upload completion API returned an empty response.',
          );
        }

        return completeData;
      } catch {
        // The transfer or completion response may have failed even
        // though the object was successfully stored.
        onPhaseChange?.('recovering');

        let reconciliationStatus: number | undefined;

        try {
          const {
            data: reconciledData,
            error: reconciliationError,
            response: reconciliationResponse,
          } = await apiClient.POST(
            '/api/v1/input-files/{inputFileId}/reconcile',
            {
              params: {
                path: { inputFileId },
              },
            },
          );

          reconciliationStatus = reconciliationResponse.status;

          if (reconciliationError) {
            throw new Error('Reconciliation failed.');
          }

          if (!reconciledData) {
            throw new Error('Reconciliation returned an empty response.');
          }

          // Reconciliation confirmed that the object exists and is valid.
          return reconciledData;
        } catch {
          if (reconciliationStatus === 409) {
            throw new Error(
              'The upload could not be verified. File status is being refreshed. If it becomes FAILED, you can safely retry.',
            );
          }

          throw new Error(
            'The upload outcome could not be confirmed. The file may already be stored. Check upload status before retrying.',
          );
        }
      }
    },

    onSettled: async () => {
      // Also refresh after failures because reconciliation may have
      // changed the backend status from UPLOADING to FAILED.
      await queryClient.invalidateQueries({
        queryKey: ['sample', caseId, sampleId],
      });
    },
  });
}

function putFileToStorage(
  uploadUrl: string,
  method: string,
  requiredHeaders: Record<string, string>,
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open(method, uploadUrl);

    for (const [name, value] of Object.entries(requiredHeaders)) {
      xhr.setRequestHeader(name, value);
    }

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const percentage = Math.round((event.loaded / event.total) * 100);

        onProgress(percentage);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`Storage upload failed with HTTP ${xhr.status}.`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(
        new Error(
          'Could not connect to file storage. Check the MinIO CORS configuration and connection.',
        ),
      );
    });

    xhr.addEventListener('abort', () => {
      reject(new Error('File upload was cancelled.'));
    });

    xhr.send(file);
  });
}
