"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { getPendingInternships, moderateInternship } from "@/lib/actions/admin";
import { Shield, X, Trash2, Check, ChevronRight } from "lucide-react";
import Link from "next/link";

interface PendingInternship {
  id: string;
  title: string;
  company_name: string;
  location: string;
  category: string;
  department: string | null;
  work_mode: string;
  is_paid: string;
  stipend: string | null;
  deadline: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  apply_link: string | null;
  apply_email: string | null;
  source: string;
  source_name: string;
  created_at: string;
}

export default function ModerationPage() {
  const [internships, setInternships] = useState<PendingInternship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadPending();
  }, []);

  async function loadPending() {
    setLoading(true);
    try {
      const result = await getPendingInternships();
      if (result.error) {
        setError(result.error);
      } else {
        setInternships(result.internships);
      }
    } catch {
      setError("Failed to load pending internships");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(id: string, action: string) {
    const formData = new FormData();
    formData.append("internship_id", id);
    formData.append("action", action);

    try {
      const result = await moderateInternship(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setInternships(internships.filter((i) => i.id !== id));
        setSelected((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    } catch {
      setError("Action failed. Try again.");
    }
  }

  async function bulkAction(action: string) {
    const selectedArray = Array.from(selected);
    for (const id of selectedArray) {
      await handleAction(id, action);
    }
    setSelected(new Set());
  }

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isSelected = (id: string) => selected.has(id);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 dark:border-slate-700 dark:border-t-slate-300"></div>
      </div>
    );
  }

  if (internships.length === 0) {
    return (
      <div className="py-12">
        <div className="mx-auto max-w-md text-center">
          <Shield className="mx-auto mb-4 h-10 w-10 text-slate-400" strokeWidth={1.5} />
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">All Caught Up</h2>
          <p className="text-slate-600 dark:text-slate-400">No pending internships to review.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 text-bangla">Moderation Queue</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              {internships.length} pending internship{internships.length !== 1 ? "s" : ""} awaiting review
            </p>
          </div>
          {selected.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600 dark:text-slate-400">{selected.size} selected</span>
              <button
                onClick={() => bulkAction("approve")}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Approve Selected
              </button>
              <button
                onClick={() => bulkAction("reject")}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Reject Selected
              </button>
              <button
                onClick={() => setSelected(new Set())}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors duration-150 hover:bg-secondary hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-secondary">
              <tr className="text-slate-600 dark:text-slate-400">
                <th className="w-8 px-4 py-3">
                  <input
                    type="checkbox"
                    className="rounded border-border"
                    onChange={() => {
                      if (selected.size === internships.length) {
                        setSelected(new Set());
                      } else {
                        setSelected(new Set(internships.map((i) => i.id)));
                      }
                    }}
                    checked={selected.size === internships.length && internships.length > 0}
                  />
                </th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400 hidden sm:table-cell">Company</th>
                <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400 hidden sm:table-cell">Location</th>
                <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400 hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400 hidden sm:table-cell">Paid</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {internships.map((job) => (
                <tr key={job.id} className="border-t border-border transition-colors duration-150 hover:bg-secondary/50">
                  <td className="px-4 py-3 align-top">
                    <input
                      type="checkbox"
                      className="rounded border-border"
                      checked={isSelected(job.id)}
                      onChange={() => toggleSelect(job.id)}
                    />
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{job.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {job.description.slice(0, 80)}...
                    </div>
                  </td>
                  <td className="py-3 text-slate-600 dark:text-slate-400">{job.company_name}</td>
                  <td className="hidden px-4 py-3 align-top text-xs text-slate-600 dark:text-slate-400 sm:table-cell">
                    {job.location}
                  </td>
                  <td className="hidden px-4 py-3 align-top text-xs text-slate-600 dark:text-slate-400 sm:table-cell">
                    {job.category}
                  </td>
                  <td className="hidden px-4 py-3 align-top text-xs text-slate-600 dark:text-slate-400 sm:table-cell">
                    {job.is_paid}
                  </td>
                  <td className="px-4 py-3 align-top text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleAction(job.id, "approve")}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        title="Approve"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleAction(job.id, "reject")}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        title="Reject"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleAction(job.id, "delete")}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                      <Link
                        href={`/internship/${job.id}`}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-slate-900 dark:text-slate-100 transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        title="Preview"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    
  );
}
