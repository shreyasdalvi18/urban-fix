"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { WrenchDoodle } from "@/components/doodles";

export default function AdminLoginClient() {
  const router = useRouter();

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

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            // TODO (Phase 2): call POST /api/v1/auth/admin/login (JWT), then redirect
            router.push("/admin");
          }}
        >
          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Employee ID</label>
            <input className="input-brut mt-1" placeholder="PMC-OFF-2291" required />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Password</label>
            <input type="password" className="input-brut mt-1" placeholder="••••••••" required />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest">Department</label>
            <select className="input-brut mt-1">
              <option>Ward Office</option>
              <option>Roads</option>
              <option>Water Supply</option>
              <option>Solid Waste</option>
              <option>Electricity</option>
              <option>Drainage</option>
            </select>
          </div>
          <button type="submit" className="btn-brut w-full bg-ink text-background">
            Enter console
          </button>
        </form>
      </div>

      <Link href="/login" className="mt-6 text-xs font-bold uppercase tracking-widest underline">
        Not staff? Citizen login
      </Link>
    </div>
  );
}
