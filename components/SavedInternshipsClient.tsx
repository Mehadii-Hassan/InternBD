"use client";

export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import Link from "next/link";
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
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-foreground text-bangla">Saved Internships</h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse h-64 bg-card border border-input rounded-xl" />
            ))}
          </div>
        ) : internships.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {internships.map((internship, index) => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <svg className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5a1 1 0 010-2h6a1 1 0 011 1v3.586a1 1 0 01-.293.707l-4 4a1 1 0 000 1.414l4 4a1 1 0 000 1.414v3" />
            </svg>
            <h3 className="text-lg font-medium text-foreground mb-2">No saved internships yet</h3>
            <p className="text-muted-foreground mb-6">Start bookmarking internships to see them here.</p>
            <Link href="/internships" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Browse Internships
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}