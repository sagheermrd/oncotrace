
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Dna,
  FileInput,
  FlaskConical,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CaseStatusBadge } from "@/features/cases/case-status-badge";
import { SampleStatusBadge } from "@/features/cases/sample-status-badge";
import { researchCases, researchSamples } from "@/features/cases/data";

export default async function ResearchCaseDetailPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;

  const researchCase = researchCases.find(
    (item) => item.id === caseId,
  );

  if (!researchCase) {
    notFound();
  }

  const samples = researchSamples[caseId] ?? [];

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
            {researchCase.description}
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            Case ID: {researchCase.id}
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Samples</p>
              <p className="mt-2 text-2xl font-semibold">
                {researchCase.sampleCount}
              </p>
            </div>
            <FlaskConical className="text-primary" size={21} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Variants</p>
              <p className="mt-2 text-2xl font-semibold">
                {researchCase.variantCount}
              </p>
            </div>
            <Dna className="text-primary" size={21} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs text-muted-foreground">Input files</p>
              <p className="mt-2 text-2xl font-semibold">—</p>
              <p className="text-[11px] text-muted-foreground">
                File summary not connected yet
              </p>
            </div>
            <FileInput className="text-primary" size={21} />
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Case information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Created</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="text-muted-foreground" />
              {researchCase.createdAt}
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Last updated</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <CalendarDays size={15} className="text-muted-foreground" />
              {researchCase.updatedAt}
            </div>
          </div>
        </CardContent>
      </Card>

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Samples</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Samples registered under this research case
          </p>
        </div>

        <Card>
          {samples.length > 0 ? (
            <div className="divide-y divide-border">
              {samples.map((sample) => (
                <div
                  key={sample.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                      <FlaskConical size={17} />
                    </div>

                    <div>
                      <p className="text-sm font-medium">{sample.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {sample.id} · {sample.type}
                      </p>
                    </div>
                  </div>

                  <SampleStatusBadge status={sample.status} />
                </div>
              ))}
            </div>
          ) : (
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              No demonstration samples available for this case.
            </CardContent>
          )}
        </Card>
      </section>

      <p className="text-xs text-muted-foreground">
        All displayed records are synthetic demonstration data. Sample
        management and file workflows will be connected in later
        checkpoints.
      </p>
    </div>
  );
}
