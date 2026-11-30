import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getPublicInternshipById, incrementApplyClickCount } from "@/lib/actions/internships-public";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: "Redirecting... | InternBD" };
}

export default async function GoPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  // Increment apply click count (fire and forget - never blocks redirect)
  incrementApplyClickCount(id).catch(() => {
    // Silently fail - redirect must never fail
  });

  // Get the internship to find the apply link
  const { internship, error } = await getPublicInternshipById(id);

  if (error || !internship) {
    notFound();
  }

  const applyUrl = internship.apply_link || `mailto:${internship.apply_email}`;

  redirect(applyUrl);
}