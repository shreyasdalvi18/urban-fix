import type { Metadata } from "next";
import AdminComplaintDetail from "./client";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  return {
    title: `Complaint ${id} — UrbanFix Admin`,
    description: "Live complaint details and status history.",
    robots: { index: false },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <AdminComplaintDetail id={id} />;
}
