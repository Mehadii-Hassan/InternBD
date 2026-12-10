import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-10">
      <div className="max-w-md text-center">
        <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">Internship not found</h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">Sorry, this internship doesn't exist or has been removed.</p>
        <div className="mt-6 flex justify-center">
          <Link href="/internships" className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Browse all internships
          </Link>
        </div>
      </div>
    </div>
  );
}
