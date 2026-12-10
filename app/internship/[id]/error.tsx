"use client";

import { CircleAlert } from "lucide-react";
import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-10">
      <div className="max-w-md text-center">
        <CircleAlert className="mx-auto h-10 w-10 text-slate-400" strokeWidth={1.5} />
        <h1 className="mt-4 text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">Couldn't load internship</h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">Something went wrong while loading this internship. Please try again.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-transparent px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Try again
          </button>
          <Link href="/internships" className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Browse internships
          </Link>
        </div>
      </div>
    </div>
  );
}
