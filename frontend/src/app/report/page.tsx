import type { Metadata } from "next";
import ReportClient from "./client";

export const metadata: Metadata = {
  title: "Report an Issue — UrbanFix Pune",
  description:
    "File a civic complaint with photo, category, severity and ward location for Pune Municipal Corporation.",
};

export default function Page() {
  return <ReportClient />;
}
