"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CameraDoodle, PinDoodle, WrenchDoodle } from "@/components/doodles";
import { SiteHeader, SiteFooter } from "@/components/ui-brut";
import { CATEGORIES, SEVERITIES, WARDS } from "@/lib/mock-data";

export default function ReportClient() {
  const router = useRouter();
  const [photo, setPhoto] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">New complaint</span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide sm:text-4xl">
              Tell us what&apos;s broken
            </h1>
          </div>
          <WrenchDoodle className="hidden h-14 w-14 shrink-0 text-ink sm:block" />
        </div>

        {submitted ? (
          <div className="brut mt-8 bg-low p-6">
            <h2 className="text-xl font-black uppercase tracking-wide">Complaint filed</h2>
            <p className="mt-2 text-sm">
              Reference <strong>PMC-1056</strong>. You can follow every status change on your complaints
              page.
            </p>
            <button
              onClick={() => router.push("/complaints")}
              className="btn-brut mt-5 bg-ink text-background"
            >
              Go to my complaints
            </button>
          </div>
        ) : (
          <form
            className="brut mt-8 space-y-6 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              // TODO (Phase 2/5): call POST /api/v1/complaints with the form data + photo
              setSubmitted(true);
            }}
          >
            <div>
              <label className="text-xs font-bold uppercase tracking-widest">What is the issue?</label>
              <textarea
                rows={5}
                required
                className="input-brut mt-1 resize-y"
                placeholder="Describe the problem, how long it has been there, and who it affects…"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">Category</label>
                <select className="input-brut mt-1" required defaultValue="">
                  <option value="" disabled>
                    Select a category
                  </option>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">Severity</label>
                <select className="input-brut mt-1" defaultValue="Medium">
                  {SEVERITIES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest">Photo evidence</label>
              <label className="brut-flat mt-1 flex cursor-pointer flex-col items-center gap-2 bg-secondary px-4 py-8 text-center">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="Selected evidence" className="max-h-48 brut-flat object-cover" />
                ) : (
                  <>
                    <CameraDoodle className="h-12 w-12 text-ink" />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      Tap to add a photo
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setPhoto(URL.createObjectURL(f));
                  }}
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">Ward</label>
                <select className="input-brut mt-1" required defaultValue="">
                  <option value="" disabled>
                    Select your ward
                  </option>
                  {WARDS.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">Landmark / address</label>
                <input className="input-brut mt-1" placeholder="Near Mhatre Bridge, Karve Road" required />
              </div>
            </div>

            <div className="brut-flat flex items-center justify-between gap-3 bg-secondary px-4 py-3">
              <div className="flex items-center gap-3">
                <PinDoodle className="h-8 w-8 text-accent" />
                <p className="text-xs font-bold uppercase tracking-widest">
                  Use my current location instead
                </p>
              </div>
              <button type="button" className="brut-flat bg-card px-3 py-2 text-xs font-bold uppercase">
                Locate
              </button>
            </div>

            <button type="submit" className="btn-brut w-full bg-accent text-ink">
              Submit complaint
            </button>
          </form>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
