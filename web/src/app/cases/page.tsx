
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseMedical,
  Plus,
  Search,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { CaseStatusBadge } from "@/features/cases/case-status-badge";
import { researchCases } from "@/features/cases/data";

export const metadata = {
  title: "Research Cases",
};

export default function ResearchCasesPage() {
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
          {researchCases.length} demonstration cases
        </p>
      </div>

      <section className="space-y-3">
        {researchCases.map((researchCase) => (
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
                      {researchCase.description}
                    </p>

                    <p className="mt-2 text-[11px] text-muted-foreground">
                      ID: {researchCase.id}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-6 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="text-sm font-semibold">
                      {researchCase.sampleCount}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Samples
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-sm font-semibold">
                      {researchCase.variantCount}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Variants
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

      <p className="text-xs text-muted-foreground">
        Demonstration records only. Search, filtering and case creation
        will be implemented in a later stage.
      </p>
    </div>
  );
}
