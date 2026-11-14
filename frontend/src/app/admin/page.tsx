import type { Metadata } from "next";
import DashboardClient from "./client";

export const metadata: Metadata = {
  title: "Complaint Dashboard — UrbanFix Admin",
  description:
    "Ward-wise civic complaint queue with severity, days open and SLA countdown for Pune Municipal Corporation.",
};

export default function Page() {
  return <DashboardClient />;
}
