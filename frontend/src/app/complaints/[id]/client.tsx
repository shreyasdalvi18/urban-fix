
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckDoodle, PinDoodle } from "@/components/doodles";
import { SiteFooter, SiteHeader } from "@/components/ui-brut";

const API = "http://localhost:8080/api/v1";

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
  slaDueAt: string | null;
  createdAt: string;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
};

type HistoryItem = {
  id: number;
  oldStatus: string | null;
  newStatus: string;
  note: string | null;
  changedAt: string;
};

function pretty(value: string | null | undefined) {
  return (value || "Unknown").replaceAll("_", " ");
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-IN");
}

export default function CitizenComplaintDetail({ id }: { id: string }) {
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [photoBlobUrl, setPhotoBlobUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [complaintResponse, historyResponse] = await Promise.all([
        fetch(`${API}/complaints/${encodeURIComponent(id)}`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API}/complaints/${encodeURIComponent(id)}/history`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      if (!complaintResponse.ok) {
        throw new Error(
          complaintResponse.status === 404
            ? "Complaint not found."
            : `Unable to load complaint (${complaintResponse.status}).`
        );
      }

      if (!historyResponse.ok) {
        throw new Error(
          `Unable to load complaint history (${historyResponse.status}).`
        );
      }

      const complaintData: Complaint = await complaintResponse.json();
      const historyData: HistoryItem[] = await historyResponse.json();

      setComplaint(complaintData);
      setHistory(historyData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load complaint."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    async function loadPhoto() {
      if (!complaint?.photoUrl) {
        setPhotoBlobUrl(null);
        setPhotoError("");
        return;
      }

      setPhotoBlobUrl(null);
      setPhotoError("");

      try {
        const response = await fetch(
          `http://localhost:8080${complaint.photoUrl}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(`Photo could not be loaded (${response.status}).`);
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);

        if (!cancelled) {
          setPhotoBlobUrl(objectUrl);
        }
      } catch (err) {
        if (!cancelled) {
          setPhotoError(
            err instanceof Error ? err.message : "Unable to load photo."
          );
        }
      }
    }

    void loadPhoto();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [complaint?.photoUrl]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-4 py-12">
          <p className="font-bold uppercase tracking-widest">
            Loading complaint...
          </p>
        </main>
        <SiteFooter />
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen">
        <SiteHeader />
        <main className="mx-auto max-w-4xl px-4 py-12">
          <h1 className="text-2xl font-black uppercase">
            Complaint unavailable
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Link
            href="/complaints"
            className="mt-5 inline-block font-bold underline"
          >
            ← Back to my complaints
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const closed = ["RESOLVED", "REJECTED"].includes(complaint.status);
  const deadline = complaint.slaDueAt
    ? new Date(complaint.slaDueAt)
    : null;
  const validDeadline =
    deadline !== null && !Number.isNaN(deadline.getTime());
  const overdue =
    !closed && validDeadline && deadline.getTime() < Date.now();

  const mapUrl =
    complaint.latitude !== null && complaint.longitude !== null
      ? `https://www.openstreetmap.org/?mlat=${complaint.latitude}&mlon=${complaint.longitude}#map=17/${complaint.latitude}/${complaint.longitude}`
      : null;

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 py-10">
        <Link
          href="/complaints"
          className="text-xs font-bold uppercase tracking-widest underline"
        >
          ← Back to my complaints
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="pill-brut bg-secondary">{complaint.id}</span>
          <span className="pill-brut bg-secondary">
            {complaint.categoryName}
          </span>
          <span className="pill-brut bg-secondary">
            {pretty(complaint.severity)}
          </span>
          <span className="pill-brut bg-secondary">
            {pretty(complaint.status)}
          </span>
        </div>

        <h1 className="mt-4 break-words text-3xl font-black uppercase tracking-wide sm:text-4xl">
          {complaint.title}
        </h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                {complaint.description}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-t-2 border-ink pt-4 text-xs font-bold uppercase tracking-widest">
                <div>
                  <dt className="text-muted-foreground">Ward ID</dt>
                  <dd className="mt-1">
                    {complaint.wardId ?? "Not assigned"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Filed on</dt>
                  <dd className="mt-1">{formatDate(complaint.createdAt)}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    <PinDoodle className="h-5 w-5 shrink-0 text-accent" />
                    {complaint.address || "No address provided"}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted-foreground">SLA deadline</dt>
                  <dd className="mt-1">
                    {closed
                      ? "Closed"
                      : !validDeadline
                        ? "Not available"
                        : overdue
                          ? `Overdue since ${formatDate(complaint.slaDueAt)}`
                          : formatDate(complaint.slaDueAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Priority</dt>
                  <dd className="mt-1">{pretty(complaint.priority)}</dd>
                </div>
              </dl>
            </section>

            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Reported location
              </h2>

              {mapUrl ? (
                <div className="brut-flat mt-3 bg-secondary p-4">
                  <p className="text-sm font-bold">
                    Latitude: {complaint.latitude}
                  </p>
                  <p className="mt-1 text-sm font-bold">
                    Longitude: {complaint.longitude}
                  </p>
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-brut mt-4 inline-block bg-accent text-ink"
                  >
                    View on OpenStreetMap ↗
                  </a>
                </div>
              ) : (
                <p className="brut-flat mt-3 bg-secondary p-4 text-sm">
                  No map coordinates were saved for this complaint.
                </p>
              )}
            </section>

            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Photo evidence
              </h2>

              {photoBlobUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoBlobUrl}
                  alt="Complaint evidence"
                  className="brut-flat mt-3 max-h-[500px] w-full bg-secondary object-contain"
                />
              ) : complaint.photoUrl ? (
                <p className="brut-flat mt-3 bg-secondary p-4 text-sm text-muted-foreground">
                  {photoError || "Loading complaint photo..."}
                </p>
              ) : (
                <p className="brut-flat mt-3 bg-secondary p-4 text-sm text-muted-foreground">
                  No photo was attached to this complaint.
                </p>
              )}
            </section>
          </div>

          <section className="brut h-fit p-5">
            <div className="flex items-start justify-between">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Progress history
              </h2>
              <CheckDoodle className="h-9 w-9 text-accent" />
            </div>

            {history.length === 0 ? (
              <p className="mt-5 text-sm text-muted-foreground">
                No status history is available yet.
              </p>
            ) : (
              <ol className="mt-5 space-y-4">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="border-l-[3px] border-ink pl-4"
                  >
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                      {formatDate(item.changedAt)}
                    </p>
                    <p className="mt-1 text-sm font-black uppercase">
                      {item.oldStatus
                        ? `${pretty(item.oldStatus)} → ${pretty(item.newStatus)}`
                        : pretty(item.newStatus)}
                    </p>
                    {item.note && (
                      <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">
                        {item.note}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}

            <button
              type="button"
              onClick={() => void loadData()}
              className="btn-brut mt-5 w-full bg-secondary text-ink"
            >
              Refresh progress
            </button>

            <div className="mt-5 border-t-2 border-ink pt-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Submitted by
              </p>
              <p className="mt-1 break-all text-xs font-bold">
                {complaint.submittedBy}
              </p>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
