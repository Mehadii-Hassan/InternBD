import Link from "next/link";
import { getInternships } from "@/lib/actions/internships";
import { InternshipCardV2 } from "@/components/InternshipCardV2";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  // Map slugs back to original category names (handle special cases like Software/IT)
  const slugToCategory: Record<string, string> = {
    "software-it": "Software/IT",
    "data-ai": "Data/AI",
  };

  const categoryName = slugToCategory[slug] || slug.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  const { internships } = await getInternships({ category: categoryName });

  if (!internships || internships.length === 0) {
    return (
      <div className="bg-background py-10 lg:py-16">
        <div className="mx-auto max-w-[760px] px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-2 text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">{categoryName}</h1>
          <p className="text-base text-slate-600 dark:text-slate-400">No internships available in this category.</p>
          <Link href="/internships" className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Browse all internships
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-[720px]">
          <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-2">{categoryName}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {internships.length} internship{internships.length !== 1 ? "s" : ""} available · Internship opportunities in {categoryName.toLowerCase()}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
          {internships.map((internship) => (
            <InternshipCardV2 key={internship.id} internship={internship} />
          ))}
        </div>
      </div>
    </div>
  );
}
