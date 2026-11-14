"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminHeader, SeverityBadge, StatusBadge } from "@/components/ui-brut";
import { CameraDoodle, MapDoodle, PinDoodle } from "@/components/doodles";
import { STATUSES, isBreached, slaRemaining, type Complaint, type Status } from "@/lib/mock-data";

export default function AdminComplaintDetail({ complaint }: { complaint: Complaint }) {
  const [status, setStatus] = useState<Status>(complaint.status);
  const [audit, setAudit] = useState(complaint.audit);
  const left = slaRemaining(complaint);

  return (
    <div className="min-h-screen">
      <AdminHeader active="dashboard" />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Link href="/admin" className="text-xs font-bold uppercase tracking-widest underline">
          ← Back to dashboard
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="pill-brut bg-secondary">{complaint.id}</span>
          <span className="pill-brut bg-secondary">{complaint.category}</span>
          <SeverityBadge severity={complaint.severity} />
          <StatusBadge status={status} />
          {isBreached(complaint) && <span className="pill-brut bg-accent">SLA breached</span>}
        </div>

        <h1 className="mt-4 text-3xl font-black uppercase tracking-wide">{complaint.title}</h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <div className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">Case details</h2>
              <p className="mt-2 text-sm text-muted-foreground">{complaint.description}</p>
              <dl className="mt-5 grid grid-cols-2 gap-4 border-t-2 border-ink pt-4 text-xs font-bold uppercase tracking-widest md:grid-cols-4">
                <div>
                  <dt className="text-muted-foreground">Ward</dt>
                  <dd className="mt-1">{complaint.ward}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Filed</dt>
                  <dd className="mt-1">{complaint.createdAt}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Days open</dt>
                  <dd className="mt-1">{complaint.daysOpen}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">SLA</dt>
                  <dd className="mt-1">
                    {status === "Resolved" ? "Closed" : left < 0 ? `Overdue ${Math.abs(left)}d` : `${left}d left`}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Citizen</dt>
                  <dd className="mt-1">{complaint.citizen}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    <PinDoodle className="h-5 w-5 text-accent" />
                    {complaint.location}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="brut p-5">
                <h2 className="text-lg font-black uppercase tracking-wide">Location map</h2>
                <div className="brut-flat mt-3 bg-secondary p-3">
                  <MapDoodle className="w-full text-ink" />
                </div>
                <p className="mt-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  {complaint.location}
                </p>
              </div>
              <div className="brut p-5">
                <h2 className="text-lg font-black uppercase tracking-wide">Photo evidence</h2>
                <div className="brut-flat mt-3 flex flex-col items-center gap-2 bg-secondary px-4 py-12">
                  <CameraDoodle className="h-14 w-14 text-ink" />
                  <span className="text-xs font-bold uppercase tracking-widest">
                    {complaint.id}-photo-01.jpg
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">Update status</h2>
              <select
                className="input-brut mt-3"
                value={status}
                onChange={(e) => {
                  const next = e.target.value as Status;
                  setStatus(next);
                  // TODO (Phase 5): call PUT /api/v1/complaints/{id}/status
                  setAudit((a) => [
                    ...a,
                    { at: "Just now", by: "Ward Officer (you)", action: `Status changed to ${next}` },
                  ]);
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <textarea className="input-brut mt-3" rows={3} placeholder="Internal note for the audit trail…" />
              <button className="btn-brut mt-3 w-full bg-accent text-ink">Save update</button>
            </div>

            <div className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">Audit trail</h2>
              <ol className="mt-4 space-y-4">
                {audit.map((a, i) => (
                  <li key={i} className="border-l-[3px] border-ink pl-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{a.at}</p>
                    <p className="mt-1 text-sm font-bold">{a.by}</p>
                    <p className="text-sm text-muted-foreground">{a.action}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
