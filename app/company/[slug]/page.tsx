import Link from "next/link";
import { getInternships } from "@/lib/actions/internships";
import { InternshipCardV2 } from "@/components/InternshipCardV2";

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  // Convert slug back to company name (approximate)
  const companyName = slug.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  const { internships } = await getInternships({ company: companyName });

  const locations = Array.from(new Set(internships.map((internship) => internship.location).filter(Boolean)));
  const initials = companyName.split(" ").map((word) => word[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Link
          href="/companies"
          className="mb-6 inline-block text-sm text-slate-600 transition-colors duration-150 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          ← Back to companies
        </Link>

        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-base font-semibold text-slate-700 dark:text-slate-300">
            {initials}
          </div>
          <div>
            <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla">{companyName}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {internships.length} open internship{internships.length !== 1 ? "s" : ""}
              {locations.length > 0 ? ` · ${locations.join(", ")}` : ""}
            </p>
          </div>
        </div>

        {internships.length === 0 ? (
          <p className="text-base text-slate-600 dark:text-slate-400">No internships available from this company.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
            {internships.map((internship) => (
              <InternshipCardV2 key={internship.id} internship={internship} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
