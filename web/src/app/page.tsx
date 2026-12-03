
import { Activity, FlaskConical, Microscope } from "lucide-react";

export default function Home() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Research overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Welcome to OncoTrace AI
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Organize genomic research, explore variants and connect scientific
          evidence in one workspace.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <Microscope size={20} />
          </div>
          <h2 className="mt-4 text-sm font-semibold">Research cases</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Manage research cases and their associated samples.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <FlaskConical size={20} />
          </div>
          <h2 className="mt-4 text-sm font-semibold">Genomic samples</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Organize sample metadata and registered input files.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <Activity size={20} />
          </div>
          <h2 className="mt-4 text-sm font-semibold">Variant analysis</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Explore processed variants and scientific annotations.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
        <h2 className="text-sm font-semibold">
          Your research workspace is ready
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          Dashboard metrics and research workflows will be introduced in the
          next checkpoint.
        </p>
      </div>
    </div>
  );
}
