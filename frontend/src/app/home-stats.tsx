"use client";

import { useEffect, useState } from "react";

const API = "http://localhost:8080/api/v1";

type Stats = {
  total: string;
  pending: string;
  resolved: string;
  wards: string;
  departments: string;
};

const initialStats: Stats = {
  total: "—",
  pending: "—",
  resolved: "—",
  wards: "—",
  departments: "—",
};

async function getCount(url: string, keys: string[] = []): Promise<string> {
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data = await response.json();

  if (Array.isArray(data)) return String(data.length);

  for (const key of keys) {
    if (typeof data?.[key] === "number") return String(data[key]);
    if (Array.isArray(data?.[key])) return String(data[key].length);
  }

  for (const key of ["content", "items", "data", "wards", "departments"]) {
    if (Array.isArray(data?.[key])) return String(data[key].length);
  }

  return "—";
}

export default function HomeStats() {
  const [stats, setStats] = useState(initialStats);

  useEffect(() => {
    let active = true;

    async function load() {
      const results = await Promise.allSettled([
        fetch(`${API}/analytics/dashboard`, { cache: "no-store" }).then(
          async (response) => {
            if (!response.ok) throw new Error("Analytics unavailable");
            return response.json();
          }
        ),
        getCount(`${API}/wards`, ["wards"]),
        getCount(`${API}/departments`, ["departments"]),
      ]);

      if (!active) return;

      setStats((current) => {
        const next = { ...current };

        if (results[0].status === "fulfilled") {
          const data = results[0].value;
          next.total = String(data.totalComplaints ?? "—");
          next.pending = String(data.pendingComplaints ?? "—");
          next.resolved = String(data.resolvedComplaints ?? "—");
        }

        if (results[1].status === "fulfilled") {
          next.wards = results[1].value;
        }

        if (results[2].status === "fulfilled") {
          next.departments = results[2].value;
        }

        return next;
      });
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  const items = [
    ["Total complaints", stats.total],
    ["Pending complaints", stats.pending],
    ["Resolved complaints", stats.resolved],
    ["Wards", stats.wards],
    ["Departments", stats.departments],
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-6">
      <div className="brut bg-accent p-6">
        <div className="grid grid-cols-2 gap-6 text-center sm:grid-cols-3 lg:grid-cols-5">
          {items.map(([label, value]) => (
            <div key={label}>
              <p className="text-3xl font-black tabular-nums">{value}</p>
              <p className="text-xs font-bold uppercase tracking-widest">
                {label}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-center text-[10px] font-bold uppercase tracking-widest">
          Live figures from the UrbanFix database
        </p>
      </div>
    </section>
  );
}
