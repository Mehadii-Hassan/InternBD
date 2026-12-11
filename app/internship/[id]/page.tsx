import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, BadgeCheck, Mail } from "lucide-react";
import { getPublicInternshipById, getPublicRelatedInternships, getActiveSponsorBanners } from "@/lib/actions/internships-public";
import { FakeReportWidget } from "@/components/FakeReportWidget";
import { ShareButtons } from "@/components/ShareButtons";
import { BookmarkButton } from "@/components/BookmarkButton";
import { TrackInternshipView } from "@/components/TrackInternshipView";
import { JobPostingJsonLd, BreadcrumbJsonLd } from "@/components/JsonLd";
import { SponsorBannerSlot } from "@/components/SponsorBannerSlot";
import { VoteWidget } from "@/components/vote/VoteWidget";
import { InternshipCardV2 } from "@/components/InternshipCardV2";

function sanitizeHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">");
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const { internship, error } = await getPublicInternshipById(resolvedParams.id);
  if (error || !internship) {
    return { title: "Internship Not Found | InternBD" };
  }
  const shareTitle = `${internship.title} at ${internship.company_name}`;
  const shareDescription = internship.description.slice(0, 160);
  return {
    title: `${shareTitle} | InternBD`,
    description: shareDescription,
    alternates: { canonical: `/internship/${resolvedParams.id}` },
    openGraph: {
      title: shareTitle,
      description: internship.description,
      type: "website",
      url: `/internship/${resolvedParams.id}`,
      siteName: "InternBD",
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: shareDescription,
    },
  };
}

