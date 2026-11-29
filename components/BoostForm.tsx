"use client";

export const dynamic = 'force-dynamic';

import { useState } from "react";
import { createBoostRequest } from "@/lib/actions/internships";

interface BoostFormProps {
  onSuccess?: () => void;
}

export function BoostForm({ onSuccess }: BoostFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    company_name: "",
    contact_email: "",
    contact_phone: "",
    listing_url: "",
    amount: "500",
    payment_method: "bKash",
    transaction_id: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    try {
      const res = await fetch("/api/boost", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (result.error) {
        setError(result.error);
      } else {
        setFormData({
          company_name: "",
          contact_email: "",
          contact_phone: "",
          listing_url: "",
          amount: "500",
          payment_method: "bKash",
          transaction_id: "",
        });
        // Trigger success in parent
        const event = new CustomEvent("boost-success");
        window.dispatchEvent(event);
      }
    } catch {
      setError("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-card border border-border rounded-xl p-6">
      {error && (
        <div className="mb-6 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg> {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="company_name" className="text-sm font-medium text-foreground">
            Company Name *
          </label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="contact_email" className="text-sm font-medium text-foreground">
            Contact Email *
          </label>
          <input
            id="contact_email"
            name="contact_email"
            type="email"
            value={formData.contact_email}
            onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="contact_phone" className="text-sm font-medium text-foreground">
            Contact Phone
          </label>
          <input
            id="contact_phone"
            name="contact_phone"
            type="tel"
            value={formData.contact_phone}
            onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="listing_url" className="text-sm font-medium text-foreground">
            Internship Listing URL *
          </label>
          <input
            id="listing_url"
            name="listing_url"
            type="url"
            value={formData.listing_url}
            onChange={(e) => setFormData({ ...formData, listing_url: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            placeholder="https://example.com/internship"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="amount" className="text-sm font-medium text-foreground">
            Boost Amount (BDT) *
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            min="100"
            step="100"
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="payment_method" className="text-sm font-medium text-foreground">
            Payment Method *
          </label>
          <select
            id="payment_method"
            name="payment_method"
            value={formData.payment_method}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="transaction_id" className="text-sm font-medium text-foreground">
            Transaction ID / Reference *
          </label>
          <input
            id="transaction_id"
            name="transaction_id"
            type="text"
            value={formData.transaction_id}
            onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            placeholder="Enter transaction/reference number"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold text-lg hover:bg-primary/90 disabled:opacity-60 transition-colors"
      >
        {submitting ? "Submitting..." : "Submit Boost Request"}
      </button>
    </form>
  );
}