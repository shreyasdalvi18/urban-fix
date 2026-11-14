import type { Metadata } from "next";
import Link from "next/link";
import { BubbleDoodle, PinDoodle } from "@/components/doodles";
import { SeverityBadge, SiteFooter, SiteHeader, StatusBadge } from "@/components/ui-brut";
import { COMPLAINTS, MY_COMPLAINT_IDS, isBreached, slaRemaining } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "My Complaints — UrbanFix Pune",
  description: "Track the status, severity and deadline of every civic complaint you filed.",
};

export default function MyComplaints() {
  // TODO (Phase 5): replace with GET /api/v1/complaints/mine
  const mine = COMPLAINTS.filter((c) => MY_COMPLAINT_IDS.includes(c.id));

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">{mine.length} complaints</span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide sm:text-4xl">My complaints</h1>
          </div>
          <BubbleDoodle className="hidden h-14 w-14 shrink-0 text-ink sm:block" />
        </div>

        <div className="mt-8 space-y-5">
          {mine.map((c) => {
            const left = slaRemaining(c);
            return (
              <Link
                key={c.id}
                href={`/complaints/${c.id}`}
                className="brut block p-5 transition-transform hover:-translate-x-[2px] hover:-translate-y-[2px]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="pill-brut bg-secondary">{c.category}</span>
                  <SeverityBadge severity={c.severity} />
                  <StatusBadge status={c.status} />
                </div>
                <h2 className="mt-3 text-lg font-black uppercase tracking-wide">{c.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t-2 border-ink pt-3 text-xs font-bold uppercase tracking-widest">
                  <span className="flex items-center gap-1">
                    <PinDoodle className="h-4 w-4 text-accent" />
                    {c.ward}
                  </span>
                  <span>{c.id}</span>
                  <span>Filed {c.createdAt}</span>
                  {c.status === "Resolved" ? (
                    <span className="pill-brut bg-low">Closed</span>
                  ) : isBreached(c) ? (
                    <span className="pill-brut bg-critical">SLA breached</span>
                  ) : (
                    <span>{left} days left</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        <Link href="/report" className="btn-brut mt-8 bg-accent text-ink">
          Report another issue
        </Link>
      </main>

      <SiteFooter />
    </div>
  );
}
