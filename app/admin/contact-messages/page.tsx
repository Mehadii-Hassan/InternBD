"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { markContactMessageRead, deleteContactMessage } from "@/lib/actions/internships";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleMarkAsRead(id: string) {
    const formData = new FormData();
    formData.append("id", id);
    const result = await markContactMessageRead(formData);
    if (result.success) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: "read" } : m)));
    } else {
      setError(result.error || "Failed to mark as read");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this message?")) return;
    const formData = new FormData();
    formData.append("id", id);
    const result = await deleteContactMessage(formData);
    if (result.success) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } else {
      setError(result.error || "Failed to delete message");
    }
  }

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
    <main>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Contact Messages</h1>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-secondary">
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Name</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Email</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Subject</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Date</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <tr key={msg.id} className="border-t border-border transition-colors duration-150 hover:bg-secondary/50">
                  <td className="p-3 font-medium text-slate-900 dark:text-slate-100">{msg.name}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-400">{msg.email}</td>
                  <td className="p-3 max-w-xs truncate">{msg.subject}</td>
                  <td className="px-4 py-3 align-top">
                    <span
                      className={`inline-flex h-6 items-center rounded-full border border-border bg-secondary px-2 text-xs font-medium ${
                        msg.status === "unread" || msg.status === "new"
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {msg.status}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-400 text-sm">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2 justify-end">
                      {(msg.status === "unread" || msg.status === "new") && (
                        <button
                          onClick={() => handleMarkAsRead(msg.id)}
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {messages.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-600 dark:text-slate-400">
            <Mail className="mx-auto mb-2 h-8 w-8 text-slate-400" strokeWidth={1.5} />
            <p>No contact messages yet.</p>
          </div>
        )}
      
    </main>
  );
}