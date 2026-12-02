
import { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Counter } from "@/components/Counter";
import { AdSlot } from "@/components/AdSlot";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LOCATIONS, DEPARTMENTS } from "@/data/internships";
import { getPublicInternships, getPublicCategoriesWithCounts, getPublicLocationsWithCounts, getPublicDepartmentsWithCounts, getPublicStats } from "@/lib/actions/internships-public";
import type { Internship } from "@/lib/types";
import { HowItWorksStep } from "@/components/HowItWorksStep";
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

interface FilterState {
  category: string;
  location: string;
  department: string;
  paid: string;
  mode: string;
  duration: string;
  deadline: string;
  posted: string;
  verified: string;
  sort: string;
  search: string;
}

const DEFAULT_FILTER: FilterState = {
  category: "",
  location: "",
  department: "",
  paid: "",
  mode: "",
  duration: "",
  deadline: "any",
  posted: "any",
  verified: "",
  sort: "newest",
  search: "",
};

function buildUrl(baseSearch: string, overrides: Partial<FilterState>): string {
  const params = new URLSearchParams(baseSearch);
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === "" || value === "any") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "/";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [stats, internshipsResult, categoriesWithCounts, locationsWithCounts, departmentsWithCounts] = await Promise.all([
    getPublicStats(),
    getPublicInternships({ limit: 24, sort: "newest" }),
    getPublicCategoriesWithCounts(),
    getPublicLocationsWithCounts(),
    getPublicDepartmentsWithCounts(),
  ]);

  const allInternships: Internship[] = internshipsResult.internships || [];
  const featured = allInternships.filter((i) => i.is_featured);
  const regular = allInternships.filter((i) => !i.is_featured);
  const orderedInternships = [...featured, ...regular];

  return (
    <main className="min-h-screen bg-background">
      <a href="#content" className="skip-link">Skip to content</a>

      {/* Hero Section - Centered */}
      <section className="relative bg-background border-b border-border py-10 lg:py-16 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-4 leading-[1.1]" id="content">
              Find your first internship in{" "}
              <span className="text-primary">Bangladesh</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Verified internships in Dhaka, Chattogram, Sylhet, and across Bangladesh.
              Opportunities for students and fresh graduates in Software, Marketing, Design, Finance, HR, Data/AI, and more.
            </p>

            <form action="/internships" method="get" className={cn(
              "bg-card border border-input rounded-lg p-1 shadow-sm flex flex-col sm:flex-row gap-1 max-w-2xl mx-auto"
            )}>
              <div className="flex-1 relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                />
                <input
                  name="q"
                  type="text"
                  placeholder="Search by keyword, company, or title..."
                  className="w-full pl-10 pr-4 py-3 rounded-md border-transparent bg-transparent focus:ring-2 focus-ring-primary outline-none text-foreground placeholder-text-muted-foreground"
                />
              </div>
              <select name="location" aria-label="Filter by location" className="px-4 py-3 rounded-md border border-input bg-background text-foreground outline-none focus:ring-2 focus-ring-primary sm:w-48">
                <option value="">All Locations</option>
                {LOCATIONS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
              <select name="department" aria-label="Filter by department" className="px-4 py-3 rounded-md border border-input bg-background text-foreground outline-none focus:ring-2 focus-ring-primary sm:w-48">
                <option value="">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <Button type="submit" className="px-6 py-3 whitespace-nowrap bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                Search
              </Button>
            </form>

            {/* Live stats strip */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 max-w-none border-t border-border pt-6">
              <Counter value={stats.total} label="Total Internships" />
              <span className="w-px h-4 bg-border mx-1" />
              <Counter value={stats.byCategory?.length || 0} label="Categories" />
              <span className="w-px h-4 bg-border mx-1" />
              <Counter value={stats.byLocation?.length || 0} label="Locations" />
            </div>
          </div>
        </div>
      </section>

      {/* Internship List + Filters */}
      <HomeInternshipList
        initialInternships={orderedInternships}
        initialTotal={internshipsResult.total}
        categories={categoriesWithCounts}
        locations={locationsWithCounts}
        departments={departmentsWithCounts}
        searchParams={searchParams}
      />

      {/* How it works */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-foreground text-bangla mb-3">How it works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Simple steps to find your internship</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <HowItWorksStep
              number={1}
              title="Search"
              desc="Find internships by category, location, department, or keyword."
            />
            <HowItWorksStep
              number={2}
              title="Apply"
              desc="Click through to the company website to apply directly."
            />
            <HowItWorksStep
              number={3}
              title="Track"
              desc="Save internships you like and track deadlines in your dashboard."
            />
          </div>
        </div>
      </section>

      {/* For employers CTA */}
      <section className="py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg bg-primary p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-4 text-bangla">
              Hiring interns?
            </h2>
            <p className="text-primary-foreground mb-6 max-w-lg mx-auto">
              Post your internship for free and reach thousands of students and fresh graduates across Bangladesh.
            </p>
            <Link
              href="/post"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-foreground text-primary rounded-lg font-semibold text-sm hover:bg-primary-foreground/90 transition-colors"
            >
              Post a Free Internship
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-12 bg-secondary/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-foreground text-bangla mb-3">Common Questions</h2>
            <p className="text-muted-foreground">Everything you need to know</p>
          </div>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {[
              { q: "Is InternBD free to use?", a: "Yes, completely free for students. No hidden fees, no premium tiers." },
              { q: "Are internships verified?", a: "Admin reviews every post. Community Real/Fake votes add another layer of trust." },
              { q: "How do I apply?", a: "Click 'Apply' on any listing to visit the company's application page directly." },
              { q: "Can I save internships?", a: "Yes, click the bookmark icon to save. View saved items from your dashboard." },
            ].map((faq, i) => (
              <div key={i} className="space-y-2">
                <dt className="font-semibold text-foreground">{faq.q}</dt>
                <dd className="text-sm text-muted-foreground">{faq.a}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 text-center">
            <Link href="/faq" className="text-sm font-medium text-primary hover:text-primary/90 transition-colors flex items-center gap-1 justify-center">
              View all FAQs
            </Link>
          </div>
        </div>
      </section>

      <AdSlot />
    </main>
  );
}
