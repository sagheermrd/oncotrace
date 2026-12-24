'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dna,
  FlaskConical,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CaseStatusBadge } from '@/features/cases/case-status-badge';
import { SampleStatusBadge } from '@/features/cases/sample-status-badge';
import { useCase } from '@/features/cases/api/use-case';
import { useCaseSamples } from '@/features/cases/api/use-case-samples';
import { CreateSampleForm } from '@/features/cases/components/create-sample-form';

type CaseDetailProps = {
  caseId: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function CaseDetail({ caseId }: CaseDetailProps) {
  const [cursors, setCursors] = useState<(string | undefined)[]>([
    undefined,
  ]);
  const [pageIndex, setPageIndex] = useState(0);

  const caseQuery = useCase(caseId);

  const samplesQuery = useCaseSamples(
    caseId,
    {
      limit: 10,
      cursor: cursors[pageIndex],
    },
    caseQuery.isSuccess,
  );

  const researchCase = caseQuery.data;
  const samples = samplesQuery.data?.items ?? [];
  const pageInfo = samplesQuery.data?.pageInfo;

  function goToNextPage() {
    if (!pageInfo?.hasNextPage || !pageInfo.nextCursor) {
      return;
    }

    const nextCursor = pageInfo.nextCursor;

    setCursors((current) => [
      ...current.slice(0, pageIndex + 1),
      nextCursor,
    ]);

    setPageIndex((current) => current + 1);
  }

  function goToPreviousPage() {
    setPageIndex((current) => Math.max(0, current - 1));
  }

  if (caseQuery.isPending) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="h-7 w-48 animate-pulse rounded bg-muted" />
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (caseQuery.isError || !researchCase) {
    return (
      <div className="mx-auto max-w-7xl space-y-4">
        <Link
          href="/cases"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={15} />
          Back to research cases
        </Link>

        <Card>
          <CardContent className="space-y-3 p-8 text-center">
            <h1 className="text-lg font-semibold">
              Unable to load this research case
            </h1>
            <p className="text-sm text-muted-foreground">
              The case may not exist, or you may not have access to it.
            </p>
            <button
              type="button"
              onClick={() => caseQuery.refetch()}
              className="text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link
        href="/cases"
        className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={15} />
        Back to research cases
      </Link>

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              {researchCase.name}
            </h1>
            <CaseStatusBadge status={researchCase.status} />
          </div>

          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {researchCase.description ||
              'No description has been added to this case.'}
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            Case ID: {researchCase.id}
          </p>

          {researchCase.externalReference && (
            <p className="mt-1 text-xs text-muted-foreground">
              External reference: {researchCase.externalReference}
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">
                Samples on this page
              </p>
              <p className="mt-2 text-2xl font-semibold">
                {samplesQuery.isPending ? '—' : samples.length}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Current page only
              </p>
            </div>
            <FlaskConical className="text-primary" size={21} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">
                Variants
              </p>
              <p className="mt-2 text-2xl font-semibold">—</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Variant analysis not connected yet
              </p>
            </div>
            <Dna className="text-primary" size={21} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Case information
          </CardTitle>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Created</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="text-muted-foreground" />
              {formatDate(researchCase.createdAt)}
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Last updated
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="text-muted-foreground" />
              {formatDate(researchCase.updatedAt)}
            </div>
          </div>
        </CardContent>
      </Card>

      <CreateSampleForm caseId={caseId} />

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Samples</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Samples registered under this research case
          </p>
        </div>

        <Card>
          {samplesQuery.isPending ? (
            <CardContent className="space-y-3 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-muted"
                />
              ))}
            </CardContent>
          ) : samplesQuery.isError ? (
            <CardContent className="space-y-3 p-8 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load samples.
              </p>
              <button
                type="button"
                onClick={() => samplesQuery.refetch()}
                className="text-sm font-medium text-primary hover:underline"
              >
                Try again
              </button>
            </CardContent>
          ) : samples.length === 0 ? (
            <CardContent className="p-8 text-center">
              <FlaskConical className="mx-auto text-muted-foreground" size={24} />
              <p className="mt-3 text-sm font-medium">
                No samples registered
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Samples added to this case will appear here.
              </p>
            </CardContent>
          ) : (
            <>
              <div className="divide-y divide-border">
                {samples.map((sample) => (
                  <Link
                    key={sample.id}
                    href={`/cases/${caseId}/samples/${sample.id}`}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                        <FlaskConical size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-medium">
                          {sample.externalId}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {sample.sampleType} · {sample.id}
                        </p>
                      </div>
                    </div>

                    <SampleStatusBadge status={sample.status} />
                  </Link>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border p-3">
                <p className="text-xs text-muted-foreground">
                  Page {pageIndex + 1}
                  {samplesQuery.isPlaceholderData
                    ? ' · Loading'
                    : ''}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goToPreviousPage}
                    disabled={pageIndex === 0 || samplesQuery.isFetching}
                    className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={goToNextPage}
                    disabled={
                      !pageInfo?.hasNextPage ||
                      samplesQuery.isFetching ||
                      !pageInfo.nextCursor
                    }
                    className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </Card>
      </section>

      <p className="text-xs text-muted-foreground">
        OncoTrace AI is a research platform. Displayed records are retrieved
        from the development API and are not for clinical diagnosis.
      </p>
    </div>
  );
}