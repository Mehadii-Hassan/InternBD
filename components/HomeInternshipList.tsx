import { Check, ChevronDown, SearchX, SlidersHorizontal, X } from "lucide-react";
import { InternshipCardV2 as InternshipCard } from "@/components/InternshipCardV2";
import { SponsorBannerSlot, type SponsorBanner } from "@/components/SponsorBannerSlot";
import type { Internship } from "@/lib/types";
import { CATEGORIES, DEPARTMENTS, LOCATIONS } from "@/data/internships";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 24;

const DEADLINE_OPTIONS = [
  { label: "Any deadline", value: "any" },
  { label: "This week", value: "week" },
  { label: "This month", value: "month" },
];

const POSTED_OPTIONS = [
  { label: "Any time", value: "any" },
  { label: "Last 24 hours", value: "24h" },
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
];

const PAID_STATUSES = ["Paid", "Unpaid"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const DURATIONS = ["1 month", "2 months", "3 months", "6 months", "12 months"];
const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Deadline soon", value: "deadline" },
  { label: "Oldest", value: "oldest" },
];

type BuildUrl = (updates?: Record<string, string>, pageNum?: number) => string;
type FilterOption = { value: string; label: string };

const summaryClass =
  "flex h-10 max-md:min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden";

function optionClass(isActive: boolean) {
  return cn(
    "flex h-10 max-md:min-h-11 items-center justify-between gap-2 rounded-md px-3 text-sm transition-colors duration-150",
    isActive
      ? "bg-secondary font-medium text-foreground"
      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
  );
}

