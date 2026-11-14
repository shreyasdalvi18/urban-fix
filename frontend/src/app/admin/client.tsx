"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminHeader, SeverityBadge, StatusBadge } from "@/components/ui-brut";
import {
  CATEGORIES,
  COMPLAINTS,
  SEVERITIES,
  STATUSES,
  WARDS,
  isBreached,
  slaRemaining,
} from "@/lib/mock-data";

const ALL = "All";

export default function DashboardClient() {
  const [ward, setWard] = useState(ALL);
  const [category, setCategory] = useState(ALL);
  const [severity, setSeverity] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  // TODO (Phase 5): replace COMPLAINTS with GET /api/v1/complaints?sort=priority
  const rows = useMemo(
    () =>
      COMPLAINTS.filter(
        (c) =>
          (ward === ALL || c.ward === ward) &&
          (category === ALL || c.category === category) &&
          (severity === ALL || c.severity === severity) &&
          (status === ALL || c.status === status),
      ),
    [ward, category, severity, status],
  );

  const breaches = rows.filter(isBreached).length;

  return (
    <div className="min-h-screen">
      <AdminHeader active="dashboard" />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">Live queue</span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide">Complaint dashboard</h1>
          </div>
          <div className="flex gap-4">
            <div className="brut-sm bg-card px-4 py-3">
              <p className="text-2xl font-black">{rows.length}</p>
              <p className="text-xs font-bold uppercase tracking-widest">Shown</p>
            </div>
            <div className="brut-sm bg-accent px-4 py-3">
              <p className="text-2xl font-black">{breaches}</p>
              <p className="text-xs font-bold uppercase tracking-widest">SLA breached</p>
            </div>
          </div>
        </div>

        <div className="brut mt-6 grid gap-4 p-4 md:grid-cols-4">
          <Filter label="Ward" allLabel="All Wards" value={ward} onChange={setWard} options={WARDS} />
          <Filter label="Category" allLabel="All Categories" value={category} onChange={setCategory} options={CATEGORIES} />
          <Filter label="Severity" allLabel="All Severities" value={severity} onChange={setSeverity} options={SEVERITIES} />
          <Filter label="Status" allLabel="All Statuses" value={status} onChange={setStatus} options={STATUSES} />
        </div>

        <div className="brut mt-6 overflow-x-auto p-0">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead>
              <tr className="bg-ink text-background">
                {["ID", "Category", "Severity", "Ward", "Days open", "Status", "SLA", ""].map((h, i) => (
                  <th
                    key={i}
                    className="border-b-[3px] border-ink px-4 py-3 text-left text-xs font-bold uppercase tracking-widest"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const left = slaRemaining(c);
                const breached = isBreached(c);
                return (
                  <tr key={c.id} className={`border-b-2 border-ink ${breached ? "bg-accent" : "bg-card"}`}>
                    <td className="px-4 py-3 font-black">{c.id}</td>
                    <td className="px-4 py-3">{c.category}</td>
                    <td className="px-4 py-3">
                      <SeverityBadge severity={c.severity} />
                    </td>
                    <td className="px-4 py-3">{c.ward}</td>
                    <td className="px-4 py-3 font-bold">{c.daysOpen}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-xs font-bold uppercase tracking-widest">
                      {c.status === "Resolved"
                        ? "Closed"
                        : breached
                          ? `Overdue ${Math.abs(left)}d`
                          : `${left}d left`}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/complaints/${c.id}`}
                        className="brut-flat bg-card px-3 py-1 text-xs font-bold uppercase tracking-widest"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-xs font-bold uppercase tracking-widest">
                    No complaints match these filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function Filter({
  label,
  allLabel,
  value,
  onChange,
  options,
}: {
  label: string;
  allLabel: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-widest">{label}</label>
      <select className="input-brut mt-1" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value={ALL}>{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
