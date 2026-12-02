
import Link from "next/link";
import { Filter, X, Search as SearchIcon } from "lucide-react";
import { InternshipCardV2 as InternshipCard } from "@/components/InternshipCardV2";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/Skeleton";
import type { Internship } from "@/lib/types";
import { CATEGORIES, DEPARTMENTS, LOCATIONS } from "@/data/internships";
import { getPublicInternships } from "@/lib/actions/internships-public";

const DEADLINE_OPTIONS = [
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "Any", value: "any" },
];

const POSTED_OPTIONS = [
  { label: "Last 24 Hours", value: "24h" },
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
];

const PAID_STATUSES = ["Paid", "Unpaid"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const DURATIONS = ["1 month", "2 months", "3 months", "6 months", "12 months"];

interface FilterOptions {
  categories: Array<{ name: string; count: number }>;
  locations: Array<{ name: string; count: number }>;
  departments: Array<{ name: string; count: number }>;
}

export default async function HomeInternshipList({
  initialInternships,
  initialTotal,
  categories: catsProp,
  locations: locsProp,
  departments: deptsProp,
  searchParams,
}: {
  initialInternships: Internship[];
  initialTotal: number;
  categories: Array<{ name: string; count: number }>;
  locations: Array<{ name: string; count: number }>;
  departments: Array<{ name: string; count: number }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const getParam = (key: string): string => {
    const v = params[key];
    if (Array.isArray(v)) return v[0] || "";
    return v || "";
  };

  const filters = {
    search: getParam("q"),
    category: getParam("category"),
    location: getParam("location"),
    department: getParam("department"),
    paid: getParam("paid"),
    mode: getParam("mode"),
    duration: getParam("duration"),
    deadline: getParam("deadline") || "any",
    posted: getParam("posted") || "any",
    verified: getParam("verified"),
    sort: getParam("sort") || "newest",
  };

  const catOptions = catsProp?.length > 0 ? catsProp : CATEGORIES.map((c) => ({ name: c, count: 0 }));
  const locOptions = locsProp?.length > 0 ? locsProp : LOCATIONS.map((l) => ({ name: l, count: 0 }));
  const deptOptions = deptsProp?.length > 0 ? deptsProp : DEPARTMENTS.map((d) => ({ name: d, count: 0 }));

  const isFilterActive = () =>
    filters.category || filters.location || filters.department || filters.paid || filters.mode || filters.duration ||
    filters.deadline !== "any" || filters.posted !== "any" || filters.verified || filters.search;

  const activeFiltersCount = Object.values(filters).filter((v) => v && v !== "any" && v !== "").length;

  const featured = initialInternships.filter((i) => i.is_featured);
  const regular = initialInternships.filter((i) => !i.is_featured);
  const ordered = [...featured, ...regular];

  const updateUrl = (updates: Record<string, string>) => {
    const newParams = new URLSearchParams();
    if (filters.search) newParams.set("q", filters.search);
    if (filters.category) newParams.set("category", filters.category);
    if (filters.location) newParams.set("location", filters.location);
    if (filters.department) newParams.set("department", filters.department);
    if (filters.paid) newParams.set("paid", filters.paid);
    if (filters.mode) newParams.set("mode", filters.mode);
    if (filters.duration) newParams.set("duration", filters.duration);
    if (filters.deadline && filters.deadline !== "any") newParams.set("deadline", filters.deadline);
    if (filters.posted && filters.posted !== "any") newParams.set("posted", filters.posted);
    if (filters.verified) newParams.set("verified", filters.verified);
    if (filters.sort && filters.sort !== "newest") newParams.set("sort", filters.sort);
    for (const [key, value] of Object.entries(updates)) {
      if (value === "" || value === "any") newParams.delete(key);
      else newParams.set(key, value);
    }
    const qs = newParams.toString();
    return qs ? `?${qs}` : "/";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Active filter chips bar */}
      {isFilterActive() && (
        <div className="flex flex-wrap gap-2 mb-6">
          <span className="text-xs font-medium text-muted-foreground">Active filters:</span>
          {filters.category && (
            <span
              data-testid={`filter-chip-category-${filters.category}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors"
            >
              <span>Category</span>
              <span>{filters.category}</span>
              <a
                href={updateUrl({ category: "" })}
                className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90"
              >
                ✕
              </a>
            </span>
          )}
          {filters.location && (
            <span data-testid={`filter-chip-location-${filters.location}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Location</span>
              <span>{filters.location}</span>
              <a href={updateUrl({ location: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.department && (
            <span data-testid={`filter-chip-department-${filters.department}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Department</span>
              <span>{filters.department}</span>
              <a href={updateUrl({ department: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.paid && (
            <span data-testid={`filter-chip-paid-${filters.paid}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Paid</span>
              <span>{filters.paid}</span>
              <a href={updateUrl({ paid: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.mode && (
            <span data-testid={`filter-chip-mode-${filters.mode}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Work Mode</span>
              <span>{filters.mode}</span>
              <a href={updateUrl({ mode: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.duration && (
            <span data-testid={`filter-chip-duration-${filters.duration}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Duration</span>
              <span>{filters.duration}</span>
              <a href={updateUrl({ duration: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.deadline !== "any" && (
            <span data-testid={`filter-chip-deadline-${filters.deadline}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Deadline</span>
              <span>{filters.deadline}</span>
              <a href={updateUrl({ deadline: "any" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.posted !== "any" && (
            <span data-testid={`filter-chip-posted-${filters.posted}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Posted</span>
              <span>{filters.posted}</span>
              <a href={updateUrl({ posted: "any" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.verified && (
            <span data-testid="filter-chip-verified-true" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Verified</span>
              <span>true</span>
              <a href={updateUrl({ verified: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          {filters.search && (
            <span data-testid={`filter-chip-search-${filters.search}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 transition-colors">
              <span>Search</span>
              <span>{filters.search}</span>
              <a href={updateUrl({ q: "" })} className="ml-1 text-xs underline underline-offset-2 hover:text-primary/90">
                ✕
              </a>
            </span>
          )}
          <a
            href={updateUrl({})}
            data-testid="filter-chip-clear-all"
            className="ml-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
          >
            Clear all
          </a>
          <span className="text-xs font-medium text-muted-foreground ml-2">
            {initialTotal} result{initialTotal !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop filter sidebar */}
        <aside className="lg:w-72 flex-shrink-0 hidden lg:block sticky top-24">
          <div className="space-y-6">
            <div className="flex items-center justify-between px-4 py-3 bg-secondary rounded-xl border border-border">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-foreground/60" />
                <span className="text-sm font-medium text-foreground">
                  Filters{" "}
                  <span className="text-xs text-muted-foreground">{activeFiltersCount} active</span>
                </span>
              </div>
            </div>

            <div className="space-y-1 px-2">
              <label className="text-xs font-semibold text-foreground/70 uppercase tracking-wider px-2">Search</label>
              <form action="/" method="get" className="flex gap-2">
                <input
                  type="hidden"
                  name="category"
                  defaultValue={filters.category || undefined}
                />
                <input
                  type="hidden"
                  name="location"
                  defaultValue={filters.location || undefined}
                />
                <input
                  type="hidden"
                  name="department"
                  defaultValue={filters.department || undefined}
                />
                <input
                  type="hidden"
                  name="paid"
                  defaultValue={filters.paid || undefined}
                />
                <input
                  type="hidden"
                  name="mode"
                  defaultValue={filters.mode || undefined}
                />
                <input
                  type="hidden"
                  name="duration"
                  defaultValue={filters.duration || undefined}
                />
                <input
                  type="hidden"
                  name="deadline"
                  defaultValue={filters.deadline === "any" ? undefined : filters.deadline}
                />
                <input
                  type="hidden"
                  name="posted"
                  defaultValue={filters.posted === "any" ? undefined : filters.posted}
                />
                <input
                  type="hidden"
                  name="verified"
                  defaultValue={filters.verified || undefined}
                />
                <input
                  type="hidden"
                  name="sort"
                  defaultValue={filters.sort === "newest" ? undefined : filters.sort}
                />
                <input
                  name="q"
                  defaultValue={filters.search || undefined}
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                  placeholder="Keyword, company, title..."
                />
                <button type="submit" className="px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm">
                  Search
                </button>
              </form>
            </div>

            <FilterGroupServer
              label="Category"
              options={catOptions.map((c) => c.name)}
              key="category"
              value={filters.category}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Location"
              options={locOptions.map((l) => l.name)}
              key="location"
              value={filters.location}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Department"
              options={deptOptions.map((d) => d.name)}
              key="department"
              value={filters.department}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Paid / Unpaid"
              options={PAID_STATUSES}
              key="paid"
              value={filters.paid}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Work Mode"
              options={WORK_MODES}
              key="mode"
              value={filters.mode}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Duration"
              options={DURATIONS}
              key="duration"
              value={filters.duration}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Deadline"
              options={DEADLINE_OPTIONS.map((o) => o.value)}
              labels={DEADLINE_OPTIONS.map((o) => o.label)}
              key="deadline"
              value={filters.deadline}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Posted"
              options={POSTED_OPTIONS.map((o) => o.value)}
              labels={POSTED_OPTIONS.map((o) => o.label)}
              key="posted"
              value={filters.posted}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Verified Only"
              options={["true"]}
              labels={["Verified"]}
              key="verified"
              value={filters.verified}
              currentFilters={filters}
            />
            <FilterGroupServer
              label="Sort by"
              options={["newest", "deadline", "oldest"]}
              labels={["Newest", "Deadline soon", "Oldest"]}
              key="sort"
              value={filters.sort}
              currentFilters={filters}
            />

            <form action="/" method="get" className="pt-4">
              <input type="hidden" name="q" defaultValue={filters.search || undefined} />
              <input type="hidden" name="category" defaultValue={filters.category || undefined} />
              <input type="hidden" name="location" defaultValue={filters.location || undefined} />
              <input type="hidden" name="department" defaultValue={filters.department || undefined} />
              <input type="hidden" name="paid" defaultValue={filters.paid || undefined} />
              <input type="hidden" name="mode" defaultValue={filters.mode || undefined} />
              <input type="hidden" name="duration" defaultValue={filters.duration || undefined} />
              <input type="hidden" name="deadline" defaultValue={filters.deadline === "any" ? undefined : filters.deadline} />
              <input type="hidden" name="posted" defaultValue={filters.posted === "any" ? undefined : filters.posted} />
              <input type="hidden" name="verified" defaultValue={filters.verified || undefined} />
              <input type="hidden" name="sort" defaultValue={filters.sort === "newest" ? undefined : filters.sort} />
              <button type="submit" className="w-full py-2 rounded-lg border border-dashed border-border text-sm text-foreground/60 hover:bg-secondary transition-colors" data-testid="filter-chip-clear-all">
                Clear all
              </button>
            </form>
          </div>
        </aside>

        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ordered.length > 0 ? (
              ordered.map((internship) => (
                <div key={internship.id}>
                  <InternshipCard internship={internship} />
                </div>
              ))
            ) : (
              <div className="lg:col-span-3 text-center py-20">
                <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6">
                  <SearchIcon className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">No internships found</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms to see more results.</p>
                <a href="/" className="px-6 py-2.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium">
                  Clear all filters
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterGroupServer({
  label,
  options,
  labels,
  key,
  value,
  currentFilters,
}: {
  label: string;
  options: string[];
  labels?: string[];
  key: string;
  value: string;
  currentFilters: Record<string, string>;
}) {
  const displayLabels = labels || options;
  const updateFilters = (opt: string) => {
    const newParams = new URLSearchParams();
    if (currentFilters.search) newParams.set("q", currentFilters.search);
    if (currentFilters.category) newParams.set("category", currentFilters.category);
    if (currentFilters.location) newParams.set("location", currentFilters.location);
    if (currentFilters.department) newParams.set("department", currentFilters.department);
    if (currentFilters.paid) newParams.set("paid", currentFilters.paid);
    if (currentFilters.mode) newParams.set("mode", currentFilters.mode);
    if (currentFilters.duration) newParams.set("duration", currentFilters.duration);
    if (currentFilters.deadline && currentFilters.deadline !== "any") newParams.set("deadline", currentFilters.deadline);
    if (currentFilters.posted && currentFilters.posted !== "any") newParams.set("posted", currentFilters.posted);
    if (currentFilters.verified) newParams.set("verified", currentFilters.verified);
    if (currentFilters.sort && currentFilters.sort !== "newest") newParams.set("sort", currentFilters.sort);
    if (opt === "" || opt === "any") newParams.delete(key);
    else newParams.set(key, opt);
    const qs = newParams.toString();
    return qs ? `?${qs}` : "/";
  };

  return (
    <div className="space-y-1 px-2">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
      <div className="flex flex-wrap gap-1">
        {options.map((opt, i) => {
          const isSelected = value === opt;
          return (
            <a
              key={opt}
              href={updateFilters(isSelected ? "" : opt)}
              data-testid={`filter-${key}-${opt}`}
              className={`px-2.5 py-1.5 rounded text-xs font-medium border transition-all ${
                isSelected
                  ? "bg-primary-600 border-primary-600 text-white"
                  : "border-border bg-background hover:bg-secondary text-foreground/80"
              }`}
            >
              {displayLabels[i]}
            </a>
          );
        })}
      </div>
    </div>
  );
}
