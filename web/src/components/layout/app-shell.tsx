
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  BriefcaseMedical,
  ChevronDown,
  Dna,
  FileInput,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Microscope,
  Search,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Research Cases",
    href: "/cases",
    icon: BriefcaseMedical,
  },
  {
    label: "Samples",
    href: "/samples",
    icon: FlaskConical,
  },
  {
    label: "Input Files",
    href: "/input-files",
    icon: FileInput,
  },
  {
    label: "Variant Analysis",
    href: "/variants",
    icon: Dna,
  },
  {
    label: "Evidence Library",
    href: "/evidence",
    icon: BookOpen,
  },
  {
    label: "Reports",
    href: "/reports",
    icon: FileText,
  },
];

function Sidebar({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Dna size={21} strokeWidth={2} />
        </div>

        <div>
          <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            OncoTrace AI
          </p>
          <p className="text-[11px] text-muted-foreground">
            Genomics Research
          </p>
        </div>
      </div>

      <div className="px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          Workspace
        </p>

        <nav className="space-y-1" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }`}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-sidebar-border p-4">
        <div className="rounded-xl bg-secondary/70 p-3">
          <div className="flex items-center gap-2">
            <Microscope size={16} className="text-primary" />
            <span className="text-xs font-semibold text-foreground">
              Research workspace
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            Research and scientific evidence environment.
          </p>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-600" />
            <span className="text-[10px] text-muted-foreground">
              Demo environment
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function getPageTitle(pathname: string) {
  const currentPage = navigation.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/" && pathname.startsWith(`${item.href}/`)),
  );

  return currentPage?.label ?? "OncoTrace AI";
}

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-screen">
          <Sidebar />
        </div>
      </aside>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />

          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
            <div className="absolute right-3 top-4 z-20">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
              >
                <X size={18} />
              </button>
            </div>

            <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="flex size-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted lg:hidden"
            >
              <Menu size={19} />
            </button>

            <div>
              <p className="text-sm font-semibold text-foreground">
                {pageTitle}
              </p>
              <p className="hidden text-[11px] text-muted-foreground sm:block">
                Genomics research workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-muted-foreground sm:flex">
              <Search size={15} />
              <span className="text-xs">
                Search workspace
              </span>
              <span className="ml-4 rounded border border-border px-1.5 py-0.5 text-[10px]">
                ⌘ K
              </span>
            </div>

            <div className="flex items-center gap-2 border-l border-border pl-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
                R
              </div>

              <div className="hidden sm:block">
                <p className="text-xs font-medium text-foreground">
                  Researcher
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Workspace user
                </p>
              </div>

              <ChevronDown
                size={14}
                className="hidden text-muted-foreground sm:block"
              />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-border px-4 py-3 text-center text-[11px] text-muted-foreground sm:px-6 lg:px-8">
          OncoTrace AI · Research use only · Not for clinical diagnosis
        </footer>
      </div>
    </div>
  );
}
