import Link from "next/link";
import { ReportForm } from "@/components/ReportForm";

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ internship_id?: string | string[]; id?: string | string[] }>;
}) {
  const sp = (await searchParams) || {};
  const rawId = sp.internship_id ?? sp.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  if (!id) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-foreground text-bangla mb-4">Report Internship</h1>
          <p className="text-muted-foreground mb-8">
            Please provide an internship ID to report.
          </p>
          <Link href="/internships" className="text-primary hover:text-primary/90 font-medium inline-flex items-center gap-2">
            Back to Internships
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground text-bangla mb-4">Report Internship</h1>
          <p className="text-muted-foreground">
            Help us keep InternBD trustworthy by reporting suspicious listings.
          </p>
        </div>

        <ReportForm internshipId={id} />

        <div className="mt-8 text-center">
          <Link href="/internships" className="text-primary hover:text-primary/90 font-medium inline-flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Internships
          </Link>
        </div>
      </div>
    </div>
  );
}
