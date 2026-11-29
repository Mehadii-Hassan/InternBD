export const dynamic = 'force-dynamic';

import { FAQClient } from "@/components/FAQClient";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground text-bangla mb-6">Frequently Asked Questions</h1>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          Everything you need to know about finding internships on InternBD
        </p>

        <FAQClient />

        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">Still have questions?</p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors"
          >
            Contact Us <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}