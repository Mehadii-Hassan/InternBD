"use client";

export const dynamic = 'force-dynamic';

import { createRemovalRequest } from "@/lib/actions/internships";
import { useState } from "react";
import { useParams } from "next/navigation";
import { Flag, X } from "lucide-react";

interface ReportFormProps {
  internshipId: string;
}

export function ReportForm({ internshipId }: ReportFormProps) {
  const [submitting, setSubmitting] = useState(false);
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
        alert("Report submitted successfully. Thank you for helping keep InternBD trustworthy!");
      }
    } catch {
      setError("Failed to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-card border border-input rounded-xl p-6 max-w-xl mx-auto">
      <h3 className="text-lg font-semibold text-foreground mb-4">Report Internship</h3>
      <p className="text-muted-foreground mb-6">
        Help us keep InternBD trustworthy by reporting suspicious listings.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {error}
        </div>
      )}

      <form className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Reason *</label>
          <select
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="fake">Fake / Misleading</option>
            <option value="expired">Expired / Already Filled</option>
            <option value="spam">Spam / Irrelevant</option>
            <option value="discriminatory">Discriminatory</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Additional Details</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none resize-y"
            placeholder="Provide any additional context or evidence..."
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-destructive text-destructive-foreground px-6 py-3 rounded-lg font-semibold text-lg hover:bg-destructive/90 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
        >
          {submitting ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
}