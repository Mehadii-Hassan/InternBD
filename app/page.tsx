export const dynamic = 'force-dynamic';

import { Metadata } from "next";
import Link from "next/link";
import { Search, Building2, ArrowRight, Play, Clock, Shield, Users, MapPin } from "lucide-react";
import { Counter } from "@/components/Counter";
import { CategoryChip } from "@/components/CategoryChip";
import { InternshipCardV2 as InternshipCard } from "@/components/InternshipCardV2";
import { AdSlot } from "@/components/AdSlot";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CATEGORIES, LOCATIONS, DEPARTMENTS } from "@/data/internships";
import { getPublicInternships, getPublicCategoriesWithCounts, getPublicLocationsWithCounts, getPublicDepartmentsWithCounts, getPublicStats } from "@/lib/actions/internships-public";
import type { Internship } from "@/lib/types";
import FramerMotion from "@/components/FramerMotion";
import { HowItWorksStep } from "@/components/HowItWorksStep";
import { TrustBadge } from "@/components/TrustBadge";

export const metadata: Metadata = {
  title: "InternBD - Find Your First Internship in Bangladesh",
  description: "Discover verified internships in Bangladesh for students and fresh graduates. Software, Marketing, Design, Finance, HR, Data/AI and more. Free forever.",
  openGraph: {
    title: "InternBD - Find Your First Internship in Bangladesh",
    description: "Discover verified internships in Bangladesh for students and fresh graduates.",
    type: "website",
  },
};