export default async function InternshipDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { internship, error } = await getPublicInternshipById(resolvedParams.id);

  if (error || !internship) {
    notFound();
  }

  const applyUrl = internship.apply_link || (internship.apply_email ? `mailto:${internship.apply_email}` : "");
  const isEmail = !!internship.apply_email && !internship.apply_link;
  const verbatimEmail = internship.company_email || "";
  const hasNoApply = !applyUrl;
  const descriptionLen = (internship.description || "").trim().length;
  const limitedDetails = descriptionLen > 0 && descriptionLen < 120;

  const relatedAll = await getPublicRelatedInternships(internship.category, internship.location, resolvedParams.id, 4);
  const related = relatedAll.slice(0, 3);
  const sponsorResult = await getActiveSponsorBanners("detail");
  const detailSponsorBanner = sponsorResult.banner ?? null;

  const deadlineDate = new Date(internship.deadline);
  const now = new Date();
  const daysLeft = Math.ceil(
    (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  const isExpired = daysLeft <= 0;

  const totalVotes = internship.real_votes + internship.fake_votes;
  const fakeShare = totalVotes > 0 ? internship.fake_votes / totalVotes : 0;
  const isLikelyFake = totalVotes >= 5 && fakeShare >= 0.6;
  const isVerified = internship.is_verified;

  const stipendText = internship.is_paid === "Paid" ? internship.stipend : "Unpaid";
  const deadlineClass = isExpired
    ? "text-muted-foreground"
    : daysLeft <= 3
    ? "text-red-600 dark:text-red-400"
    : daysLeft <= 7
    ? "text-amber-700 dark:text-amber-400"
    : "text-foreground";

  const initials = internship.company_name
    .split(" ")
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://internbd.com");
  const shareUrl = `${siteUrl}/internship/${internship.id}`;
  const deadlineDateParsed = new Date(internship.deadline);
  const deadlineFormatted = Number.isNaN(deadlineDateParsed.getTime())
    ? internship.deadline
    : deadlineDateParsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-0">
      <a href="#content" className="skip-link">Skip to content</a>

      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="inline-flex min-h-11 items-center max-lg:py-2 lg:min-h-0 lg:py-0 transition-colors duration-150 hover:text-foreground">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/internships" className="inline-flex min-h-11 items-center max-lg:py-2 lg:min-h-0 lg:py-0 transition-colors duration-150 hover:text-foreground">Internships</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="max-w-[420px] truncate font-medium text-foreground">
              {internship.title}
            </li>
          </ol>
        </nav>

        <div className="mt-6">
          {internship.is_sample && (
            <span className="mb-3 inline-block rounded border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
              Sample
            </span>
          )}
          <h1 id="content" className="text-[32px] font-semibold leading-tight text-foreground">
            {internship.title}
          </h1>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-medium text-muted-foreground">
              {initials}
            </div>
            <span className="text-base text-muted-foreground">{internship.company_name}</span>
            {isVerified && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-slate-400">
                <BadgeCheck className="h-4 w-4 text-slate-500 dark:text-slate-400" /> Verified
              </span>
            )}
          </div>
        </div>

        <div className="mt-6">
          <SponsorBannerSlot position="detail" serverBanner={detailSponsorBanner} />
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="min-w-0 max-w-[720px]">
            {isLikelyFake && !isVerified && (
              <div className="mb-8 rounded-lg border border-red-200 p-4 dark:border-red-900">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">Community flagged as potentially fake</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      This listing has received multiple "fake" votes from the community. Please verify before applying.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <section>
              <h2 className="mb-3 text-xl font-semibold text-foreground">Description</h2>
              <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
                {internship.description.split("\n").map((para, i) => (
                  <p key={i} dangerouslySetInnerHTML={{ __html: sanitizeHtml(para) }} />
                ))}
              </div>
              {limitedDetails && (
                <p className="mt-3 text-sm text-muted-foreground">
                  This listing has limited details.
                </p>
              )}
            </section>

            {internship.requirements.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-xl font-semibold text-foreground">Requirements</h2>
              <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground marker:text-muted-foreground">
                {internship.requirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </section>
            )}

            {internship.responsibilities.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-3 text-xl font-semibold text-foreground">Responsibilities</h2>
              <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground marker:text-muted-foreground">
                {internship.responsibilities.map((resp, i) => (
                  <li key={i}>{resp}</li>
                ))}
              </ul>
            </section>
            )}

            <section className="mt-10">
              <h2 className="mb-3 text-xl font-semibold text-foreground">How to Apply</h2>
              <div className="text-base leading-relaxed text-muted-foreground">
                <p>
                  {internship.how_to_apply ||
                    (isEmail
                      ? "Apply by email using the address below."
                      : "Apply on the company website using the button on this page.")}
                </p>
                {hasNoApply && (
                  <div className="mt-4 rounded-lg border border-border p-4">
                    <div className="flex items-start gap-2">
                      <Mail className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">How to apply</h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          This listing didn&apos;t include an application link. Check the company&apos;s own website or career page, or email them directly.
                        </p>
                        {verbatimEmail && (
                          <p className="mt-2 flex items-center gap-1.5 text-sm">
                            <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            <a href={`mailto:${verbatimEmail}`} className="inline-flex max-w-full max-md:min-h-11 items-center break-all text-primary transition-colors duration-150 hover:underline">{verbatimEmail}</a>
                          </p>
                        )}
                        <p className="mt-3 text-sm">
                          <Link href={`/report?internship_id=${internship.id}`} className="inline-flex max-md:min-h-11 items-center text-muted-foreground transition-colors duration-150 hover:text-foreground hover:underline">Report if this looks wrong</Link>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {internship.apply_email && (
                  <p className="mt-2">
                    <a
                      href={`mailto:${internship.apply_email}`}
                      className="inline-flex max-w-full max-md:min-h-11 items-center text-primary transition-colors duration-150 hover:underline"
                    >
                      {internship.apply_email}
                    </a>
                  </p>
                )}
                {internship.apply_link && (
                  <p className="mt-2 break-all">
                    <a
                      href={internship.apply_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-full max-md:min-h-11 items-center text-primary transition-colors duration-150 hover:underline"
                    >
                      {internship.apply_link}
                    </a>
                  </p>
                )}
              </div>
            </section>

            {internship.source_name && (
              <div className="mt-10 border-t border-border pt-4 text-sm text-muted-foreground">
                <p>
                  Source:{" "}
                  <a
                    href={internship.source_url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-md:min-h-11 items-center font-medium text-primary transition-colors duration-150 hover:underline"
                  >
                    {internship.source_name}
                  </a>
                </p>
              </div>
            )}

            <section className="mt-10">
              <VoteWidget
                internshipId={internship.id}
                currentRealVotes={internship.real_votes}
                currentFakeVotes={internship.fake_votes}
              />
              <div className="mt-3">
                <FakeReportWidget internshipId={internship.id} />
              </div>
            </section>
          </div>

          <aside className="space-y-4 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-24">
            <dl className="space-y-3 border-b border-border pb-4">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Stipend</dt>
                <dd className="text-base font-medium text-foreground">{stipendText}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Deadline</dt>
                <dd className={`text-base font-medium ${deadlineClass}`}>
                  {isExpired ? "Expired" : internship.deadline}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Location</dt>
                <dd className="text-base font-medium text-foreground">{internship.location}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Work mode</dt>
                <dd className="text-base font-medium text-foreground">{internship.work_mode}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Duration</dt>
                <dd className="text-base font-medium text-foreground">{internship.duration}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-muted-foreground">Category</dt>
                <dd className="text-base font-medium text-foreground">{internship.category}</dd>
              </div>
            </dl>

            {applyUrl ? (
              <a
                href={applyUrl}
                target={isEmail ? undefined : "_blank"}
                rel={isEmail ? undefined : "noopener noreferrer"}
                className="flex h-11 items-center justify-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
              >
                {isEmail ? "Apply via email" : "Apply on company website"}
              </a>
            ) : (
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">No application link</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Check the company&apos;s website or career page, or use the How to Apply details above.
                    </p>
                    {verbatimEmail && (
                      <p className="mt-2 text-sm">
                        <a href={`mailto:${verbatimEmail}`} className="inline-flex max-md:min-h-11 items-center break-all text-primary transition-colors duration-150 hover:underline">{verbatimEmail}</a>
                      </p>
                    )}
                    <p className="mt-3 text-sm">
                      <Link href={`/report?internship_id=${internship.id}`} className="inline-flex max-md:min-h-11 items-center text-muted-foreground transition-colors duration-150 hover:text-foreground hover:underline">Report if this looks wrong</Link>
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 rounded-lg border border-border px-2">
              <BookmarkButton internshipId={internship.id} className="flex h-11 w-11 shrink-0 items-center justify-center" />
              <span className="text-sm font-medium text-foreground">Save internship</span>
            </div>

            <ShareButtons
              url={shareUrl}
              title={internship.title}
              company={internship.company_name}
              location={internship.location}
              deadline={deadlineFormatted}
            />
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-semibold text-foreground">Related internships</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel) => (
                <InternshipCardV2 key={rel.id} internship={rel} />
              ))}
            </div>
          </section>
        )}

        <JobPostingJsonLd
          title={internship.title}
          companyName={internship.company_name}
          location={internship.location}
          description={internship.description}
          datePosted={internship.created_at}
          validThrough={internship.deadline}
          employmentType="INTERN"
          baseSalary={internship.stipend && internship.stipend !== "Negotiable" ? {
            value: parseFloat(internship.stipend.replace(/[^\d.]/g, "")),
            unitText: "MONTH",
            currency: "BDT",
          } : undefined}
          hiringOrganization={{
            name: internship.company_name,
            logo: `https://internbd.com/logo.png`,
            sameAs: [`https://internbd.com/company/${internship.company_name.toLowerCase().replace(/\s+/g, "-")}`],
          }}
          jobLocation={{
            address: {
              addressLocality: internship.location,
              addressCountry: "BD",
            },
          }}
          identifier={{
            name: "InternBD",
            value: internship.id,
          }}
        />
        <BreadcrumbJsonLd
          items={[
            { name: "Home", url: "https://internbd.com" },
            { name: "Internships", url: "https://internbd.com/internships" },
            { name: internship.title, url: `https://internbd.com/internship/${internship.id}` },
          ]}
        />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          {applyUrl ? (
            <a
              href={applyUrl}
              target={isEmail ? undefined : "_blank"}
              rel={isEmail ? undefined : "noopener noreferrer"}
              className="flex h-11 flex-1 items-center justify-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
            >
              Apply now
            </a>
          ) : (
            <span className="flex h-11 flex-1 items-center justify-center rounded-lg border border-border px-4 text-xs text-muted-foreground">
              <Link href={`/report?internship_id=${internship.id}`} className="inline-flex items-center gap-1.5 hover:text-foreground hover:underline max-md:min-h-full">
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                No link &middot; {verbatimEmail ? "Email included" : "Report if wrong"} 
              </Link>
            </span>
          )}
          <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-border">
            <BookmarkButton internshipId={internship.id} />
          </span>
        </div>
      </div>

      <TrackInternshipView internshipId={internship.id} />
    </div>
  );
}
