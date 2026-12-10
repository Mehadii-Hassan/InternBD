export const dynamic = "force-dynamic";

import { getPublicInternships, getPublicCategoriesWithCounts, getPublicLocationsWithCounts, getPublicDepartmentsWithCounts, getActiveSponsorBanners } from "@/lib/actions/internships-public";
import HomeInternshipList from "@/components/HomeInternshipList";

export default async function InternshipsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const params = await searchParams;
  const getStr = (key: string) => {
    const v = params[key];
    if (Array.isArray(v)) return v[0] || "";
    return v || "";
  };
  const rawPage = parseInt(getStr("page") || "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [internshipsResult, categoriesWithCounts, locationsWithCounts, departmentsWithCounts, sponsorResult] = await Promise.all([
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
    getActiveSponsorBanners("listings"),
  ]);

  return (
    <HomeInternshipList
      initialInternships={internshipsResult.internships || []}
      initialTotal={internshipsResult.total}
      categories={categoriesWithCounts}
      locations={locationsWithCounts}
      departments={departmentsWithCounts}
      searchParams={searchParams}
      page={page}
      totalPages={internshipsResult.totalPages}
      sponsorBanner={sponsorResult.banner ?? null}
      basePath="/internships"
    />
  );
}