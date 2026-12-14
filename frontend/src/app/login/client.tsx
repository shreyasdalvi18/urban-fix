"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BubbleDoodle, PinDoodle } from "@/components/doodles";

const API = "http://localhost:8080/api/v1";

export default function LoginClient() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/auth/${mode === "signup" ? "signup" : "login"}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "signup"
            ? { fullName: fullName.trim(), email: email.trim(), password }
            : { identifier: email.trim(), password }
        ),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Authentication failed (${response.status})`);
      }

      router.push("/complaints");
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
        Urban<span className="text-accent">Fix</span>
      </Link>

      <div className="brut w-full max-w-md p-6">
        <div className="mb-6 grid grid-cols-2 gap-2">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(""); }}
              className={`brut-flat px-3 py-2 text-xs font-bold uppercase tracking-widest ${
                mode === m ? "bg-ink text-background" : "bg-card"
              }`}
            >
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        <div className="flex items-start justify-between">
          <h1 className="text-2xl font-black uppercase tracking-wide">
            {mode === "login" ? "Citizen login" : "Create account"}
          </h1>
          <BubbleDoodle className="h-9 w-9 text-accent" />
        </div>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === "signup" && (
            <div>
              <label className="text-xs font-bold uppercase tracking-widest">Full name</label>
              <input
                className="input-brut mt-1"
                placeholder="Your full name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={150}
                required
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Email address</label>
            <input
              type="email"
              className="input-brut mt-1"
              placeholder="you@mail.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Password</label>
            <input
              type="password"
              className="input-brut mt-1"
              placeholder="At least 8 characters"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={8}
              maxLength={72}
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
            className="btn-brut w-full bg-accent text-ink disabled:opacity-50"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-2 border-t-2 border-ink pt-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <PinDoodle className="h-5 w-5 text-accent" />
          For Pune residents only
        </div>
      </div>

      <Link href="/admin/login" className="mt-6 text-xs font-bold uppercase tracking-widest underline">
        Municipal staff? Admin login
      </Link>
    </div>
  );
}
