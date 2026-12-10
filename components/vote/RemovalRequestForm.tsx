"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import { Flag, Mail } from "lucide-react";
import { createRemovalRequest } from "@/lib/actions/internships";

interface RemovalRequestFormProps {
  internshipId: string;
  postUrl: string;
  className?: string;
}

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary";

export function RemovalRequestForm({ internshipId, postUrl, className }: RemovalRequestFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (submitted) {
    return (
      <div className={cn("rounded-lg border border-border bg-card p-4", className)}>
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Removal request submitted</span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          We will review your request and contact you if needed.
        </p>
      </div>
    );
  }

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);
    try {
      const result = await createRemovalRequest(formData);
      if (result.error) {
        setError(result.error);
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Failed to submit. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className={cn("rounded-lg border border-border bg-card p-4", className)}>
      {!submitted && (
        <>
          <div className="mb-3 flex items-center gap-2">
            <Flag className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold text-foreground">Report or Request Removal</h3>
          </div>
          {error && (
            <div className="mb-3 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:text-red-400">
              {error}
            </div>
          )}
          <form action={handleSubmit} className="space-y-3">
            <input type="hidden" name="internship_id" value={internshipId} />
            <input type="hidden" name="post_url" value={postUrl} />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Reason</label>
              <select name="reason" required className={inputClass}>
                <option value="">Select a reason</option>
                <option value="asked_money">Asked for money or payment</option>
                <option value="no_company_info">No company information</option>
                <option value="suspicious_contact">Suspicious contact details</option>
                <option value="expired_or_filled">Position expired or filled</option>
                <option value="duplicate">Duplicate listing</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">Your Email (optional)</label>
              <input name="requester_email" type="email" placeholder="you@example.com" className={inputClass} />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
