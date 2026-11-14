"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BubbleDoodle, PinDoodle } from "@/components/doodles";

export default function LoginClient() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [method, setMethod] = useState<"otp" | "password">("otp");
  const [otpSent, setOtpSent] = useState(false);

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
              onClick={() => setMode(m)}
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

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (method === "otp" && !otpSent) {
              setOtpSent(true);
              return;
            }
            // TODO (Phase 2): call POST /api/v1/auth/login or /signup, then redirect
            router.push("/complaints");
          }}
        >
          {mode === "signup" && (
            <div>
              <label className="text-xs font-bold uppercase tracking-widest">Full name</label>
              <input className="input-brut mt-1" placeholder="Ananya Deshpande" required />
            </div>
          )}

          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Phone or email</label>
            <input className="input-brut mt-1" placeholder="98XXXXXX21 or you@mail.com" required />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(["otp", "password"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMethod(m);
                  setOtpSent(false);
                }}
                className={`brut-flat px-3 py-2 text-xs font-bold uppercase tracking-widest ${
                  method === m ? "bg-accent" : "bg-card"
                }`}
              >
                {m === "otp" ? "Use OTP" : "Use password"}
              </button>
            ))}
          </div>

          {method === "password" ? (
            <div>
              <label className="text-xs font-bold uppercase tracking-widest">Password</label>
              <input type="password" className="input-brut mt-1" placeholder="••••••••" required />
            </div>
          ) : (
            otpSent && (
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">6-digit OTP</label>
                <input
                  className="input-brut mt-1 tracking-[0.5em]"
                  placeholder="1 2 3 4 5 6"
                  inputMode="numeric"
                  required
                />
                <p className="mt-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  OTP sent · resend in 30s
                </p>
              </div>
            )
          )}

          <button type="submit" className="btn-brut w-full bg-accent text-ink">
            {method === "otp" && !otpSent ? "Send OTP" : mode === "login" ? "Log in" : "Create account"}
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
