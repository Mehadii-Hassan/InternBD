"use client";

import React from "react";
import { removeAllSampleData } from "@/lib/actions/internships";
import { Trash2 } from "lucide-react";

export function RemoveSampleButton({ total }: { total: number }) {
  const [removing, setRemoving] = React.useState(false);
  const [confirmRemove, setConfirmRemove] = React.useState(false);

  async function handleRemoveSample() {
    setRemoving(true);
    try {
      const result = await removeAllSampleData();
      if (result.error) {
        alert("Error: " + result.error);
      } else {
        setConfirmRemove(false);
        window.location.reload();
      }
    } catch {
      alert("Failed to remove sample data");
    } finally {
      setRemoving(false);
    }
  }

  if (total === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-3 mb-3">
        <Trash2 className="h-5 w-5 text-slate-500" />
        <span className="font-medium text-slate-900 dark:text-slate-100">Remove Sample Data</span>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        Permanently delete all sample internships (is_sample = true). This cannot be undone.
      </p>
      {!confirmRemove ? (
        <button
          onClick={() => setConfirmRemove(true)}
          className="inline-flex h-10 max-md:min-h-11 items-center justify-center rounded-lg border border-border bg-transparent px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Yes, remove all sample data
        </button>
      ) : (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleRemoveSample}
            disabled={removing}
            className="inline-flex h-10 max-md:min-h-11 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-destructive/90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {removing ? "Removing..." : "Confirm Delete"}
          </button>
          <button
            onClick={() => setConfirmRemove(false)}
            className="inline-flex h-10 max-md:min-h-11 items-center justify-center rounded-lg border border-border bg-transparent px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
