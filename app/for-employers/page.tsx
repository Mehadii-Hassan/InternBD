export const dynamic = 'force-dynamic';

import { BoostForm } from "@/components/BoostForm";
import Link from "next/link";

export default function ForEmployersPage() {
  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[720px]">
          <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-4">
            For Employers
          </h1>
          <p className="text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Reach thousands of students and fresh graduates across Bangladesh by featuring your internship listing.
          </p>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-10 mb-4">How boosting works</h2>
        <ol className="max-w-[760px] space-y-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          <li><span className="font-medium text-slate-600 dark:text-slate-400">1.</span> Submit a boost request for your listing using the form below.</li>
          <li><span className="font-medium text-slate-600 dark:text-slate-400">2.</span> Pay via bKash, Nagad, or bank transfer — see the payment details below.</li>
          <li><span className="font-medium text-slate-600 dark:text-slate-400">3.</span> We review the request and feature your listing if everything checks out.</li>
          <li><span className="font-medium text-slate-600 dark:text-slate-400">4.</span> Your listing appears at the top of search results with a &ldquo;Featured&rdquo; badge.</li>
        </ol>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">Instant Visibility</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Your featured listing appears at the top of search results immediately.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">Targeted Reach</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Reach students by department, location, and internship type.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">Verified Listings</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              All featured listings are manually reviewed for quality and authenticity.
            </p>
          </div>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-10 mb-4">Feature Your Internship</h2>
        <div className="max-w-[760px] rounded-xl border border-border bg-card p-5 sm:p-6">
          <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
            Boost your listing for as low as ৳500/month. Payment via bKash ({process.env.BKASH_NUMBER}), Nagad ({process.env.NAGAD_NUMBER}), or Bank Transfer.
          </p>
          <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Featured listings get priority placement and a &ldquo;Featured&rdquo; badge.
          </p>
        </div>

        <div className="mt-8 max-w-[760px]">
          <BoostForm />
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-slate-100">Have questions?</h3>
          <p className="mb-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Our team is here to help you find the best interns for your organization.
          </p>
          <Link
            href="/contact"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
