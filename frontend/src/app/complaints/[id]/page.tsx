import type { Metadata } from "next";
import CitizenComplaintDetail from "./client";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  return {
    title: `Complaint ${id} — UrbanFix`,
    description: "Live complaint details and progress history.",
    robots: { index: false },
  };
}

export default async function ComplaintDetail({ params }: Props) {
  const { id } = await params;
  return <CitizenComplaintDetail id={id} />;
}
