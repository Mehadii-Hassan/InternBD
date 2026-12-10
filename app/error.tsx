"use client";

import { useEffect } from "react";
import { CircleAlert } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-10">
      <div className="max-w-md text-center">
        <CircleAlert className="mx-auto h-10 w-10 text-slate-400" strokeWidth={1.5} />
        <h1 className="mt-4 text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">Something went wrong</h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">We encountered an unexpected error. Please try again.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-transparent px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Try again
          </button>
          <Link href="/" className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            Go home
          </Link>
        </div>
        {process.env.NODE_ENV === "development" && (
          <details className="mt-8 text-left text-sm text-slate-600 dark:text-slate-400">
            <summary className="mb-2 cursor-pointer">Error Details (Development)</summary>
            <pre className="max-h-64 overflow-auto rounded-lg border border-border bg-secondary p-4">{error.message}{error.digest && `\nDigest: ${error.digest}`}</pre>
          </details>
        )}
      </div>
    </div>
  );
}
