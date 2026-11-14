import type { Metadata } from "next";
import LoginClient from "./client";

export const metadata: Metadata = {
  title: "Citizen Login — UrbanFix Pune",
  description: "Log in or sign up as a Pune citizen to report and track civic complaints.",
};

export default function Page() {
  return <LoginClient />;
}
