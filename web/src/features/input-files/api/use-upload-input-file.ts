import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api/client';
import { getUploadContentType } from '@/features/input-files/lib/get-upload-content-type';

type UploadInputFileParams = {
  caseId: string;
  sampleId: string;
  inputFileId: string;
  file: File;
  onProgress?: (percentage: number) => void;
};

export function useUploadInputFile({
  caseId,
  sampleId,
  inputFileId,
}: Omit<UploadInputFileParams, 'file' | 'onProgress'>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      onProgress,
    }: Pick<UploadInputFileParams, 'file' | 'onProgress'>) => {
      // Step 1: Request a presigned upload URL from our API.
      const { data: uploadData, error: uploadError, response: uploadResponse } =
        await apiClient.POST(
          '/api/v1/input-files/{inputFileId}/upload-url',
          {
            params: {
              path: { inputFileId },
            },
            body: {
              contentType:  getUploadContentType(file),
            },
          },
        );

      if (uploadError) {
        throw new Error(
          `Could not create upload URL (${uploadResponse.status}).`,
        );
      }

      if (!uploadData) {
        throw new Error('The upload URL API returned an empty response.');
      }

      // Step 2: Upload directly to MinIO, not through NestJS.
      await putFileToStorage(
        uploadData.uploadUrl,
        uploadData.method,
        uploadData.requiredHeaders,
        file,
        onProgress,
      );

      // Step 3: Ask the API to verify and complete the upload.
      const { data: completeData, error: completeError, response: completeResponse } =
        await apiClient.POST(
          '/api/v1/input-files/{inputFileId}/complete',
          {
            params: {
              path: { inputFileId },
            },
            body: {
              uploadSessionId: uploadData.uploadSessionId,
            },
          },
        );

      if (completeError) {
        throw new Error(
          `File was transferred, but upload verification failed (${completeResponse.status}).`,
        );
      }

      if (!completeData) {
        throw new Error(
          'The upload completion API returned an empty response.',
        );
      }

      return completeData;
    },

    onSuccess: async () => {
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
        onProgress?.(percentage);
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
