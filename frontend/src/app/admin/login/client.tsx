"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WrenchDoodle } from "@/components/doodles";

const API = "http://localhost:8080/api/v1";

export default function AdminLoginClient() {
  const router = useRouter();
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/auth/admin/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: employeeId.trim(), password }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Login failed (${response.status})`);
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 text-2xl font-black uppercase tracking-[0.15em]">
        Urban<span className="text-accent">Fix</span> Admin
      </Link>

      <div className="brut w-full max-w-md bg-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="pill-brut bg-ink text-background">Staff only</span>
            <h1 className="mt-3 text-2xl font-black uppercase tracking-wide">Municipal console</h1>
          </div>
          <WrenchDoodle className="h-10 w-10 text-accent" />
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Employee ID</label>
            <input
              className="input-brut mt-1"
              placeholder="UF-LOCAL-ADMIN"
              autoComplete="username"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Password</label>
            <input
              type="password"
              className="input-brut mt-1"
              placeholder="Your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p role="alert" className="brut-flat border-red-600 bg-red-50 p-3 text-sm font-bold text-red-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-brut w-full bg-ink text-background disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Enter console"}
          </button>
        </form>
      </div>

      <Link href="/login" className="mt-6 text-xs font-bold uppercase tracking-widest underline">
        Not staff? Citizen login
      </Link>
    </div>
  );
}
