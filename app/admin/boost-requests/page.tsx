"use client";

import { useState, useEffect } from "react";
import { Shield } from "lucide-react";
import { getBoostRequests, updateBoostRequest } from "@/lib/actions/admin";

interface BoostRequest {
  id: string;
  company_name: string;
  contact_email: string;
  contact_phone: string | null;
  listing_url: string;
  amount: number;
  payment_method: string;
  transaction_id: string;
  status: "pending" | "paid" | "rejected" | "expired";
  featured_expires_at: string | null;
  created_at: string;
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function BoostRequestsPage() {
  const [requests, setRequests] = useState<BoostRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchRequests() {
    try {
      const result = await getBoostRequests();
      if (result.error) {
        setError(result.error);
      } else {
        setRequests(result.requests || []);
      }
    } catch {
      setError("Failed to load boost requests");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(id: string, status: "paid" | "rejected") {
    const formData = new FormData();
    formData.append("id", id);
    formData.append("status", status);
    
    const result = await updateBoostRequest(formData);
    if (result.success) {
      fetchRequests();
    } else {
      setError(result.error || "Failed to update status");
    }
  }

  useEffect(() => {
    fetchRequests();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 dark:border-slate-700 dark:border-t-slate-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center text-sm text-red-700 dark:text-red-400">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-8">Boost Requests</h1>

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-secondary">
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Company</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Amount</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Method</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Transaction ID</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Expires</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Created</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id} className="border-t border-border transition-colors duration-150 hover:bg-secondary/50">
                  <td className="px-4 py-3 align-top">
                    <div>
                      <p className="font-medium">{req.company_name}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{req.contact_email}</p>
                    </div>
                  </td>
                  <td className="p-3 font-medium">৳{req.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 align-top">{req.payment_method}</td>
                  <td className="p-3 text-sm font-mono">{req.transaction_id}</td>
                  <td className="px-4 py-3 align-top">
                    <span
                      className={`inline-flex h-6 items-center rounded-full border border-border bg-secondary px-2 text-xs font-medium ${
                        req.status === "rejected" ? "text-red-700 dark:text-red-400" :
                        req.status === "pending" ? "text-amber-700 dark:text-amber-400" : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-slate-600 dark:text-slate-400">
                    {req.featured_expires_at ? formatDate(req.featured_expires_at) : "—"}
                  </td>
                  <td className="p-3 text-sm text-slate-600 dark:text-slate-400">
                    {formatDateTime(req.created_at)}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2">
                      {req.status === "pending" && (
                        <button
                          onClick={() => handleUpdateStatus(req.id, "paid")}
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          Mark Paid
                        </button>
                      )}
                      {req.status === "pending" && (
                        <button
                          onClick={() => handleUpdateStatus(req.id, "rejected")}
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {requests.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-600 dark:text-slate-400">
            <Shield className="mx-auto mb-2 h-8 w-8 text-slate-400" strokeWidth={1.5} />
            <p>No boost requests yet.</p>
          </div>
        )}
      </div>
    
  );
}