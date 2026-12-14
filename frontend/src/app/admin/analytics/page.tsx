"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminHeader } from "@/components/ui-brut";
import { CheckDoodle, WrenchDoodle } from "@/components/doodles";

const API = "http://localhost:8080/api/v1";

type AnalyticsData = {
  totalComplaints: number;
  pendingComplaints: number;
  resolvedComplaints: number;
  complaintsByStatus: Record<string, number>;
  complaintsByCategory: Record<string, number>;
  complaintsByWard: Record<string, number>;
};

async function fetchAnalytics(): Promise<AnalyticsData> {
  const response = await fetch(`${API}/analytics/dashboard`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Analytics API failed: ${response.status}`);
  }

  return response.json();
}

function BarList({
  data,
  color = "bg-accent",
}: {
  data: Record<string, number>;
  color?: string;
}) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const maximum = Math.max(1, ...entries.map((entry) => entry[1]));

  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
        No complaint data available
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      {entries.map(([label, value]) => (
        <div key={label} className="flex items-center gap-3">
          <span className="w-28 shrink-0 text-xs font-bold uppercase tracking-widest">
            {label.replaceAll("_", " ")}
          </span>
          <div className="h-6 flex-1 border-2 border-ink bg-secondary">
            <div
              className={`h-full border-r-2 border-ink ${color}`}
              style={{ width: `${(value / maximum) * 100}%` }}
            />
          </div>
          <span className="w-8 text-right text-xs font-black">{value}</span>
        </div>
      ))}
    </div>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className={`brut p-5 ${accent ? "bg-accent" : ""}`}>
      <p className="text-3xl font-black">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase tracking-widest">
        {label}
      </p>
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await fetchAnalytics();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const statusData = data?.complaintsByStatus ?? {};
  const categoryData = data?.complaintsByCategory ?? {};
  const wardData = data?.complaintsByWard ?? {};

  return (
    <div className="min-h-screen">
      <AdminHeader active="analytics" />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">Live database data</span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide">
              Analytics
            </h1>
          </div>

          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="brut-flat bg-card px-4 py-3 text-xs font-black uppercase tracking-widest"
          >
            {loading ? "Loading..." : "Refresh data"}
          </button>
        </div>

        {error && (
          <div className="brut mt-6 border-red-600 p-5 text-sm font-bold text-red-600">
            {error}
          </div>
        )}

        {loading && !data ? (
          <div className="brut mt-6 p-10 text-center text-sm font-bold uppercase tracking-widest">
            Loading live analytics...
          </div>
        ) : data ? (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              <Stat
                label="Total complaints"
                value={String(data.totalComplaints)}
              />
              <Stat
                label="Pending complaints"
                value={String(data.pendingComplaints)}
              />
              <Stat
                label="Resolved complaints"
                value={String(data.resolvedComplaints)}
                accent
              />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="brut p-5">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-black uppercase tracking-wide">
                    Complaints by category
                  </h2>
                  <WrenchDoodle className="h-9 w-9 text-accent" />
                </div>
                <BarList data={categoryData} />
              </div>

              <div className="brut p-5">
                <h2 className="text-lg font-black uppercase tracking-wide">
                  Ward hotspots
                </h2>
                <BarList data={wardData} color="bg-ink" />
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="brut p-5">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-black uppercase tracking-wide">
                    Complaint status breakdown
                  </h2>
                  <CheckDoodle className="h-9 w-9 text-accent" />
                </div>
                <BarList data={statusData} color="bg-low" />
              </div>

              <div className="brut flex flex-col justify-center p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Database summary
                </p>
                <p className="mt-3 text-5xl font-black">
                  {data.totalComplaints === 0
                    ? "0"
                    : `${Math.round(
                        (data.resolvedComplaints / data.totalComplaints) * 100
                      )}%`}
                </p>
                <p className="mt-2 text-sm font-bold uppercase tracking-wide">
                  Complaints resolved
                </p>
                <p className="mt-4 text-xs text-muted-foreground">
                  Calculated from the actual resolved and total complaint
                  counts returned by the backend.
                </p>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
