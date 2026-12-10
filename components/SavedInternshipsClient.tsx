"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { getSavedIds } from "@/lib/storage";
import { InternshipCardV2 as InternshipCard } from "@/components/InternshipCardV2";
import { getInternshipById } from "@/lib/actions/internships";

interface SavedInternshipsClientProps {
  initialInternships: any[];
  initialLoading: boolean;
}

export function SavedInternshipsClient({ initialInternships, initialLoading }: SavedInternshipsClientProps) {
  const [internships, setInternships] = useState(initialInternships);
  const [loading, setLoading] = useState(initialLoading);

  useEffect(() => {
    async function loadSaved() {
      const savedIds = await getSavedIds();
      const internshipsData = await Promise.all(
        savedIds.map((id) => getInternshipById(id))
      );
      setInternships(internshipsData.filter((i) => i !== null));
      setLoading(false);
    }
    loadSaved();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <h1 className="text-[28px] font-semibold leading-tight text-foreground sm:text-[32px]">
          Saved internships
        </h1>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-64 rounded-xl border border-border" />
            ))}
          </div>
        ) : internships.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {internships.map((internship) => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <Bookmark className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-medium text-foreground">Nothing saved yet</h2>
            <p className="mt-2 text-muted-foreground">
              Internships you save with the bookmark button will show up here.
            </p>
            <Link
              href="/internships"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
            >
              Browse internships
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
