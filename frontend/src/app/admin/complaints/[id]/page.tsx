import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getComplaint } from "@/lib/mock-data";
import AdminComplaintDetail from "./client";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const complaint = getComplaint(id);
  if (!complaint) {
    return { title: "Complaint unavailable — UrbanFix Admin", robots: { index: false } };
  }
  return {
    title: `${complaint.id} — UrbanFix Admin`,
    description: `Admin case view for ${complaint.id}: ${complaint.title}`,
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  // TODO (Phase 5): replace with GET /api/v1/complaints/{id}
  const complaint = getComplaint(id);
  if (!complaint) notFound();
  return <AdminComplaintDetail complaint={complaint} />;
}
