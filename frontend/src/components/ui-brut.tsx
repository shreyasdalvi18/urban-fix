import Link from "next/link";
import type { ReactNode } from "react";
import type { Severity, Status } from "@/lib/mock-data";

const sevBg: Record<Severity, string> = {
  Critical: "bg-critical",
  High: "bg-high",
  Medium: "bg-medium",
  Low: "bg-low",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`pill-brut ${sevBg[severity]} text-ink`}>{severity}</span>;
}

const statusBg: Record<Status, string> = {
  Submitted: "bg-card",
  "In Progress": "bg-medium",
  Resolved: "bg-low",
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`pill-brut ${statusBg[status]} text-ink`}>{status}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`brut p-5 ${className}`}>{children}</div>;
}

export function SectionTitle({ children, kicker }: { children: ReactNode; kicker?: string }) {
  return (
    <div className="mb-6">
      {kicker && (
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">
          {kicker}
        </p>
      )}
      <h2 className="text-2xl font-black uppercase tracking-wide sm:text-3xl">{children}</h2>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b-[3px] border-ink bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-black uppercase tracking-[0.15em]">
          Urban<span className="text-accent">Fix</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest">
          <Link href="/report" className="brut-flat bg-card px-3 py-2">
            Report
          </Link>
          <Link href="/complaints" className="brut-flat bg-card px-3 py-2">
            My Complaints
          </Link>
          <Link href="/admin/login" className="brut-flat bg-ink px-3 py-2 text-background">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function AdminHeader({ active }: { active: "dashboard" | "analytics" }) {
  return (
    <header className="border-b-[3px] border-ink bg-ink text-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3">
        <Link href="/admin" className="text-lg font-black uppercase tracking-[0.15em]">
          UrbanFix <span className="text-accent">Admin</span>
        </Link>
        <nav className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
          <Link
            href="/admin"
            className={`brut-flat px-3 py-2 ${active === "dashboard" ? "bg-accent text-ink" : "bg-ink text-background"}`}
          >
            Dashboard
          </Link>
          <Link
            href="/admin/analytics"
            className={`brut-flat px-3 py-2 ${active === "analytics" ? "bg-accent text-ink" : "bg-ink text-background"}`}
          >
            Analytics
          </Link>
          <Link href="/" className="brut-flat bg-ink px-3 py-2 text-background">
            Sign out
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-[3px] border-ink bg-card">
      <div className="mx-auto max-w-6xl px-4 py-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        UrbanFix · Pune Municipal Corporation · Demo data
      </div>
    </footer>
  );
}
