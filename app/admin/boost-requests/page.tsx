"use client";

import { useState, useEffect } from "react";
import { Check, X, Clock, Shield } from "lucide-react";
import { getBoostRequests, updateBoostRequest, deleteBoostRequest } from "@/lib/actions/admin";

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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-foreground mb-8">Boost Requests</h1>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-3 font-medium">Company</th>
                <th className="text-left p-3 font-medium">Amount</th>
                <th className="text-left p-3 font-medium">Method</th>
                <th className="text-left p-3 font-medium">Transaction ID</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="text-left p-3 font-medium">Expires</th>
                <th className="text-left p-3 font-medium">Created</th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-muted/50">
                  <td className="p-3">
                    <div>
                      <p className="font-medium">{req.company_name}</p>
                      <p className="text-xs text-muted-foreground">{req.contact_email}</p>
                    </div>
                  </td>
                  <td className="p-3 font-medium">৳{req.amount.toLocaleString()}</td>
                  <td className="p-3">{req.payment_method}</td>
                  <td className="p-3 text-sm font-mono">{req.transaction_id}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        req.status === "paid" ? "bg-green-100 text-green-800" :
                        req.status === "rejected" ? "bg-red-100 text-red-800" :
                        req.status === "expired" ? "bg-gray-100 text-gray-800" : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {req.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-muted-foreground">
                    {req.featured_expires_at ? formatDate(req.featured_expires_at) : "—"}
                  </td>
                  <td className="p-3 text-sm text-muted-foreground">
                    {formatDateTime(req.created_at)}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {req.status === "pending" && (
                        <button
                          onClick={() => handleUpdateStatus(req.id, "paid")}
                          className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded hover:bg-green-200"
                        >
                          Mark Paid
                        </button>
                      )}
                      {req.status === "pending" && (
                        <button
                          onClick={() => handleUpdateStatus(req.id, "rejected")}
                          className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200"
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
          <div className="text-center py-12 text-muted-foreground">
            <Shield className="mx-auto h-8 w-8 mb-2 opacity-50" />
            <p>No boost requests yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}