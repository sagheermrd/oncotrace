import { Badge } from '@/components/ui/badge';
import type { components } from '@/lib/api/schema.js';

type InputFile = components['schemas']['InputFileResponseDto'];

type InputFileMetadataProps = {
  inputFile: InputFile;
};

function formatDate(value: string | null) {
  if (!value) {
    return 'Not available';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatFileSize(value: string | null) {
  if (value === null) {
    return 'Not specified';
  }

  const bytes = Number(value);

  if (!Number.isFinite(bytes) || bytes < 0) {
    return 'Unknown size';
  }

  if (bytes === 0) {
    return '0 Bytes';
  }

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );

  return `${(bytes / 1024 ** unitIndex).toFixed(2)} ${units[unitIndex]}`;
}

function MetadataItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm">{children}</dd>
    </div>
  );
}

export function InputFileMetadata({ inputFile }: InputFileMetadataProps) {
  const isVerified =
    inputFile.status === 'UPLOADED' ||
    inputFile.status === 'VALIDATING' ||
    inputFile.status === 'VALIDATED';

  return (
    <div className="mt-3 space-y-4 rounded-lg border bg-background p-4">
      <section aria-label="Registered file metadata">
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Registered metadata
        </h4>

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <MetadataItem label="File name">{inputFile.fileName}</MetadataItem>

          <MetadataItem label="File type">{inputFile.fileType}</MetadataItem>

          <MetadataItem label="Expected size">
            {formatFileSize(inputFile.expectedSizeBytes)}
          </MetadataItem>

          <MetadataItem label="Registered">
            {formatDate(inputFile.createdAt)}
          </MetadataItem>

          <MetadataItem label="Expected SHA-256">
            {inputFile.expectedChecksumSha256 ? (
              <code className="break-all text-xs">
                {inputFile.expectedChecksumSha256}
              </code>
            ) : (
              'Not provided'
            )}
          </MetadataItem>
        </dl>
      </section>

      <section aria-label="File verification metadata">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Verification metadata
          </h4>

          {isVerified ? (
            <Badge variant="default">Storage verified</Badge>
          ) : (
            <Badge variant="outline">Not verified</Badge>
          )}
        </div>

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <MetadataItem label="Actual size">
            {inputFile.actualSizeBytes !== null
              ? formatFileSize(inputFile.actualSizeBytes)
              : 'Not available'}
          </MetadataItem>

          <MetadataItem label="Actual SHA-256">
            {inputFile.actualChecksumSha256 ? (
              <code className="break-all text-xs">
                {inputFile.actualChecksumSha256}
              </code>
            ) : (
              'Not available'
            )}
          </MetadataItem>

          <MetadataItem label="Verified at">
            {formatDate(inputFile.verifiedAt)}
          </MetadataItem>
        </dl>
      </section>

      {inputFile.status === 'FAILED' && inputFile.failureReason && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/5 p-3"
        >
          <p className="text-sm font-medium text-destructive">
            File upload or verification failed
          </p>
          <p className="mt-1 break-words text-sm text-muted-foreground">
            {inputFile.failureReason}
          </p>
        </div>
      )}
    </div>
  );
}
