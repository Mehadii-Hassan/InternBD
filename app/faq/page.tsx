export const dynamic = 'force-dynamic';

import { FAQClient } from "@/components/FAQClient";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function FAQPage() {
  return (
    <div className="bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-[760px] px-4 sm:px-6 lg:px-8">
        <h1 className="text-[28px] lg:text-[32px] font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-bangla mb-4">Frequently Asked Questions</h1>
        <p className="text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-400 mb-8 max-w-[720px]">
          Everything you need to know about finding internships on InternBD
        </p>

        <FAQClient />

        <div className="mt-12">
          <p className="text-slate-600 dark:text-slate-400 mb-4">Still have questions?</p>
          <Link
            href="/contact"
            className="inline-flex h-10 max-md:min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Contact Us <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}