import { getPublicCompanies } from "@/lib/actions/internships-public";
import Link from "next/link";

export default async function CompaniesPage() {
  const { companies } = await getPublicCompanies();

  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[720px]">
            <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-2">Companies</h1>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
              Explore companies offering internships in Bangladesh.
            </p>
          </div>
          <Link
            href="/post"
            className="inline-flex h-10 max-md:min-h-11 items-center justify-center rounded-lg border border-border bg-transparent px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Post Free
          </Link>
        </div>

        {companies.length === 0 ? (
          <p className="text-base text-slate-600 dark:text-slate-400">No companies yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <Link
                key={company.name}
                href={`/company/${company.name.toLowerCase().replace(/\s+/g, "-")}`}
                className="block rounded-xl border border-border bg-card p-5 transition-colors duration-150 hover:border-slate-300 dark:hover:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {company.name.split(" ").map((word) => word[0]).join("").toUpperCase().slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">{company.name}</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {company.count} open internship{company.count !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