export default async function HomePage() {
  const [
    stats,
    featuredResult,
    closingSoonResult,
    newestTodayResult,
    categoriesWithCounts,
    locationsWithCounts,
    departmentsWithCounts,
  ] = await Promise.all([
    getPublicStats(),
    getPublicInternships({ limit: 3, sort: "newest" }),
    getPublicInternships({ limit: 6, sort: "deadline", deadline: "week" }),
    getPublicInternships({ limit: 6, sort: "newest", posted: "today" }),
    getPublicCategoriesWithCounts(),
    getPublicLocationsWithCounts(),
    getPublicDepartmentsWithCounts(),
  ]);

  const featured: Internship[] = featuredResult.internships || [];
  const closingSoon: Internship[] = closingSoonResult.internships || [];
  const newestToday: Internship[] = newestTodayResult.internships || [];

  return (
    <main className="min-h-screen bg-background">
      <a href="#content" className="skip-link">Skip to content</a>
      
      {/* Hero Section - Left aligned */}
      <section className="relative bg-background border-b border-border py-12 lg:py-24 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-6 leading-[1.1]" id="content">
              Find your first internship in{" "}
              <span className="text-primary">Bangladesh</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-none leading-relaxed">
              Verified internships in Dhaka, Chattogram, Sylhet, and across Bangladesh.
              Opportunities for students and fresh graduates in Software, Marketing, Design, Finance, HR, Data/AI, and more.
            </p>

            <form action="/internships" method="get" className={cn(
              "bg-card border border-input rounded-lg p-1 shadow-sm flex flex-col sm:flex-row gap-1 max-w-2xl"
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
                <Search className="w-4 h-4 mr-2" /> Search
              </Button>
            </form>

            {/* Quick-pick chips */}
            <div className="mt-6 flex flex-wrap gap-2">
              {["Software", "Marketing", "Remote", "Paid"].map((chip) => (
                <Link
                  key={chip}
                  href={`/internships?q=${encodeURIComponent(chip)}`}
                  className="px-3 py-1.5 rounded-md text-xs font-medium border border-input bg-background text-foreground hover:bg-secondary hover:border-primary transition-colors"
                >
                  {chip}
                </Link>
              ))}
            </div>

            {/* Live stats strip */}
            <div className="mt-8 flex flex-wrap items-center gap-4 max-w-none border-t border-border pt-6">
              <Counter value={stats.total} label="Total Internships" />
              <span className="w-px h-4 bg-border mx-1" />
              <Counter value={stats.byCategory?.length || 0} label="Categories" />
              <span className="w-px h-4 bg-border mx-1" />
              <Counter value={stats.byLocation?.length || 0} label="Locations" />
            </div>
          </div>
        </div>
      </section>

      {/* Latest Internships - Featured/Top */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground text-bangla mb-1">Latest Internships</h2>
              <p className="text-sm text-muted-foreground">
                {featured.length} new opportunit{featured.length === 1 ? "y" : "ies"} available
              </p>
            </div>
            <Link
              href="/internships"
              className="text-sm font-medium bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1"
            >
              Browse all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((internship, index) => (
              <FramerMotion key={internship.id} delay={index * 0.1}>
                <InternshipCard internship={internship} />
              </FramerMotion>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Soon */}
      {closingSoon.length > 0 && (
        <section className="py-12 bg-amber-50 dark:bg-amber-900/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground text-bangla mb-1">Closing Soon</h2>
                <p className="text-sm text-muted-foreground">
                  {closingSoon.length} opportunit{closingSoon.length === 1 ? "y" : "ies"} ending this week
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {closingSoon.map((internship, index) => (
                <FramerMotion key={internship.id} delay={index * 0.1}>
                  <InternshipCard internship={internship} />
                </FramerMotion>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newest Today */}
      {newestToday.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground text-bangla mb-1">Newest Today</h2>
                <p className="text-sm text-muted-foreground">
                  {newestToday.length} fresh opportunit{newestToday.length === 1 ? "y" : "ies"} posted today
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {newestToday.map((internship, index) => (
                <FramerMotion key={internship.id} delay={index * 0.1}>
                  <InternshipCard internship={internship} />
                </FramerMotion>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Browse by Category */}
      <section className="py-12 bg-secondary/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground text-bangla">Browse by Category</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {categoriesWithCounts.map((cat) => (
              <CategoryChip key={cat.name} category={cat.name} count={cat.count} />
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Location */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground text-bangla">Browse by Location</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {locationsWithCounts.map((loc) => (
              <Link
                key={loc.name}
                href={`/internships?location=${encodeURIComponent(loc.name)}`}
                className="flex items-center justify-between px-4 py-3 rounded-lg border border-input bg-card hover:bg-secondary hover:border-primary transition-colors group"
              >
                <span className="text-sm font-medium text-foreground text-bangla">{loc.name}</span>
                <span className="text-xs font-medium bg-primary text-primary-foreground px-2 py-0.5 rounded group-hover:bg-primary/90 transition-colors">
                  {loc.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Browse by Department */}
      <section className="py-12 bg-secondary/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground text-bangla">Browse by Department</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {departmentsWithCounts.map((dept) => (
              <Link
                key={dept.name}
                href={`/internships?department=${encodeURIComponent(dept.name)}`}
                className="flex items-center justify-between px-4 py-3 rounded-lg border border-input bg-card hover:bg-secondary hover:border-primary transition-colors group"
              >
                <span className="text-sm font-medium text-foreground text-bangla">{dept.name}</span>
                <span className="text-xs font-medium bg-primary text-primary-foreground px-2 py-0.5 rounded group-hover:bg-primary/90 transition-colors">
                  {dept.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works - with line SVG illustrations */}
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
              icon={<Search className="w-6 h-6" />}
            />
            <HowItWorksStep
              number={2}
              title="Apply"
              desc="Click through to the company website to apply directly."
              icon={<Building2 className="w-6 h-6" />}
            />
            <HowItWorksStep
              number={3}
              title="Track"
              desc="Save internships you like and track deadlines in your dashboard."
              icon={<Clock className="w-6 h-6" />}
            />
          </div>
        </div>
      </section>

      {/* Why trust InternBD */}
      <section className="py-12 bg-secondary/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-foreground text-bangla mb-3">Why trust InternBD</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Built for Bangladeshi students with transparency first</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <TrustBadge
              icon={<Shield className="w-6 h-6" />}
              title="Community Verified"
              desc="Real/Fake votes from students flag suspicious posts."
            />
            <TrustBadge
              icon={<Users className="w-6 h-6" />}
              title="No Fake Listings"
              desc="Admin reviews every submission before publishing."
            />
            <TrustBadge
              icon={<MapPin className="w-6 h-6" />}
              title="Bangladesh Focused"
              desc="Local companies, local opportunities, local context."
            />
            <TrustBadge
              icon={<Shield className="w-6 h-6" />}
              title="Free Forever"
              desc="No fees for students. Employers post free too."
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
              <Play className="w-4 h-4" /> Post a Free Internship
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
              View all FAQs <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      <AdSlot />
    </main>
  );
}
