import { getPublicLocationsWithCounts } from "@/lib/actions/internships-public";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default async function LocationsPage() {
  const locationsWithCounts = await getPublicLocationsWithCounts();

  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[720px] mb-8">
          <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-2">Locations</h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Browse internships by location.
          </p>
        </div>

        {locationsWithCounts.length === 0 ? (
          <p className="text-base text-slate-600 dark:text-slate-400">No locations yet.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {locationsWithCounts.map((loc) => (
              <Link
                key={loc.name}
                href={`/locations/${loc.name.toLowerCase()}`}
                className="flex h-14 items-center justify-between gap-4 border-b border-border px-5 transition-colors duration-150 last:border-b-0 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <span className="text-base font-medium text-slate-900 dark:text-slate-100">{loc.name}</span>
                <span className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    {loc.count} internship{loc.count !== 1 ? "s" : ""}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
