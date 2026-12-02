export const dynamic = 'force-dynamic';

import { BoostForm } from "@/components/BoostForm";
import { AlertCircle, Building2, Play } from "lucide-react";
import Link from "next/link";

export default function ForEmployersPage() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground text-bangla mb-4">
            For Employers
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Reach thousands of students and fresh graduates across Bangladesh by featuring your internship listing.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3 mb-12">
          <div className="p-6 bg-card border border-input rounded-xl">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Play className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Instant Visibility</h3>
            <p className="text-muted-foreground">
              Your featured listing appears at the top of search results immediately.
            </p>
          </div>
          <div className="p-6 bg-card border border-input rounded-xl">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zm0 12c-1.105 0-2-.895-2-2s.895-2 2-2 2 .895 2 2-.895 2-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Targeted Reach</h3>
            <p className="text-muted-foreground">
              Reach students by department, location, and internship type.
            </p>
          </div>
          <div className="p-6 bg-card border border-input rounded-xl">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">Verified Listings</h3>
            <p className="text-muted-foreground">
              All featured listings are manually reviewed for quality and authenticity.
            </p>
          </div>
        </div>

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-primary-foreground mb-4 text-center">
            Feature Your Internship
          </h2>
          <p className="text-primary-foreground/80 text-center mb-8 max-w-2xl mx-auto">
            Boost your listing for as low as ৳500/month. Payment via bKash ({process.env.BKASH_NUMBER}), Nagad ({process.env.NAGAD_NUMBER}), or Bank Transfer.
            Featured listings get priority placement and a "Featured" badge.
          </p>
          <BoostForm />
        </div>

        <div className="bg-muted/50 rounded-xl p-8 text-center">
          <h3 className="text-xl font-semibold text-foreground mb-4">Have questions?</h3>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Our team is here to help you find the best interns for your organization.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors"
          >
            Contact Us <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}