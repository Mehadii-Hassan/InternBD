"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

interface ReportFormProps {
  internshipId: string;
}

export function ReportForm({ internshipId }: ReportFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    reason: "fake",
    description: "",
  });

  async function handleSubmit(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const submitData = new FormData();
    submitData.append("internship_id", internshipId);
    submitData.append("reason", formData.reason);
    submitData.append("description", formData.description);

    try {
      const res = await fetch("/api/report", {
        method: "POST",
        body: submitData,
      });
      const result = await res.json();

      if (result.error) {
        setError(result.error);
      } else {
        setFormData({ reason: "fake", description: "" });
        setSubmitted(true);
      }
    } catch {
      setError("Failed to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-6">
      <h3 className="text-lg font-semibold text-foreground">Report Internship</h3>
      <p className="mt-2 text-base text-muted-foreground">
        Help us keep InternBD trustworthy by reporting suspicious listings.
      </p>

      {submitted && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-foreground">
          <Check className="h-4 w-4 shrink-0 text-primary" />
          <span>Report submitted successfully. Thank you for helping keep InternBD trustworthy!</span>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:text-red-400">
          {error}
        </div>
      )}

      {!submitted && (
        <form className="mt-6 space-y-4">
          <div>
            <label htmlFor="reason" className={labelClass}>
              Reason *
            </label>
            <select
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
              className={inputClass}
            >
              <option value="fake">Fake / Misleading</option>
              <option value="expired">Expired / Already Filled</option>
              <option value="spam">Spam / Irrelevant</option>
              <option value="discriminatory">Discriminatory</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              Additional Details
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary"
              placeholder="Provide any additional context or evidence..."
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      )}
    </div>
  );
}
