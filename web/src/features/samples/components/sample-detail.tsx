'use client';

import Link from 'next/link';
import { ArrowLeft, CalendarDays, File, FlaskConical } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SampleStatusBadge } from '@/features/cases/sample-status-badge';
import { useSample } from '@/features/samples/api/use-sample';
import { CreateInputFileForm } from '@/features/input-files/components/create-input-file-form';
import { InputFileUpload } from '@/features/input-files/components/input-file-upload';
import { InputFileMetadata } from '@/features/input-files/components/input-file-metadata';

type SampleDetailProps = {
  caseId: string;
  sampleId: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function formatFileSize(value: string | null) {
  if (value === null) {
    return 'Size not specified';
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

function FileStatusBadge({
  status,
}: {
  status:
    | 'REGISTERED'
    | 'UPLOADING'
    | 'UPLOADED'
    | 'VALIDATING'
    | 'VALIDATED'
    | 'FAILED';
}) {
  const variants = {
    REGISTERED: 'secondary',
    UPLOADING: 'outline',
    UPLOADED: 'default',
    VALIDATING: 'outline',
    VALIDATED: 'default',
    FAILED: 'destructive',
  } as const;

  return <Badge variant={variants[status]}>{status.replace('_', ' ')}</Badge>;
}

export function SampleDetail({ caseId, sampleId }: SampleDetailProps) {
  const sampleQuery = useSample({ caseId, sampleId });

  if (sampleQuery.isPending) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="h-7 w-48 animate-pulse rounded bg-muted" />
        <div className="h-32 animate-pulse rounded-xl bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (sampleQuery.isError || !sampleQuery.data) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <Link
          href={`/cases/${caseId}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={15} />
          Back to research case
        </Link>

        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <h1 className="text-lg font-semibold">
              Unable to load this sample
            </h1>
            <p className="text-sm text-muted-foreground">
              The sample may not exist, or you may not have access to it.
            </p>
            <button
              type="button"
              onClick={() => sampleQuery.refetch()}
              className="text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const sample = sampleQuery.data;
  const inputFiles = sample.inputFiles ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link
        href={`/cases/${caseId}`}
        className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={15} />
        Back to research case
      </Link>

      <section>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {sample.externalId}
          </h1>
          <SampleStatusBadge status={sample.status} />
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Sample details and associated genomic input files.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Sample type</p>
              <p className="mt-2 text-lg font-semibold">{sample.sampleType}</p>
            </div>
            <FlaskConical className="text-primary" size={22} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Input files</p>
              <p className="mt-2 text-lg font-semibold">{inputFiles.length}</p>
            </div>
            <File className="text-primary" size={22} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sample information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Sample ID</p>
            <p className="mt-2 break-all text-sm">{sample.id}</p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Research case ID</p>
            <p className="mt-2 break-all text-sm">{sample.caseId}</p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Created</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="text-muted-foreground" />
              {formatDate(sample.createdAt)}
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Last updated</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="text-muted-foreground" />
              {formatDate(sample.updatedAt)}
            </div>
          </div>
        </CardContent>
      </Card>

      <section>
        <div className="mb-6">
          <h3 className="mb-3 text-sm font-semibold">
            Register input-file metadata
          </h3>

          <CreateInputFileForm caseId={caseId} sampleId={sampleId} />
        </div>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Input files</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Genomic files registered for this sample.
          </p>
        </div>
        <Card>
          {inputFiles.length === 0 ? (
            <CardContent className="p-8 text-center">
              <File className="mx-auto text-muted-foreground" size={25} />
              <p className="mt-3 text-sm font-medium">
                No input files registered
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Registered sequencing and genomic files will appear here.
              </p>
            </CardContent>
          ) : (
            <div className="divide-y divide-border">
              {inputFiles.map((inputFile) => (
                <article key={inputFile.id} className="space-y-3 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                        <File size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {inputFile.fileName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {inputFile.fileType} ·{' '}
                          {formatFileSize(inputFile.expectedSizeBytes)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <FileStatusBadge status={inputFile.status} />
                      <span className="text-xs text-muted-foreground">
                        Registered {formatDate(inputFile.createdAt)}
                      </span>
                    </div>
                  </div>

                  <InputFileMetadata inputFile={inputFile} />

                  <InputFileUpload
                    caseId={caseId}
                    sampleId={sampleId}
                    inputFileId={inputFile.id}
                    fileName={inputFile.fileName}
                    expectedSizeBytes={inputFile.expectedSizeBytes}
                    status={inputFile.status}
                  />
                </article>
              ))}
            </div>
          )}
        </Card>
      </section>

      <p className="text-xs text-muted-foreground">
        OncoTrace AI is a research platform. File storage status does not
        indicate successful genomic validation or analysis.
      </p>
    </div>
  );
}
