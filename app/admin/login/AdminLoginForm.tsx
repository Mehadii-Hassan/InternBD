"use client";

export const dynamic = 'force-dynamic';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdminLoginFormProps {
  csrfToken: string;
}

export function AdminLoginForm({ csrfToken }: AdminLoginFormProps) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("password", password);
    formData.append("csrf_token", csrfToken);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();

      if (result.success) {
        router.push("/admin/dashboard");
        router.refresh();
      } else {
        setError(result.error || "Invalid password");
      }
    } catch {
      setError("Failed to connect. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-16 w-full max-w-sm rounded-xl border border-border bg-card p-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">Admin login</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Enter the admin password to access the moderation dashboard.
      </p>

      {error && (
        <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input type="hidden" name="csrf_token" value={csrfToken} />

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-slate-900 dark:text-slate-100">Admin Password</label>
          <Input
            id="password"
            name="password"
            type="password"
            data-testid="admin-password"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button type="submit" disabled={submitting} className="h-11 w-full">
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <p className="mt-6 text-xs text-slate-600 dark:text-slate-400">
        Don't have the admin password? Contact the site administrator.
      </p>
    </div>
  );
}
