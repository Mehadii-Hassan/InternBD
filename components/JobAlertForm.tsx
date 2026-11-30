"use client";

import { useState } from "react";
import { Mail, X, Check, Loader2, AlertCircle, Trash2 } from "lucide-react";
import { subscribeToJobAlerts, unsubscribeFromJobAlerts } from "@/lib/actions/internships-public";

interface JobAlertFormProps {
  onSuccess?: () => void;
}

export function JobAlertForm({ onSuccess }: JobAlertFormProps) {
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const CATEGORIES = [
    "Software Engineering",
    "Data Science / AI",
    "Marketing",
    "Design",
    "Finance / Accounting",
    "Human Resources",
    "Operations",
    "Sales / Business Development",
    "Content / Writing",
    "Customer Support",
    "Other",
  ];

  const LOCATIONS = [
    "Dhaka",
    "Chittagong",
    "Sylhet",
    "Rajshahi",
    "Khulna",
    "Barisal",
    "Rangpur",
    "Mymensingh",
    "Remote",
  ];

  function toggleCategory(cat: string) {
    setCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  }

  function toggleLocation(loc: string) {
    setLocations((prev) => (prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    setSuccessMessage(null);

    try {
      const result = await subscribeToJobAlerts({
        email,
        categories,
        locations,
      });

      if (result.error) {
        setStatus("error");
        setError(result.error);
      } else {
        setStatus("success");
        setSuccessMessage(result.message || "Successfully subscribed! Please check your email to confirm.");
        setEmail("");
        setCategories([]);
        setLocations([]);
        onSuccess?.();
      }
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="bg-card border border-input rounded-xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-6 h-6 text-primary">🔔</span>
        <h3 className="text-lg font-semibold text-foreground">Job Alerts</h3>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Get daily email updates with new internships matching your preferences.
      </p>

      {status === "success" && (
        <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200/50 dark:border-green-900/30 rounded-lg">
          <div className="flex items-center gap-2 text-green-800 dark:text-green-300">
            <Check className="w-5 h-5" />
            <span className="font-medium">{successMessage}</span>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200/50 dark:border-red-900/30 rounded-lg">
          <div className="flex items-center gap-2 text-red-800 dark:text-red-300">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      {status !== "success" && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
              Email Address *
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Categories (optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    categories.includes(cat)
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-secondary text-foreground/80"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Locations (optional)
            </label>
            <div className="flex flex-wrap gap-2">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => toggleLocation(loc)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    locations.includes(loc)
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-secondary text-foreground/80"
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "loading" ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Subscribing...
              </span>
            ) : (
              "Subscribe"
            )}
          </button>
        </form>
      )}
    </div>
  );
}