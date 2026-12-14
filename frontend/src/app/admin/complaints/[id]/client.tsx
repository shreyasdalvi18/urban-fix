
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminHeader } from "@/components/ui-brut";

const API = "http://localhost:8080/api/v1";
const ADMIN_ID = "83c33aa9-2490-4e21-b937-5f8996acb628";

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

const TRANSITIONS: Record<string, string[]> = {
  SUBMITTED: ["UNDER_REVIEW", "REJECTED"],
  UNDER_REVIEW: ["ASSIGNED", "REJECTED"],
  ASSIGNED: ["IN_PROGRESS"],
  IN_PROGRESS: ["RESOLVED"],
  RESOLVED: ["REOPENED"],
  REOPENED: ["UNDER_REVIEW", "ASSIGNED", "REJECTED"],
};

function formatDate(value: string | null | undefined) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-IN");
}

function pretty(value: string | null | undefined) {
  return (value || "Unknown").replaceAll("_", " ");
}

export default function AdminComplaintDetail({ id }: { id: string }) {
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
            : `Could not load complaint (${complaintResponse.status}).`
        );
      }

      if (!historyResponse.ok) {
        throw new Error(
          `Could not load complaint history (${historyResponse.status}).`
        );
      }

      const complaintData: Complaint = await complaintResponse.json();
      const historyData: HistoryItem[] = await historyResponse.json();

      setComplaint(complaintData);
      setHistory(historyData);
      setNextStatus(TRANSITIONS[complaintData.status]?.[0] ?? "");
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

  async function saveStatus() {
    if (!complaint || !nextStatus) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/complaints/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: nextStatus,
            changedBy: ADMIN_ID,
            note: note.trim() || null,
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Status update failed (${response.status}).`
        );
      }

      setNote("");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update status."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <AdminHeader active="dashboard" />
        <main className="mx-auto max-w-7xl px-6 py-12">
          <p className="font-bold uppercase tracking-widest">
            Loading complaint...
          </p>
        </main>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen">
        <AdminHeader active="dashboard" />
        <main className="mx-auto max-w-7xl px-6 py-12">
          <p className="font-black uppercase">Complaint unavailable</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <Link href="/admin" className="mt-5 inline-block font-bold underline">
            Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  const allowedStatuses = TRANSITIONS[complaint.status] ?? [];
  const closed = ["RESOLVED", "REJECTED"].includes(complaint.status);
  const dueDate = complaint.slaDueAt
    ? new Date(complaint.slaDueAt)
    : null;
  const now = new Date();
  const slaValid = dueDate && !Number.isNaN(dueDate.getTime());
  const overdue = !closed && slaValid && dueDate.getTime() < now.getTime();
  const daysOpen = Math.max(
    0,
    Math.floor(
      (now.getTime() - new Date(complaint.createdAt).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const mapUrl =
    complaint.latitude !== null && complaint.longitude !== null
      ? `https://www.openstreetmap.org/?mlat=${complaint.latitude}&mlon=${complaint.longitude}#map=17/${complaint.latitude}/${complaint.longitude}`
      : null;

  return (
    <div className="min-h-screen">
      <AdminHeader active="dashboard" />

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Link
          href="/admin"
          className="text-xs font-bold uppercase tracking-widest underline"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="pill-brut bg-secondary">{complaint.id}</span>
          <span className="pill-brut bg-secondary">
            {complaint.categoryName}
          </span>
          <span className="pill-brut bg-secondary">
            {pretty(complaint.severity)}
          </span>
          <span className="pill-brut bg-secondary">
            {pretty(complaint.priority)}
          </span>
          <span className="pill-brut bg-secondary">
            {pretty(complaint.status)}
          </span>
          {overdue && (
            <span className="pill-brut bg-accent">SLA overdue</span>
          )}
        </div>

        <h1 className="mt-4 break-words text-3xl font-black uppercase tracking-wide">
          {complaint.title}
        </h1>

        {error && (
          <div className="brut mt-5 border-red-600 bg-red-50 p-4 text-sm font-bold text-red-800">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Case details
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                {complaint.description}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-t-2 border-ink pt-4 text-xs font-bold uppercase tracking-widest md:grid-cols-3">
                <div>
                  <dt className="text-muted-foreground">Ward ID</dt>
                  <dd className="mt-1">{complaint.wardId ?? "Not assigned"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Filed</dt>
                  <dd className="mt-1">{formatDate(complaint.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Days open</dt>
                  <dd className="mt-1">{daysOpen}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">SLA deadline</dt>
                  <dd className="mt-1">
                    {formatDate(complaint.slaDueAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">SLA status</dt>
                  <dd className="mt-1">
                    {closed
                      ? "Closed"
                      : !slaValid
                        ? "Unavailable"
                        : overdue
                          ? "Overdue"
                          : "Within deadline"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Citizen ID</dt>
                  <dd className="mt-1 break-all">{complaint.submittedBy}</dd>
                </div>
                <div className="col-span-2 md:col-span-3">
                  <dt className="text-muted-foreground">Address</dt>
                  <dd className="mt-1 normal-case">
                    {complaint.address || "No address provided"}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Complaint location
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
                    Open location in OpenStreetMap ↗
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

          <div className="space-y-6">
            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Update status
              </h2>

              <p className="mt-2 text-xs text-muted-foreground">
                Current status: {pretty(complaint.status)}
              </p>

              {allowedStatuses.length > 0 ? (
                <>
                  <label
                    htmlFor="next-status"
                    className="mt-4 block text-xs font-bold uppercase tracking-widest"
                  >
                    Next status
                  </label>
                  <select
                    id="next-status"
                    className="input-brut mt-2"
                    value={nextStatus}
                    onChange={(event) => setNextStatus(event.target.value)}
                  >
                    {allowedStatuses.map((status) => (
                      <option key={status} value={status}>
                        {pretty(status)}
                      </option>
                    ))}
                  </select>

                  <label
                    htmlFor="status-note"
                    className="mt-4 block text-xs font-bold uppercase tracking-widest"
                  >
                    Audit note
                  </label>
                  <textarea
                    id="status-note"
                    className="input-brut mt-2"
                    rows={3}
                    maxLength={2000}
                    placeholder="Add an optional note..."
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                  />

                  <button
                    type="button"
                    onClick={saveStatus}
                    disabled={saving || !nextStatus}
                    className="btn-brut mt-3 w-full bg-accent text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save status update"}
                  </button>
                </>
              ) : (
                <p className="brut-flat mt-4 bg-secondary p-4 text-sm">
                  No further status transitions are available for this
                  complaint.
                </p>
              )}

              <p className="mt-3 text-xs text-muted-foreground">
                Audit actor: UrbanFix Local Admin (development identity).
              </p>
            </section>

            <section className="brut p-5">
              <h2 className="text-lg font-black uppercase tracking-wide">
                Real audit history
              </h2>

              {history.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  No history records are available.
                </p>
              ) : (
                <ol className="mt-4 space-y-4">
                  {history.map((item) => (
                    <li
                      key={item.id}
                      className="border-l-[3px] border-ink pl-4"
                    >
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {formatDate(item.changedAt)}
                      </p>
                      <p className="mt-1 text-sm font-black">
                        {pretty(item.oldStatus)} → {pretty(item.newStatus)}
                      </p>
                      {item.note && (
                        <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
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
                Refresh details
              </button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
