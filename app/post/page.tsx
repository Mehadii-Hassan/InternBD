export const dynamic = 'force-dynamic';

import { PostForm } from "@/components/PostForm";
import { Building2, Mail, ArrowRight, Play } from "lucide-react";
import Link from "next/link";

export default function PostPage() {
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground text-bangla mb-4">
            Post a Free Internship
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Share your internship opportunity with thousands of students and fresh graduates across Bangladesh. Completely free, no hidden fees.
          </p>
        </div>

        <PostForm />

        <div className="mt-12 pt-8 border-t">
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">Why Post on InternBD?</h3>
          <div className="grid gap-4 sm:grid-cols-3 mt-8">
            <div className="p-6 bg-card border border-input rounded-xl text-center">
              <Play className="w-10 h-10 text-primary mx-auto mb-3" />
              <h4 className="font-semibold text-foreground mb-2">Free Forever</h4>
              <p className="text-muted-foreground text-sm">No fees, no hidden charges, no premium tiers.</p>
            </div>
            <div className="p-6 bg-card border border-input rounded-xl text-center">
              <svg className="w-10 h-10 text-primary mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM1.12 1.12l.01.01z" />
              </svg>
              <h4 className="font-semibold text-foreground mb-2 mt-3">Massive Reach</h4>
              <p className="text-muted-foreground text-sm">Thousands of students and fresh graduates across Bangladesh.</p>
            </div>
            <div className="p-6 bg-card border border-input rounded-xl text-center">
              <svg className="w-10 h-10 text-primary mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h4 className="font-semibold text-foreground mb-2 mt-3">Verified & Trusted</h4>
              <p className="text-muted-foreground text-sm">Admin-reviewed listings with community verification.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t">
          <h3 className="text-lg font-semibold text-foreground mb-4 text-center">Ready to find your next intern?</h3>
          <Link
            href="/post"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors mx-auto block w-fit"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Post an Internship Now
          </Link>
        </div>
      </div>
    </div>
  );
}