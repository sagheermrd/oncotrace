
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BriefcaseMedical,
  Dna,
  FlaskConical,
  Plus,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { CaseStatusBadge } from "@/features/cases/case-status-badge";
import { researchCases } from "@/features/cases/data";

const metrics = [
  {
    label: "Research cases",
    value: "3",
    description: "Across all workspaces",
    icon: BriefcaseMedical,
  },
  {
    label: "Samples",
    value: "25",
    description: "Registered research samples",
    icon: FlaskConical,
  },
  {
    label: "Variants",
    value: "343",
    description: "Demo variant records",
    icon: Dna,
  },
];

export default function Home() {
  const recentCases = researchCases.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Research overview
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Welcome to OncoTrace AI
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Organize genomic research, explore variants and connect
            scientific evidence in one workspace.
          </p>
        </div>

        <Link
          href="/cases"
          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus size={16} />
          View research cases
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <Card key={metric.label}>
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {metric.label}
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {metric.description}
                  </p>
                </div>

                <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon size={20} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Recent research cases</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Recently updated research workspaces
            </p>
          </div>

          <Link
            href="/cases"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-colors hover:bg-muted"
          >
            View all
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="space-y-3">
          {recentCases.map((researchCase) => (
            <Link
              key={researchCase.id}
              href={`/cases/${researchCase.id}`}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="transition-colors hover:border-primary/30">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <BriefcaseMedical size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {researchCase.name}
                      </p>
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                        {researchCase.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                    <span className="text-xs text-muted-foreground">
                      {researchCase.sampleCount} samples
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {researchCase.variantCount} variants
                    </span>
                    <CaseStatusBadge status={researchCase.status} />
                    <ArrowRight
                      size={16}
                      className="hidden text-muted-foreground sm:block"
                    />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-dashed border-border bg-card/50 p-5">
        <div className="flex items-start gap-3">
          <Activity size={19} className="mt-0.5 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">Research environment</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Dashboard figures currently use synthetic demonstration
              data. Live metrics will be connected to the research APIs
              in a later checkpoint.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
