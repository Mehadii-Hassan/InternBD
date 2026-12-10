"use client";

export const dynamic = 'force-dynamic';

import { getAdminStats } from "@/lib/actions/admin";
import { RemoveSampleButton } from "@/components/admin/RemoveSampleButton";
import Link from "next/link";

import { useState, useEffect } from "react";

interface StatCardProps {
  title: string;
  value: number;
  change?: string;
}

function StatCard({ title, value, change }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">{title}</p>
      <p className="mt-1 text-[24px] font-semibold leading-tight text-slate-900 dark:text-slate-100">{value}</p>
      {change && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{change}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats().then((s) => {
      setStats(s);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-1">Admin Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  const s = stats!;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mb-1">Admin Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400">Manage internships, reviews, and platform settings.</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Internships"
          value={s.total}
/>
        <StatCard
          title="Pending Review"
          value={s.pending}
change={`${s.newToday} new today`}
        />
        <StatCard
          title="Approved"
          value={s.approved}
/>
        <StatCard
          title="Removal Requests"
          value={s.removalRequests}
/>
      </div>

      {/* Remove sample data action */}
      <RemoveSampleButton total={s.total} />

      {/* Contact Messages */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1">Contact Messages</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">View and respond to contact form submissions</p>
          </div>
          <Link
            href="/admin/contact-messages"
            className="inline-flex h-10 max-md:min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            View Messages
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Posts by Category */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">Posts by Category</h3>
          <div className="space-y-3">
            {s.byCategory.map(([cat, count]: [string, number]) => (
              <div key={cat} className="flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">{cat}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Posts by Location */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">Posts by Location</h3>
          <div className="space-y-3">
            {s.byLocation.map(([loc, count]: [string, number]) => (
              <div key={loc} className="flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">{loc}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid items-start grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top Companies */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">Top Companies</h3>
          <div className="space-y-3">
            {s.topCompanies.map(([company, count]: [string, number]) => (
              <div key={company} className="flex items-center justify-between text-sm">
                <span className="min-w-0 flex-1 break-words text-slate-600 dark:text-slate-400">{company}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Scrape Runs */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">Recent Scrape Runs</h3>
          <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
            {s.scrapeRuns.map((run: any) => (
              <div key={run.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-secondary">
                <div>
                  <p className="text-sm text-slate-900 dark:text-slate-100">{run.source_name}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{new Date(run.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium">{run.status}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {run.inserted}/{run.found}
                  </p>
                </div>
              </div>
            ))}
            {s.scrapeRuns.length === 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400 text-center">No scrape runs yet</p>
            )}
          </div>
        </div>

        {/* Failing Sources */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">Failing Sources</h3>
          <div className="space-y-3">
            {s.scrapeRuns.filter((r: any) => r.errors > 0).map((run: any) => (
              <div key={run.id} className="flex items-center justify-between text-sm p-2 rounded-lg border border-border bg-secondary">
                <span className="text-xs text-red-700 dark:text-red-400">{run.source_name}</span>
                <span className="text-xs text-red-700 dark:text-red-400">{run.errors} errors</span>
              </div>
            ))}
            {s.scrapeRuns.filter((r: any) => r.errors > 0).length === 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400 text-center">No failing sources</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
