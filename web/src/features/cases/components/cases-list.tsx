'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseMedical,
  Plus,
  Search,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/states/query-states';
import { CaseStatusBadge } from '@/features/cases/case-status-badge';
import { useCases } from '@/features/cases/api/use-cases';
import { formatDate } from '@/lib/format-date';

export function CasesList() {
  const [search, setSearch] = useState('');
  const [cursor, setCursor] = useState<string | undefined>();
  const [previousCursors, setPreviousCursors] = useState<
    (string | undefined)[]
  >([]);

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    isPlaceholderData,
  } = useCases({
    limit: 20,
    cursor,
  });

  const normalizedSearch = search.trim().toLowerCase();

  const filteredCases =
    data?.items.filter((researchCase) => {
      if (!normalizedSearch) {
        return true;
      }

      const searchableText = [
        researchCase.name,
        researchCase.description ?? '',
        researchCase.externalReference ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    }) ?? [];

  function goToNextPage() {
    const nextCursor = data?.pageInfo.nextCursor;

    if (!nextCursor || isFetching) {
      return;
    }

    setPreviousCursors((current) => [...current, cursor]);
    setCursor(nextCursor);
  }

  function goToPreviousPage() {
    if (previousCursors.length === 0 || isFetching) {
      return;
    }

    const previousCursor =
      previousCursors[previousCursors.length - 1];

    setPreviousCursors((current) => current.slice(0, -1));
    setCursor(previousCursor);
  }

  function handleSearchChange(value: string) {
    setSearch(value);

    // Search applies to the current page. Return to the first
    // API page so the user does not search an unexpected page.
    setCursor(undefined);
    setPreviousCursors([]);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Workspace
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Research Cases
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage research cases and explore their associated samples.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Case creation will be implemented in a later checkpoint"
          className="inline-flex h-9 cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground opacity-70"
        >
          <Plus size={16} />
          New research case
        </button>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex h-10 max-w-md items-center gap-2 rounded-lg border border-border bg-card px-3">
          <Search
            size={16}
            className="shrink-0 text-muted-foreground"
          />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              handleSearchChange(event.target.value)
            }
            placeholder="Search name, description or reference"
            aria-label="Search research cases"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <p className="text-xs text-muted-foreground">
          {isPending
            ? 'Loading cases…'
            : `${filteredCases.length} cases on this page`}
        </p>
      </div>

      {isPending && !data && (
        <LoadingState label="Loading research cases" />
      )}

      {isError && (
        <ErrorState
          title="Unable to load research cases"
          message={
            error instanceof Error
              ? error.message
              : 'An unexpected error occurred while loading cases.'
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      )}

      {!isPending && !isError && data?.items.length === 0 && (
        <EmptyState
          title="No research cases yet"
          description="Research cases created in your workspace will appear here."
          icon={
            <BriefcaseMedical
              size={28}
              className="text-muted-foreground"
            />
          }
        />
      )}

      {!isPending &&
        !isError &&
        data &&
        data.items.length > 0 &&
        filteredCases.length === 0 && (
          <EmptyState
            title="No matching research cases"
            description="Try a different search term. Search currently covers the cases on this API page."
            icon={
              <Search
                size={28}
                className="text-muted-foreground"
              />
            }
          />
        )}

      {!isPending && !isError && data && filteredCases.length > 0 && (
        <section className="space-y-3" aria-label="Research cases">
          {filteredCases.map((researchCase) => (
            <Link
              key={researchCase.id}
              href={`/cases/${researchCase.id}`}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="transition-colors hover:border-primary/30">
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <BriefcaseMedical size={19} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold">
                          {researchCase.name}
                        </h2>

                        <CaseStatusBadge
                          status={researchCase.status}
                        />
                      </div>

                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                        {researchCase.description ||
                          'No description provided.'}
                      </p>

                      {researchCase.externalReference && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Reference: {researchCase.externalReference}
                        </p>
                      )}

                      <p className="mt-2 break-all text-[11px] text-muted-foreground">
                        ID: {researchCase.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-6 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-medium">
                        {formatDate(researchCase.createdAt)}
                      </p>

                      <p className="text-[11px] text-muted-foreground">
                        Created
                      </p>
                    </div>

                    <ArrowRight
                      size={17}
                      className="text-muted-foreground"
                    />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </section>
      )}

      {data && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            {isFetching && isPlaceholderData
              ? 'Loading the next page…'
              : 'Cases are loaded from your OncoTrace API.'}
          </p>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={goToPreviousPage}
              disabled={previousCursors.length === 0 || isFetching}
            >
              <ArrowLeft size={15} />
              Previous
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={goToNextPage}
              disabled={
                !data.pageInfo.hasNextPage ||
                !data.pageInfo.nextCursor ||
                isFetching
              }
            >
              Next
              <ArrowRight size={15} />
            </Button>
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Research records are displayed from your connected OncoTrace API.
        Research use only — not for clinical diagnosis.
      </p>
    </div>
  );
}