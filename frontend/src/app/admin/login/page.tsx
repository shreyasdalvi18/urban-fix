import type { Metadata } from "next";
import AdminLoginClient from "./client";

export const metadata: Metadata = {
  title: "Admin Login — UrbanFix Pune",
  description: "Municipal staff sign-in for the UrbanFix complaint management console.",
};

export default function Page() {
  return <AdminLoginClient />;
}
