export const dynamic = "force-dynamic";

import { getPublicInternships, getPublicCategoriesWithCounts, getPublicLocationsWithCounts, getPublicDepartmentsWithCounts, getPublicStats } from "@/lib/actions/internships-public";
import HomeInternshipList from "@/components/HomeInternshipList";
import type { Internship } from "@/lib/types";

export default async function InternshipsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const params = await searchParams;
  const [stats, internshipsResult, categoriesWithCounts, locationsWithCounts, departmentsWithCounts] = await Promise.all([
    getPublicStats(),
    getPublicInternships({
      search: (params["q"] as string) || undefined,
      category: (params["category"] as string) || undefined,
      location: (params["location"] as string) || undefined,
      department: (params["department"] as string) || undefined,
      paid: (params["paid"] as string) || undefined,
      mode: (params["mode"] as string) || undefined,
      duration: (params["duration"] as string) || undefined,
      deadline: (params["deadline"] as string) || undefined,
      posted: (params["posted"] as string) || undefined,
      verified: (params["verified"] as string) === "true",
      sort: (params["sort"] as string) || undefined,
      limit: 24,
    }),
    getPublicCategoriesWithCounts(),
    getPublicLocationsWithCounts(),
    getPublicDepartmentsWithCounts(),
  ]);

  const allInternships: Internship[] = internshipsResult.internships || [];
  const featured = allInternships.filter((i) => i.is_featured);
  const regular = allInternships.filter((i) => !i.is_featured);
  const orderedInternships = [...featured, ...regular];

  return (
    <HomeInternshipList
      initialInternships={orderedInternships}
      initialTotal={internshipsResult.total}
      categories={categoriesWithCounts}
      locations={locationsWithCounts}
      departments={departmentsWithCounts}
      searchParams={searchParams}
    />
  );
}
