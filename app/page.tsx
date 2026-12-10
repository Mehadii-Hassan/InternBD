import { Metadata } from "next";
import { CATEGORIES, LOCATIONS } from "@/data/internships";
import {
  getPublicInternships,
  getPublicCategoriesWithCounts,
  getPublicLocationsWithCounts,
  getPublicDepartmentsWithCounts,
  getPublicStats,
  getPublicCompanies,
  getActiveSponsorBanners,
} from "@/lib/actions/internships-public";
import HomeInternshipList from "@/components/HomeInternshipList";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "InternBD - Find Your First Internship in Bangladesh",
  description: "Discover verified internships in Bangladesh for students and fresh graduates. Software, Marketing, Design, Finance, HR, Data/AI and more. Free forever.",
  openGraph: {
    title: "InternBD - Find Your First Internship in Bangladesh",
    description: "Discover verified internships in Bangladesh for students and fresh graduates.",
    type: "website",
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const getStr = (key: string) => {
    const v = params[key];
    if (Array.isArray(v)) return v[0] || "";
    return v || "";
  };
  const rawPage = parseInt(getStr("page") || "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [
    stats,
    internshipsResult,
    categoriesWithCounts,
    locationsWithCounts,
    departmentsWithCounts,
    companiesResult,
    newTodayResult,
    sponsorResult,
  ] = await Promise.all([
    getPublicStats(),
    getPublicInternships({
      search: getStr("q") || undefined,
      category: getStr("category") || undefined,
      location: getStr("location") || undefined,
      department: getStr("department") || undefined,
      paid: getStr("paid") || undefined,
      mode: getStr("mode") || undefined,
      duration: getStr("duration") || undefined,
      deadline: getStr("deadline") || undefined,
      posted: getStr("posted") || undefined,
      verified: getStr("verified") === "true",
      sort: getStr("sort") || undefined,
      page,
      limit: 24,
    }),
    getPublicCategoriesWithCounts(),
    getPublicLocationsWithCounts(),
    getPublicDepartmentsWithCounts(),
    getPublicCompanies(),
    getPublicInternships({ posted: "24h", limit: 1, sort: "newest" }),
    getActiveSponsorBanners("listings"),
  ]);

  const allInternships = internshipsResult.internships || [];
  const total = stats.total || internshipsResult.total || 0;
  const distinctCompaniesOnPage = new Set(
    allInternships.map((i) => i.company_name).filter(Boolean)
  ).size;
  const companies =
    (!companiesResult.error && companiesResult.companies.length) ||
    distinctCompaniesOnPage;
  const todayStr = new Date().toISOString().split("T")[0];
  const newTodayOnPage = allInternships.filter((i) =>
    (i.created_at || "").startsWith(todayStr)
  ).length;
  const newToday = newTodayResult.total || newTodayOnPage;

  const selectClass =
    "h-11 w-full rounded-lg bg-transparent px-3 text-sm text-foreground outline-none transition-shadow duration-150 focus:ring-2 focus:ring-ring md:h-10 md:w-44";

  return (
    <>
      <a href="#content" className="skip-link">Skip to content</a>

      <section id="content" className="pb-10 pt-12 md:pt-[72px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mx-auto max-w-[720px] text-[32px] font-semibold leading-[1.2] tracking-[-0.01em] text-foreground md:text-[44px] md:leading-[1.1]">
            Find your first internship in Bangladesh
          </h1>
          <p className="mx-auto mt-4 max-w-[600px] text-lg leading-relaxed text-muted-foreground">
            Verified internships from companies hiring in Bangladesh — no fees, ever.
          </p>

          <form
            action="/internships"
            method="get"
            className="mx-auto mt-8 flex max-w-[880px] flex-col gap-2 rounded-xl border border-border bg-card p-2 shadow-sm md:h-14 md:flex-row md:items-center"
          >
            <input
              name="q"
              type="text"
              aria-label="Search internships"
              placeholder="Search by title or company"
              className="h-11 w-full flex-1 rounded-lg border-0 bg-transparent px-3 text-sm text-foreground outline-none transition-shadow duration-150 placeholder:text-muted-foreground focus:ring-2 focus:ring-ring md:h-10 md:border-r md:border-border md:pr-4"
            />
            <select name="category" aria-label="Category" className={selectClass}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select name="location" aria-label="Location" className={selectClass}>
              <option value="">All locations</option>
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <button
              type="submit"
              className="h-11 w-full shrink-0 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-10 md:w-auto"
            >
              Search
            </button>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">
            {total} internships &middot; {companies} companies &middot; {newToday} new today
          </p>
        </div>
      </section>

      <HomeInternshipList
        initialInternships={allInternships}
        initialTotal={internshipsResult.total}
        categories={categoriesWithCounts}
        locations={locationsWithCounts}
        departments={departmentsWithCounts}
        searchParams={searchParams}
        page={page}
        totalPages={internshipsResult.totalPages}
        sponsorBanner={sponsorResult.banner ?? null}
        basePath="/"
      />
    </>
  );
}