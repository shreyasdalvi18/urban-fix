"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminHeader } from "@/components/ui-brut";

const API = "http://localhost:8080/api/v1";

const STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "REOPENED",
];

const PRIORITY_ORDER: Record<string, number> = {
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
};

const ALL = "ALL";

type Complaint = {
  id: string;
  title: string;
  description: string;
  categoryId: number;
  categoryName: string;
  submittedBy: string;
  wardId: number | null;
  address: string;
  status: string;
  severity: string;
  priority: string;
  slaDueAt: string;
  createdAt: string;
  latitude: number | null;
  longitude: number | null;
};

type Ward = {
  id: number;
  name: string;
};

type Category = {
  id: number;
  name: string;
};

type PageResponse = {
  content: Complaint[];
  totalPages: number;
};

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: "include", cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}): ${url}`);
  }

  return response.json();
}

async function getAllComplaints(): Promise<Complaint[]> {
  const results = await Promise.all(
    STATUSES.map(async (status) => {
      const complaints: Complaint[] = [];
      let page = 0;
      let totalPages = 1;

      while (page < totalPages) {
        const data = await getJson<PageResponse>(
          `${API}/complaints/queue?status=${status}&page=${page}&size=100`
        );

        complaints.push(...(data.content ?? []));
        totalPages = data.totalPages ?? 1;
        page++;
      }

      return complaints;
    })
  );

  const unique = new Map<string, Complaint>();

  results.flat().forEach((complaint) => {
    unique.set(complaint.id, complaint);
  });

  return Array.from(unique.values()).sort((a, b) => {
    const priorityDifference =
      (PRIORITY_ORDER[a.priority] ?? 99) -
      (PRIORITY_ORDER[b.priority] ?? 99);

    if (priorityDifference !== 0) return priorityDifference;

    return (
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
    );
  });
}

function readable(value: string) {
  return value?.replaceAll("_", " ") ?? "UNKNOWN";
}

function daysOpen(createdAt: string) {
  return Math.max(
    0,
    Math.floor(
      (Date.now() - new Date(createdAt).getTime()) / 86400000
    )
  );
}

function getSlaLabel(complaint: Complaint) {
  if (["RESOLVED", "REJECTED"].includes(complaint.status)) {
    return "Closed";
  }

  const remaining =
    new Date(complaint.slaDueAt).getTime() - Date.now();

  if (remaining < 0) {
    return `Overdue ${Math.ceil(Math.abs(remaining) / 86400000)}d`;
  }

  return `${Math.ceil(remaining / 86400000)}d left`;
}

function isBreached(complaint: Complaint) {
  if (["RESOLVED", "REJECTED"].includes(complaint.status)) {
    return false;
  }

  return new Date(complaint.slaDueAt).getTime() < Date.now();
}

export default function DashboardClient() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [ward, setWard] = useState(ALL);
  const [category, setCategory] = useState(ALL);
  const [severity, setSeverity] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [complaintData, wardData, categoryData] =
        await Promise.all([
          getAllComplaints(),
          getJson<Ward[]>(`${API}/wards`),
          getJson<Category[]>(`${API}/categories`),
        ]);

      setComplaints(complaintData);
      setWards(wardData);
      setCategories(categoryData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const rows = complaints.filter(
    (c) =>
      (ward === ALL || String(c.wardId) === ward) &&
      (category === ALL || c.categoryName === category) &&
      (severity === ALL || c.severity === severity) &&
      (status === ALL || c.status === status)
  );

  const breaches = rows.filter(isBreached).length;

  const wardName = (wardId: number | null) => {
    if (wardId === null) return "Unassigned";
    return wards.find((w) => w.id === wardId)?.name ?? `Ward ${wardId}`;
  };

  return (
    <div className="min-h-screen">
      <AdminHeader active="dashboard" />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">Live database queue</span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide">
              Complaint dashboard
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="brut-sm bg-card px-4 py-3">
              <p className="text-2xl font-black">{rows.length}</p>
              <p className="text-xs font-bold uppercase tracking-widest">
                Shown
              </p>
            </div>

            <div className="brut-sm bg-accent px-4 py-3">
              <p className="text-2xl font-black">{breaches}</p>
              <p className="text-xs font-bold uppercase tracking-widest">
                SLA breached
              </p>
            </div>

            <button
              onClick={loadDashboard}
              disabled={loading}
              className="brut-flat bg-card px-4 py-3 text-xs font-black uppercase tracking-widest"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="brut mt-6 grid gap-4 p-4 md:grid-cols-4">
          <Filter
            label="Ward"
            value={ward}
            onChange={setWard}
            options={wards.map((w) => ({
              value: String(w.id),
              label: w.name,
            }))}
          />

          <Filter
            label="Category"
            value={category}
            onChange={setCategory}
            options={categories.map((c) => ({
              value: c.name,
              label: c.name,
            }))}
          />

          <Filter
            label="Severity"
            value={severity}
            onChange={setSeverity}
            options={["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((v) => ({
              value: v,
              label: v,
            }))}
          />

          <Filter
            label="Status"
            value={status}
            onChange={setStatus}
            options={STATUSES.map((v) => ({
              value: v,
              label: readable(v),
            }))}
          />
        </div>

        {error && (
          <div className="brut mt-6 border-red-600 p-5 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        <div className="brut mt-6 overflow-x-auto p-0">
          <table className="w-full min-w-[1050px] border-collapse text-sm">
            <thead>
              <tr className="bg-ink text-background">
                {[
                  "Complaint",
                  "Category",
                  "Severity",
                  "Ward",
                  "Location",
                  "Priority",
                  "Days open",
                  "Status",
                  "SLA",
                  "",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="border-b-[3px] border-ink px-4 py-3 text-left text-xs font-bold uppercase tracking-widest"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((c) => {
                const breached = isBreached(c);

                return (
                  <tr
                    key={c.id}
                    className={`border-b-2 border-ink ${
                      breached ? "bg-accent" : "bg-card"
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-black">{c.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {c.id.slice(0, 8)}
                      </p>
                    </td>

                    <td className="px-4 py-3">{c.categoryName}</td>

                    <td className="px-4 py-3 font-bold">
                      {readable(c.severity)}
                    </td>

                    <td className="px-4 py-3">
                      {wardName(c.wardId)}
                    </td>

                    <td className="px-4 py-3">
                      {c.latitude !== null &&
                      c.longitude !== null &&
                      Number.isFinite(c.latitude) &&
                      Number.isFinite(c.longitude) ? (
                        <div className="min-w-40">
                          <p className="max-w-48 truncate text-xs font-bold">
                            {c.address?.trim() || "Pinned location"}
                          </p>
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${c.latitude}&mlon=${c.longitude}#map=17/${c.latitude}/${c.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block text-xs font-black uppercase underline"
                          >
                            View map ↗
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {c.address?.trim() || "No location saved"}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 font-black">
                      {c.priority}
                    </td>

                    <td className="px-4 py-3 font-bold">
                      {daysOpen(c.createdAt)}d
                    </td>

                    <td className="px-4 py-3">
                      <span className="pill-brut bg-secondary text-ink">
                        {readable(c.status)}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-xs font-bold uppercase tracking-widest">
                      {getSlaLabel(c)}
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

              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-10 text-center text-xs font-bold uppercase tracking-widest"
                  >
                    No complaints match these filters
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-10 text-center text-xs font-bold uppercase tracking-widest"
                  >
                    Loading real complaints...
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
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-widest">
        {label}
      </label>

      <select
        className="input-brut mt-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value={ALL}>All {label}s</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
