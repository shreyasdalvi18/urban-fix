import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CameraDoodle, CheckDoodle, PinDoodle } from "@/components/doodles";
import { SeverityBadge, SiteFooter, SiteHeader, StatusBadge } from "@/components/ui-brut";
import { STATUSES, getComplaint, isBreached, slaRemaining } from "@/lib/mock-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const complaint = getComplaint(id);
  if (!complaint) {
    return { title: "Complaint unavailable — UrbanFix", robots: { index: false } };
  }
  return {
    title: `${complaint.id} · ${complaint.title} — UrbanFix`,
    description: complaint.description.slice(0, 150),
  };
}

export default async function ComplaintDetail({ params }: Props) {
  const { id } = await params;
  // TODO (Phase 5): replace with GET /api/v1/complaints/{id}
  const complaint = getComplaint(id);
  if (!complaint) notFound();

  const currentIndex = STATUSES.indexOf(complaint.status);
  const left = slaRemaining(complaint);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-10">
        <Link href="/complaints" className="text-xs font-bold uppercase tracking-widest underline">
          ← Back to my complaints
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="pill-brut bg-secondary">{complaint.id}</span>
          <span className="pill-brut bg-secondary">{complaint.category}</span>
          <SeverityBadge severity={complaint.severity} />
          <StatusBadge status={complaint.status} />
        </div>

        <h1 className="mt-4 text-3xl font-black uppercase tracking-wide sm:text-4xl">{complaint.title}</h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">Description</h2>
              <p className="mt-2 text-sm text-muted-foreground">{complaint.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 border-t-2 border-ink pt-4 text-xs font-bold uppercase tracking-widest">
                <div>
                  <dt className="text-muted-foreground">Ward</dt>
                  <dd className="mt-1">{complaint.ward}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Filed on</dt>
                  <dd className="mt-1">{complaint.createdAt}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    <PinDoodle className="h-5 w-5 text-accent" />
                    {complaint.location}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Deadline</dt>
                  <dd className="mt-1">
                    {complaint.status === "Resolved"
                      ? "Closed"
                      : isBreached(complaint)
                        ? `Overdue by ${Math.abs(left)} days`
                        : `${left} days remaining`}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">Photo submitted</h2>
              <div className="brut-flat mt-3 flex flex-col items-center gap-2 bg-secondary px-4 py-12">
                <CameraDoodle className="h-16 w-16 text-ink" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  {complaint.id}-photo-01.jpg
                </span>
              </div>
            </div>
          </div>

          <div className="brut h-fit p-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-black uppercase tracking-wide">Progress</h2>
              <CheckDoodle className="h-9 w-9 text-accent" />
            </div>

            <ol className="mt-5 space-y-1">
              {STATUSES.map((s, i) => {
                const done = i <= currentIndex;
                const entry = complaint.audit.find((a) => a.action.includes(s)) ?? complaint.audit[0];
                return (
                  <li key={s} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-ink text-xs font-black ${
                          done ? "bg-accent" : "bg-card"
                        }`}
                      >
                        {i + 1}
                      </span>
                      {i < STATUSES.length - 1 && (
                        <span
                          className={`my-1 w-[3px] flex-1 ${done && i < currentIndex ? "bg-ink" : "bg-border/30"}`}
                          style={{ minHeight: 40 }}
                        />
                      )}
                    </div>
                    <div className="pb-4">
                      <p className={`text-sm font-black uppercase tracking-wide ${done ? "" : "text-muted-foreground"}`}>
                        {s}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{done ? entry?.at : "Pending"}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-2 border-t-2 border-ink pt-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Filed by</p>
              <p className="mt-1 text-sm font-bold">{complaint.citizen}</p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