function OptionLinks({
  options,
  currentValue,
  filterKey,
  buildUrl,
}: {
  options: FilterOption[];
  currentValue: string;
  filterKey: string;
  buildUrl: BuildUrl;
}) {
  return (
    <>
      {options.map((opt) => {
        const isActive = currentValue === opt.value;
        const target =
          isActive && opt.value !== "any"
            ? ""
            : filterKey === "sort" && opt.value === "newest"
              ? ""
              : opt.value;
        return (
          <a
            key={opt.value}
            href={buildUrl({ [filterKey]: target })}
            data-testid={`filter-${filterKey}-${opt.value}`}
            aria-current={isActive ? "true" : undefined}
            className={optionClass(isActive)}
          >
            <span>{opt.label}</span>
            {isActive && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
          </a>
        );
      })}
    </>
  );
}

function FilterDropdown({
  buttonLabel,
  options,
  currentValue,
  filterKey,
  buildUrl,
  alignRight = false,
}: {
  buttonLabel: string;
  options: FilterOption[];
  currentValue: string;
  filterKey: string;
  buildUrl: BuildUrl;
  alignRight?: boolean;
}) {
  return (
    <details className="relative">
      <summary className={summaryClass}>
        {buttonLabel}
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </summary>
      <div className={`absolute ${alignRight ? "right-0" : "left-0"} top-full z-30 mt-2 max-h-80 w-max min-w-[200px] max-w-[280px] overflow-y-auto rounded-lg border border-border bg-card p-1 shadow-sm`}>
        <OptionLinks
          options={options}
          currentValue={currentValue}
          filterKey={filterKey}
          buildUrl={buildUrl}
        />
      </div>
    </details>
  );
}

export default async function HomeInternshipList({
  initialInternships,
  initialTotal,
  categories: catsProp,
  locations: locsProp,
  departments: deptsProp,
  searchParams,
  page: pageProp,
  totalPages: totalPagesProp,
  sponsorBanner,
  basePath = "/internships",
}: {
  initialInternships: Internship[];
  initialTotal: number;
  categories: Array<{ name: string; count: number }>;
  locations: Array<{ name: string; count: number }>;
  departments: Array<{ name: string; count: number }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  page?: number;
  totalPages?: number;
  sponsorBanner?: SponsorBanner | null;
  basePath?: string;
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

  const base = basePath || "/internships";

  const totalPages =
    totalPagesProp ?? Math.ceil((initialTotal || 0) / PAGE_SIZE);
  const rawPage = pageProp ?? parseInt(getParam("page") || "1", 10);
  const safeRawPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const currentPage =
    totalPages > 0 ? Math.min(safeRawPage, totalPages) : safeRawPage;

  const catOptions =
    catsProp?.length > 0
      ? catsProp.map((c) => ({ value: c.name, label: c.name }))
      : CATEGORIES.map((c) => ({ value: c, label: c }));
  const locOptions =
    locsProp?.length > 0
      ? locsProp.map((l) => ({ value: l.name, label: l.name }))
      : LOCATIONS.map((l) => ({ value: l, label: l }));
  const deptOptions =
    deptsProp?.length > 0
      ? deptsProp.map((d) => ({ value: d.name, label: d.name }))
      : DEPARTMENTS.map((d) => ({ value: d, label: d }));

  const featured = initialInternships.filter((i) => i.is_featured);
  const regular = initialInternships.filter((i) => !i.is_featured);
  const ordered = [...featured, ...regular];

  const buildUrl: BuildUrl = (updates = {}, pageNum) => {
    const newParams = new URLSearchParams();
    if (filters.search) newParams.set("q", filters.search);
    if (filters.category) newParams.set("category", filters.category);
    if (filters.location) newParams.set("location", filters.location);
    if (filters.department) newParams.set("department", filters.department);
    if (filters.paid) newParams.set("paid", filters.paid);
    if (filters.mode) newParams.set("mode", filters.mode);
    if (filters.duration) newParams.set("duration", filters.duration);
    if (filters.deadline && filters.deadline !== "any")
      newParams.set("deadline", filters.deadline);
    if (filters.posted && filters.posted !== "any")
      newParams.set("posted", filters.posted);
    if (filters.verified) newParams.set("verified", filters.verified);
    if (filters.sort && filters.sort !== "newest")
      newParams.set("sort", filters.sort);
    for (const [key, value] of Object.entries(updates)) {
      if (value === "" || value === "any") newParams.delete(key);
      else newParams.set(key, value);
    }
    if (pageNum && pageNum > 1) newParams.set("page", String(pageNum));
    else newParams.delete("page");
    const qs = newParams.toString();
    return qs ? `${base}?${qs}` : base;
  };

  const deadlineLabel = (v: string) =>
    DEADLINE_OPTIONS.find((o) => o.value === v)?.label || v;
  const postedLabel = (v: string) =>
    POSTED_OPTIONS.find((o) => o.value === v)?.label || v;
  const sortLabel = (v: string) =>
    SORT_OPTIONS.find((o) => o.value === v)?.label || "Newest";

  type Chip = {
    testid: string;
    label: string;
    clear: Record<string, string>;
  };
  const chips: Chip[] = [];
  if (filters.category)
    chips.push({
      testid: `filter-chip-category-${filters.category}`,
      label: `Category: ${filters.category}`,
      clear: { category: "" },
    });
  if (filters.location)
    chips.push({
      testid: `filter-chip-location-${filters.location}`,
      label: `Location: ${filters.location}`,
      clear: { location: "" },
    });
  if (filters.department)
    chips.push({
      testid: `filter-chip-department-${filters.department}`,
      label: `Department: ${filters.department}`,
      clear: { department: "" },
    });
  if (filters.paid)
    chips.push({
      testid: `filter-chip-paid-${filters.paid}`,
      label: `Paid: ${filters.paid}`,
      clear: { paid: "" },
    });
  if (filters.mode)
    chips.push({
      testid: `filter-chip-mode-${filters.mode}`,
      label: `Work mode: ${filters.mode}`,
      clear: { mode: "" },
    });
  if (filters.duration)
    chips.push({
      testid: `filter-chip-duration-${filters.duration}`,
      label: `Duration: ${filters.duration}`,
      clear: { duration: "" },
    });
  if (filters.deadline !== "any")
    chips.push({
      testid: `filter-chip-deadline-${filters.deadline}`,
      label: `Deadline: ${deadlineLabel(filters.deadline)}`,
      clear: { deadline: "any" },
    });
  if (filters.posted !== "any")
    chips.push({
      testid: `filter-chip-posted-${filters.posted}`,
      label: `Posted: ${postedLabel(filters.posted)}`,
      clear: { posted: "any" },
    });
  if (filters.verified)
    chips.push({
      testid: "filter-chip-verified-true",
      label: "Verified only",
      clear: { verified: "" },
    });
  if (filters.search)
    chips.push({
      testid: `filter-chip-search-${filters.search}`,
      label: `Search: ${filters.search}`,
      clear: { q: "" },
    });

  const activeCount = chips.length;

  const moreActiveLabel = filters.department
    ? `Department: ${filters.department}`
    : filters.posted !== "any"
      ? `Posted: ${postedLabel(filters.posted)}`
      : filters.verified
        ? "Verified only"
        : "";

  const pageNumbers: number[] = (() => {
    if (totalPages <= 7)
      return Array.from({ length: Math.max(totalPages, 0) }, (_, i) => i + 1);
    const set = new Set(
      [1, totalPages, currentPage - 1, currentPage, currentPage + 1].filter(
        (n) => n >= 1 && n <= totalPages
      )
    );
    return [...set].sort((a, b) => a - b);
  })();

  const pageLinkClass = (isCurrent: boolean) =>
    cn(
      "inline-flex h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors duration-150",
      isCurrent
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-background text-foreground hover:bg-secondary"
    );

  return (
    <section className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-6 transition-opacity duration-200 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {initialTotal} internship{initialTotal !== 1 ? "s" : ""}
        </p>
        <FilterDropdown
          alignRight
          buttonLabel={`Sort: ${sortLabel(filters.sort)}`}
          options={SORT_OPTIONS}
          currentValue={filters.sort}
          filterKey="sort"
          buildUrl={buildUrl}
        />
      </div>

      <div className="relative mt-3">
        <input type="checkbox" id="mobile-filters-toggle" className="peer sr-only" aria-label="Toggle filters" />
        <label htmlFor="mobile-filters-toggle" className="md:hidden flex h-11 w-full cursor-pointer items-center justify-between rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1 text-xs font-medium text-white">
                {activeCount}
              </span>
            )}
          </span>
          <span className="filters-chevron inline-flex">
            <ChevronDown size={18} className="text-muted-foreground" aria-hidden="true" />
          </span>
        </label>
        <div className="hidden peer-checked:block md:block mt-3 md:mt-0">
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              buttonLabel={
                filters.category ? `Category: ${filters.category}` : "Category"
              }
              options={catOptions}
              currentValue={filters.category}
              filterKey="category"
              buildUrl={buildUrl}
            />
            <FilterDropdown
              buttonLabel={
                filters.location ? `Location: ${filters.location}` : "Location"
              }
              options={locOptions}
              currentValue={filters.location}
              filterKey="location"
              buildUrl={buildUrl}
            />
            <FilterDropdown
              buttonLabel={
                filters.mode ? `Work mode: ${filters.mode}` : "Work mode"
              }
              options={WORK_MODES.map((m) => ({ value: m, label: m }))}
              currentValue={filters.mode}
              filterKey="mode"
              buildUrl={buildUrl}
            />
            <FilterDropdown
              buttonLabel={filters.paid ? `Paid: ${filters.paid}` : "Paid"}
              options={PAID_STATUSES.map((p) => ({ value: p, label: p }))}
              currentValue={filters.paid}
              filterKey="paid"
              buildUrl={buildUrl}
            />
            <FilterDropdown
              buttonLabel={
                filters.duration ? `Duration: ${filters.duration}` : "Duration"
              }
              options={DURATIONS.map((d) => ({ value: d, label: d }))}
              currentValue={filters.duration}
              filterKey="duration"
              buildUrl={buildUrl}
            />
            <FilterDropdown
              buttonLabel={
                filters.deadline !== "any"
                  ? `Deadline: ${deadlineLabel(filters.deadline)}`
                  : "Deadline"
              }
              options={DEADLINE_OPTIONS}
              currentValue={filters.deadline}
              filterKey="deadline"
              buildUrl={buildUrl}
            />
            <details className="relative">
              <summary className={summaryClass}>
                {moreActiveLabel ? `More filters: ${moreActiveLabel}` : "More filters"}
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </summary>
              <div className="absolute left-0 top-full z-30 mt-2 max-h-[70vh] w-64 overflow-y-auto rounded-lg border border-border bg-card p-1 shadow-sm">
                <p className="px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground">
                  Department
                </p>
                <OptionLinks
                  options={deptOptions}
                  currentValue={filters.department}
                  filterKey="department"
                  buildUrl={buildUrl}
                />
                <p className="px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground">
                  Posted
                </p>
                <OptionLinks
                  options={POSTED_OPTIONS}
                  currentValue={filters.posted}
                  filterKey="posted"
                  buildUrl={buildUrl}
                />
                <p className="px-3 pb-1 pt-3 text-xs font-medium text-muted-foreground">
                  Verified
                </p>
                <a
                  href={buildUrl({ verified: filters.verified ? "" : "true" })}
                  data-testid="filter-verified"
                  aria-current={filters.verified ? "true" : undefined}
                  className={optionClass(!!filters.verified)}
                >
                  <span>Verified only</span>
                  {!!filters.verified && (
                    <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  )}
                </a>
              </div>
            </details>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <a
              key={chip.testid}
              href={buildUrl(chip.clear)}
              data-testid={chip.testid}
              className="inline-flex h-8 max-md:min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-sm text-foreground transition-colors duration-150 hover:bg-muted"
            >
              {chip.label}
              <X className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </a>
          ))}
          <a
            href={base}
            data-testid="filter-chip-clear-all"
            className="inline-flex h-8 max-md:min-h-11 items-center px-2 text-sm font-medium text-primary transition-colors duration-150 hover:text-primary-hover hover:underline hover:underline-offset-4"
          >
            Clear all
          </a>
        </div>
      )}

      <div className="mt-6">
        <SponsorBannerSlot position="listings" serverBanner={sponsorBanner} />
      </div>

      <h2 className="sr-only">Internships</h2>
      {ordered.length > 0 ? (
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
          {ordered.map((internship) => (
            <div key={internship.id} className="h-full">
              <InternshipCard internship={internship} />
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center py-16 text-center">
          <SearchX className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
          <p className="mt-4 text-base font-medium text-foreground">
            No internships match your filters
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your filters or search terms to see more results.
          </p>
          <a
            href={base}
            className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover"
          >
            Clear all filters
          </a>
        </div>
      )}

      {/* Plain anchors: query-only soft navigation intermittently drops commits in this Next/React combo (measured 8/16); full navigation is reliable. */}
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {currentPage > 1 ? (
            <a
              href={buildUrl({}, currentPage - 1)}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
            >
              Previous
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-muted-foreground opacity-50"
            >
              Previous
            </span>
          )}
          {pageNumbers.map((n, idx) => {
            const prev = pageNumbers[idx - 1];
            const gap = prev !== undefined && n - prev > 1;
            return (
              <span key={n} className="inline-flex items-center gap-2">
                {gap && <span className="px-1 text-muted-foreground" aria-hidden="true">&hellip;</span>}
                <a
                  href={buildUrl({}, n)}
                  data-testid={`page-${n}`}
                  aria-current={n === currentPage ? "page" : undefined}
                  className={pageLinkClass(n === currentPage)}
                >
                  {n}
                </a>
              </span>
            );
          })}
          {currentPage < totalPages ? (
            <a
              href={buildUrl({}, currentPage + 1)}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
            >
              Next
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-muted-foreground opacity-50"
            >
              Next
            </span>
          )}
        </nav>
      )}
    </section>
  );
}