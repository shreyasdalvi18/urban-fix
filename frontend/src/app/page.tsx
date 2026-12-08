import type { Metadata } from "next";
import Link from "next/link";
import {
  CityDoodle,
  BubbleDoodle,
  WrenchDoodle,
  CheckDoodle,
  PinDoodle,
} from "@/components/doodles";
import { SiteHeader, SiteFooter } from "@/components/ui-brut";
import HomeStats from "./home-stats";

export const metadata: Metadata = {
  title: "UrbanFix — Report Civic Issues in Pune",
  description:
    "Report civic issues in Pune, track complaint progress, and view live complaint statistics.",
};

const steps = [
  {
    n: "01",
    title: "Report it",
    body: "Describe the issue, add a photo and pin your ward. Takes under a minute.",
    Icon: BubbleDoodle,
  },
  {
    n: "02",
    title: "We route it",
    body: "Your complaint reaches the right department with a severity-based deadline attached.",
    Icon: WrenchDoodle,
  },
  {
    n: "03",
    title: "Track till fixed",
    body: "Follow every status change on a live timeline until the issue is marked resolved.",
    Icon: CheckDoodle,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="pill-brut bg-accent">Civic Issue Reporting</span>
            <h1 className="mt-5 text-4xl leading-[1.05] font-black uppercase tracking-wide sm:text-5xl lg:text-6xl">
              Report civic issues, get them fixed faster
            </h1>
            <p className="mt-5 max-w-md text-base text-muted-foreground">
              Potholes, broken street lights, overflowing bins, dry taps. Log
              it once and watch it move through the system with a deadline on
              it.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/report" className="btn-brut bg-accent text-ink">
                Report an Issue
              </Link>
              <Link
                href="/admin/login"
                className="btn-brut bg-ink text-background"
              >
                Admin Login
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <PinDoodle className="h-6 w-6 text-accent" />
              Live complaint, ward and department statistics
            </div>
          </div>

          <div className="brut bg-card p-6">
            <CityDoodle className="w-full text-ink" />
          </div>
        </div>
      </section>

      <HomeStats />

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-black uppercase tracking-wide sm:text-3xl">
          How it works
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map(({ n, title, body, Icon }) => (
            <div key={n} className="brut bg-card p-6">
              <div className="flex items-start justify-between">
                <span className="text-4xl font-black text-accent">{n}</span>
                <Icon className="h-10 w-10 text-ink" />
              </div>
              <h3 className="mt-4 text-lg font-black uppercase tracking-wide">
                {title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Link href="/login" className="btn-brut bg-card">
            Citizen Login
          </Link>
          <Link href="/complaints" className="btn-brut bg-card">
            My Complaints
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
