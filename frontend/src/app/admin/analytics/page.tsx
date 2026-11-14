import type { Metadata } from "next";
import { AdminHeader } from "@/components/ui-brut";
import { CheckDoodle, WrenchDoodle } from "@/components/doodles";
import { CATEGORIES, COMPLAINTS, SEVERITIES, WARDS, isBreached } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Analytics — UrbanFix Admin",
  description:
    "Category volumes, ward hotspots and SLA compliance for Pune Municipal Corporation complaints.",
};

const severityBg = {
  Critical: "bg-critical",
  High: "bg-high",
  Medium: "bg-medium",
  Low: "bg-low",
} as const;

export default function Analytics() {
  // TODO (Phase 5): replace with GET /api/v1/complaints/analytics
  const byCategory = CATEGORIES.map((c) => ({
    label: c,
    value: COMPLAINTS.filter((x) => x.category === c).length,
  })).sort((a, b) => b.value - a.value);

  const byWard = WARDS.map((w) => ({
    label: w,
    value: COMPLAINTS.filter((x) => x.ward === w).length,
  })).sort((a, b) => b.value - a.value);

  const open = COMPLAINTS.filter((c) => c.status !== "Resolved");
  const breached = COMPLAINTS.filter(isBreached).length;
  const compliance = Math.round(((COMPLAINTS.length - breached) / COMPLAINTS.length) * 100);

  const maxCat = Math.max(...byCategory.map((d) => d.value));
  const maxWard = Math.max(...byWard.map((d) => d.value));

  return (
    <div className="min-h-screen">
      <AdminHeader active="analytics" />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <span className="pill-brut bg-accent">Last 30 days</span>
        <h1 className="mt-3 text-3xl font-black uppercase tracking-wide">Analytics</h1>

        <div className="mt-6 grid gap-6 md:grid-cols-4">
          <Stat label="Total complaints" value={String(COMPLAINTS.length)} />
          <Stat label="Currently open" value={String(open.length)} />
          <Stat label="SLA breaches" value={String(breached)} accent />
          <Stat label="SLA compliance" value={`${compliance}%`} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="brut p-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-black uppercase tracking-wide">Complaints by category</h2>
              <WrenchDoodle className="h-9 w-9 text-accent" />
            </div>
            {/* Horizontal bars: straight, readable labels (the old rotated labels overlapped) */}
            <div className="mt-6 space-y-3">
              {byCategory.map((d) => (
                <div key={d.label} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-xs font-bold uppercase tracking-widest">{d.label}</span>
                  <div className="h-6 flex-1 border-2 border-ink bg-secondary">
                    <div
                      className="h-full border-r-2 border-ink bg-accent"
                      style={{ width: `${(d.value / maxCat) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-xs font-black">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="brut p-5">
            <h2 className="text-lg font-black uppercase tracking-wide">Ward hotspots</h2>
            <div className="mt-6 space-y-3">
              {byWard.map((d) => (
                <div key={d.label} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 text-xs font-bold uppercase tracking-widest">{d.label}</span>
                  <div className="h-6 flex-1 border-2 border-ink bg-secondary">
                    <div
                      className="h-full border-r-2 border-ink bg-ink"
                      style={{ width: `${(d.value / maxWard) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-xs font-black">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="brut p-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-black uppercase tracking-wide">SLA compliance</h2>
              <CheckDoodle className="h-9 w-9 text-accent" />
            </div>
            <p className="mt-4 text-6xl font-black">{compliance}%</p>
            <div className="mt-4 h-8 border-[3px] border-ink bg-secondary">
              <div className="h-full border-r-[3px] border-ink bg-low" style={{ width: `${compliance}%` }} />
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {breached} of {COMPLAINTS.length} complaints crossed their deadline
            </p>
          </div>

          <div className="brut p-5">
            <h2 className="text-lg font-black uppercase tracking-wide">Severity mix</h2>
            <div className="mt-6 space-y-3">
              {SEVERITIES.map((s) => {
                const n = COMPLAINTS.filter((c) => c.severity === s).length;
                return (
                  <div key={s} className="flex items-center gap-3">
                    <span className="w-20 shrink-0 text-xs font-bold uppercase tracking-widest">{s}</span>
                    <div className="h-6 flex-1 border-2 border-ink bg-secondary">
                      <div
                        className={`h-full border-r-2 border-ink ${severityBg[s]}`}
                        style={{ width: `${(n / COMPLAINTS.length) * 100}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-xs font-black">{n}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`brut p-5 ${accent ? "bg-accent" : ""}`}>
      <p className="text-3xl font-black">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-widest">{label}</p>
    </div>
  );
}
