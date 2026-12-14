
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BubbleDoodle, PinDoodle } from "@/components/doodles";
import { SiteFooter, SiteHeader } from "@/components/ui-brut";

const API = "http://localhost:8080/api/v1";

type Complaint = {
  id: string;
  title: string;
  description: string;
  categoryName: string;
  wardId: number | null;
  address: string;
  status: string;
  severity: string;
  priority: string;
  createdAt: string;
  slaDueAt: string | null;
};

export default function MyComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadComplaints() {
      try {
        const response = await fetch(`${API}/complaints`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          const responseText = await response.text();

          throw new Error(
            responseText || `Unable to load complaints (${response.status}).`
          );
        }

        const data = await response.json();

        const records = Array.isArray(data)
          ? data
          : data.content ?? [];

        setComplaints(records);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the backend."
        );
      } finally {
        setLoading(false);
      }
    }

    loadComplaints();
  }, []);

  function formatDate(value: string) {
    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function readable(value: string) {
    return value?.replaceAll("_", " ") ?? "Unknown";
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">
              {complaints.length} complaints
            </span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide sm:text-4xl">
              My complaints
            </h1>
          </div>

          <BubbleDoodle className="hidden h-14 w-14 shrink-0 text-ink sm:block" />
        </div>

        <div className="mt-8 space-y-5">
          {loading && (
            <div className="brut p-8 text-center text-sm font-bold uppercase">
              Loading your complaints...
            </div>
          )}

          {!loading && error && (
            <div className="brut border-red-600 p-6 text-sm font-bold text-red-600">
              {error}
            </div>
          )}

          {!loading && !error && complaints.length === 0 && (
            <div className="brut p-8 text-center">
              <PinDoodle className="mx-auto h-12 w-12 text-accent" />
              <h2 className="mt-4 text-xl font-black uppercase">
                No complaints yet
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your submitted complaints will appear here.
              </p>
            </div>
          )}

          {!loading &&
            !error &&
            complaints.map((c) => (
              <Link
                key={c.id}
                href={`/complaints/${c.id}`}
                className="brut block p-5 transition-transform hover:-translate-x-[2px] hover:-translate-y-[2px]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="pill-brut bg-secondary">
                    {c.categoryName || "Uncategorized"}
                  </span>

                  <span className="pill-brut bg-secondary">
                    {readable(c.severity)}
                  </span>

                  <span className="pill-brut bg-accent">
                    {readable(c.status)}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-black uppercase tracking-wide">
                  {c.title}
                </h2>

                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {c.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t-2 border-ink pt-3 text-xs font-bold uppercase tracking-widest">
                  <span className="flex items-center gap-1">
                    <PinDoodle className="h-4 w-4 text-accent" />
                    {c.address || `Ward ${c.wardId ?? "Unknown"}`}
                  </span>

                  <span>Ward ID: {c.wardId ?? "Unknown"}</span>
                  <span>Filed {formatDate(c.createdAt)}</span>
                  <span>Priority: {c.priority}</span>
                </div>
              </Link>
            ))}
        </div>

        <Link href="/report" className="btn-brut mt-8 bg-accent text-ink">
          Report another issue
        </Link>
      </main>

      <SiteFooter />
    </div>
  );
}
