
'use client';

import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  BriefcaseMedical,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CaseStatusBadge } from '@/features/cases/case-status-badge';
import { useCases } from '@/features/cases/api/use-cases';

export function CasesList() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useCases({ limit: 20 });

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
        <div className="flex h-10 max-w-md items-center gap-2 rounded-lg border border-border bg-card px-3 text-muted-foreground">
          <Search size={16} />
          <span className="text-sm">Search research cases</span>
        </div>

        <p className="text-xs text-muted-foreground">
          {isPending
            ? 'Loading cases…'
            : `${data?.items.length ?? 0} research cases`}
        </p>
      </div>

      {isPending && (
        <section
          className="space-y-3"
          aria-label="Loading research cases"
          aria-busy="true"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="size-10 animate-pulse rounded-lg bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-72 max-w-full animate-pulse rounded bg-muted" />
                </div>z
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      {isError && (
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle size={18} />
              <h2 className="text-sm font-semibold">
                Unable to load research cases
              </h2>
            </div>

            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : 'An unexpected error occurred while loading cases.'}
            </p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                size={15}
                className={isFetching ? 'animate-spin' : ''}
              />
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {!isPending && !isError && data?.items.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <BriefcaseMedical
              size={28}
              className="text-muted-foreground"
            />
            <h2 className="text-sm font-semibold">
              No research cases yet
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Research cases created in your workspace will appear here.
            </p>
          </CardContent>
        </Card>
      )}

      {!isPending && !isError && data && data.items.length > 0 && (
        <section className="space-y-3">
          {data.items.map((researchCase) => (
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
                        <CaseStatusBadge status={researchCase.status} />
                      </div>

                      <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                        {researchCase.description ||
                          'No description provided.'}
                      </p>

                      <p className="mt-2 break-all text-[11px] text-muted-foreground">
                        ID: {researchCase.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-6 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-medium">
                        {new Date(researchCase.createdAt).toLocaleDateString()}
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

      {data?.pageInfo.hasNextPage && (
        <p className="text-center text-xs text-muted-foreground">
          More cases are available. Pagination will be added in a later checkpoint.
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        Research records are displayed from your connected OncoTrace API.
        Research use only — not for clinical diagnosis.
      </p>
    </div>
  );
}
