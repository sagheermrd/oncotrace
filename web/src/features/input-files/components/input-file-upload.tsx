
'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useUploadInputFile } from '@/features/input-files/api/use-upload-input-file';

type InputFileUploadProps = {
  caseId: string;
  sampleId: string;
  inputFileId: string;
  fileName: string;
  expectedSizeBytes: string | null;
  status: string;
};

export function InputFileUpload({
  caseId,
  sampleId,
  inputFileId,
  fileName,
  expectedSizeBytes,
  status,
}: InputFileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [validationError, setValidationError] = useState('');

  const upload = useUploadInputFile({
    caseId,
    sampleId,
    inputFileId,
  });

  const canUpload = status === 'REGISTERED' || status === 'FAILED';

  async function handleUpload() {
    setValidationError('');

    if (!file) {
      setValidationError('Please select a file first.');
      return;
    }

    if (file.name !== fileName) {
      setValidationError(
        `Selected file must be named "${fileName}".`,
      );
      return;
    }

    if (
      expectedSizeBytes !== null &&
      file.size.toString() !== expectedSizeBytes
    ) {
      setValidationError(
        `File size does not match the registered size (${expectedSizeBytes} bytes).`,
      );
      return;
    }

    setProgress(0);

    try {
      await upload.mutateAsync({
        file,
        onProgress: setProgress,
      });

      setFile(null);
    } catch {
      // The mutation error is displayed below.
    }
  }

  if (!canUpload) {
    return null;
  }

  return (
    <div className="mt-4 space-y-3 rounded-lg border bg-muted/20 p-3">
      <div className="space-y-1">
        <p className="text-sm font-medium">Upload actual file</p>
        <p className="text-xs text-muted-foreground">
          Select the file matching the registered metadata.
          The browser transfers it directly to private storage.
        </p>
      </div>

      <input
        type="file"
        disabled={upload.isPending}
        onChange={(event) => {
          setValidationError('');
          upload.reset();
          setProgress(0);
          setFile(event.target.files?.[0] ?? null);
        }}
        className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-primary-foreground"
      />

      {file && (
        <p className="text-xs text-muted-foreground">
          Selected: {file.name} ({file.size.toLocaleString()} bytes)
        </p>
      )}

      {validationError && (
        <p role="alert" className="text-sm text-destructive">
          {validationError}
        </p>
      )}

      {upload.isPending && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span>Uploading to storage...</span>
            <span>{progress}%</span>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="File upload progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {upload.isError && (
        <p role="alert" className="text-sm text-destructive">
          {upload.error.message}
        </p>
      )}

      {upload.isSuccess && (
        <p role="status" className="text-sm text-green-700">
          File uploaded and verified successfully.
        </p>
      )}

      <div className="flex justify-end">
        <Button
          type="button"
          disabled={!file || upload.isPending}
          onClick={handleUpload}
        >
          {upload.isPending ? 'Uploading...' : 'Upload file'}
        </Button>
      </div>
    </div>
  );
}
