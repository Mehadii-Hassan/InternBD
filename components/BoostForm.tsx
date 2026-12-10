"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export function BoostForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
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

    const payload = new FormData();
    payload.append("company_name", formData.company_name);
    payload.append("company_email", formData.contact_email);
    payload.append("contact_phone", formData.contact_phone);
    payload.append("listing_url", formData.listing_url);
    payload.append("amount", formData.amount);
    payload.append("payment_method", formData.payment_method);
    payload.append("transaction_id", formData.transaction_id);

    try {
      const res = await fetch("/api/boost", {
        method: "POST",
        body: payload,
      });
      const result = await res.json();

      if (result.error) {
        setError(result.error);
      } else {
        setSubmitted(true);
        setFormData({
          company_name: "",
          contact_email: "",
          contact_phone: "",
          listing_url: "",
          amount: "500",
          payment_method: "bKash",
          transaction_id: "",
        });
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
    <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-border bg-card p-6">
      {submitted && (
        <div className="flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm text-foreground">
          <Check className="h-4 w-4 shrink-0 text-primary" />
          <span>Boost request submitted. We will review it and contact you.</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="company_name" className={labelClass}>
            Company Name *
          </label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact_email" className={labelClass}>
            Contact Email *
          </label>
          <input
            id="contact_email"
            name="contact_email"
            type="email"
            value={formData.contact_email}
            onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact_phone" className={labelClass}>
            Contact Phone
          </label>
          <input
            id="contact_phone"
            name="contact_phone"
            type="tel"
            value={formData.contact_phone}
            onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="listing_url" className={labelClass}>
            Internship Listing URL *
          </label>
          <input
            id="listing_url"
            name="listing_url"
            type="url"
            value={formData.listing_url}
            onChange={(e) => setFormData({ ...formData, listing_url: e.target.value })}
            required
            className={inputClass}
            placeholder="https://example.com/internship"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="amount" className={labelClass}>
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
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="payment_method" className={labelClass}>
            Payment Method *
          </label>
          <select
            id="payment_method"
            name="payment_method"
            value={formData.payment_method}
            onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
            required
            className={inputClass}
          >
            <option value="bKash">bKash</option>
            <option value="Nagad">Nagad</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="transaction_id" className={labelClass}>
            Transaction ID / Reference *
          </label>
          <input
            id="transaction_id"
            name="transaction_id"
            type="text"
            value={formData.transaction_id}
            onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
            required
            className={inputClass}
            placeholder="Enter transaction/reference number"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Boost Request"}
      </button>
    </form>
  );
}
