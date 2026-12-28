'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useReconcileInputFile } from '@/features/input-files/api/use-reconcile-input-file';
import {
  useUploadInputFile,
  type UploadPhase,
} from '@/features/input-files/api/use-upload-input-file';

type InputFileUploadProps = {
  caseId: string;
  sampleId: string;
  inputFileId: string;
  fileName: string;
  expectedSizeBytes: string | null;
  status: string;
};

const phaseLabels: Record<UploadPhase, string> = {
  'requesting-url': 'Preparing secure upload...',
  transferring: 'Transferring file to private storage...',
  verifying: 'Verifying stored file...',
  recovering: 'Checking whether the upload completed...',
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
  const [phase, setPhase] = useState<UploadPhase | null>(null);
  const [validationError, setValidationError] = useState('');

  const upload = useUploadInputFile({
    caseId,
    sampleId,
    inputFileId,
  });

  const reconcile = useReconcileInputFile({
    caseId,
    sampleId,
    inputFileId,
  });

  const canUpload = status === 'REGISTERED' || status === 'FAILED';
  const canRecover = status === 'UPLOADING';

  async function handleUpload() {
    setValidationError('');

    if (!file) {
      setValidationError('Please select a file first.');
      return;
    }

    if (file.name !== fileName) {
      setValidationError(`Selected file must be named "${fileName}".`);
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
    setPhase('requesting-url');

    try {
      await upload.mutateAsync({
        file,
        onProgress: setProgress,
        onPhaseChange: setPhase,
      });

      setFile(null);
      setPhase(null);
    } catch {
      // The mutation error is displayed below.
    }
  }

  async function handleReconcile() {
    try {
      await reconcile.mutateAsync();
    } catch {
      // The reconciliation error is displayed below.
    }
  }

  if (!canUpload && !canRecover) {
    return null;
  }

  return (
    <div className="mt-4 space-y-3 rounded-lg border bg-muted/20 p-3">
      {canRecover ? (
        <>
          <div className="space-y-1">
            <p className="text-sm font-medium">Upload requires verification</p>

            <p className="text-xs text-muted-foreground">
              The previous upload was interrupted or its result could not be
              confirmed. Check the stored object before retrying.
            </p>
          </div>

          {reconcile.isError && (
            <p role="alert" className="text-sm text-destructive">
              {reconcile.error.message}
            </p>
          )}

          {reconcile.isSuccess && (
            <p role="status" className="text-sm text-green-700">
              File uploaded and verified successfully.
            </p>
          )}

          <div className="flex justify-end">
            <Button
              type="button"
              disabled={reconcile.isPending}
              onClick={handleReconcile}
            >
              {reconcile.isPending
                ? 'Checking status...'
                : 'Check upload status'}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="space-y-1">
            <p className="text-sm font-medium">Upload actual file</p>

            <p className="text-xs text-muted-foreground">
              Select the file matching the registered metadata. The browser
              transfers it directly to private storage.
            </p>
          </div>

          <input
            type="file"
            disabled={upload.isPending}
            onChange={(event) => {
              setValidationError('');
              upload.reset();
              setProgress(0);
              setPhase(null);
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

          {upload.isPending && phase && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                {phaseLabels[phase]}
              </p>

              {phase === 'transferring' && (
                <div className="flex justify-between text-xs">
                  <span>Upload progress</span>
                  <span>{progress}%</span>
                </div>
              )}

              {phase === 'transferring' && (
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
              )}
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
        </>
      )}
    </div>
  );
}
