
'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useCreateInputFile } from '@/features/input-files/api/use-create-input-file';

type CreateInputFileFormProps = {
  caseId: string;
  sampleId: string;
};

const FILE_TYPES = [
  'FASTQ',
  'BAM',
  'CRAM',
  'VCF',
  'GVCF',
  'BED',
  'OTHER',
] as const;

export function CreateInputFileForm({
  caseId,
  sampleId,
}: CreateInputFileFormProps) {
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] =
    useState<(typeof FILE_TYPES)[number]>('VCF');
  const [expectedSizeBytes, setExpectedSizeBytes] = useState('');
  const [expectedChecksumSha256, setExpectedChecksumSha256] =
    useState('');
  const [validationError, setValidationError] = useState('');

  const createInputFile = useCreateInputFile({ caseId, sampleId });

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setValidationError('');

    const trimmedFileName = fileName.trim();
    const trimmedSize = expectedSizeBytes.trim();
    const trimmedChecksum = expectedChecksumSha256.trim();

    if (!trimmedFileName) {
      setValidationError('Please enter a file name.');
      return;
    }

    if (trimmedFileName.length > 255) {
      setValidationError('File name cannot exceed 255 characters.');
      return;
    }

    if (trimmedSize && !/^(0|[1-9]\d{0,18})$/.test(trimmedSize)) {
      setValidationError(
        'Expected file size must be a non-negative integer.',
      );
      return;
    }

    if (
      trimmedChecksum &&
      !/^[a-fA-F0-9]{64}$/.test(trimmedChecksum)
    ) {
      setValidationError(
        'SHA-256 checksum must contain exactly 64 hexadecimal characters.',
      );
      return;
    }

    try {
      await createInputFile.mutateAsync({
        fileName: trimmedFileName,
        fileType,
        ...(trimmedSize
          ? { expectedSizeBytes: trimmedSize }
          : {}),
        ...(trimmedChecksum
          ? { expectedChecksumSha256: trimmedChecksum }
          : {}),
      });

      setFileName('');
      setFileType('VCF');
      setExpectedSizeBytes('');
      setExpectedChecksumSha256('');
    } catch {
      // The mutation error is displayed below.
    }
  }

  const mutationError = createInputFile.error?.message;
  const isConflict = mutationError?.includes('(409)');

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="input-file-name"
            className="text-sm font-medium"
          >
            File name
          </label>
          <input
            id="input-file-name"
            type="text"
            maxLength={255}
            required
            value={fileName}
            onChange={(event) => setFileName(event.target.value)}
            placeholder="sample-001.vcf"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="input-file-type"
            className="text-sm font-medium"
          >
            File type
          </label>
          <select
            id="input-file-type"
            value={fileType}
            onChange={(event) =>
              setFileType(
                event.target.value as (typeof FILE_TYPES)[number],
              )
            }
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {FILE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="expected-size"
            className="text-sm font-medium"
          >
            Expected size (bytes)
            <span className="ml-1 text-muted-foreground">
              Optional
            </span>
          </label>
          <input
            id="expected-size"
            type="text"
            inputMode="numeric"
            value={expectedSizeBytes}
            onChange={(event) =>
              setExpectedSizeBytes(event.target.value)
            }
            placeholder="1048576"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="expected-checksum"
            className="text-sm font-medium"
          >
            SHA-256 checksum
            <span className="ml-1 text-muted-foreground">
              Optional
            </span>
          </label>
          <input
            id="expected-checksum"
            type="text"
            value={expectedChecksumSha256}
            onChange={(event) =>
              setExpectedChecksumSha256(event.target.value)
            }
            placeholder="64-character hexadecimal checksum"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
      </div>

      {validationError && (
        <p role="alert" className="text-sm text-destructive">
          {validationError}
        </p>
      )}

      {createInputFile.isError && (
        <p role="alert" className="text-sm text-destructive">
          {isConflict
            ? 'This input file may already be registered. Check the sample file list.'
            : mutationError || 'Unable to register the input file.'}
        </p>
      )}

      {createInputFile.isSuccess && (
        <p role="status" className="text-sm text-green-700">
          Input-file metadata registered successfully.
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={createInputFile.isPending}>
          {createInputFile.isPending
            ? 'Registering...'
            : 'Register input file'}
        </Button>
      </div>
    </form>
  );
}
