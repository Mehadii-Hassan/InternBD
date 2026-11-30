"use client";

import { useState } from "react";
import { Mail, Trash2, Check, Clock } from "lucide-react";
import { getContactMessages, markContactMessageRead, deleteContactMessage } from "@/lib/actions/internships";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchMessages() {
    try {
      const result = await getContactMessages();
      if (result.error) {
        setError(result.error);
      } else {
        setMessages(result.messages);
      }
    } catch (e) {
      setError("Failed to load messages");
    } finally {
      setLoading(false);
    }
  }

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
    <main className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-foreground">Contact Messages</h1>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-3 font-medium text-foreground">Name</th>
                <th className="text-left p-3 font-medium text-foreground">Email</th>
                <th className="text-left p-3 font-medium text-foreground">Subject</th>
                <th className="text-left p-3 font-medium text-foreground">Status</th>
                <th className="text-left p-3 font-medium text-foreground">Date</th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {messages.map((msg) => (
                <tr key={msg.id} className="hover:bg-muted/50">
                  <td className="p-3 font-medium text-foreground">{msg.name}</td>
                  <td className="p-3 text-muted-foreground">{msg.email}</td>
                  <td className="p-3 max-w-xs truncate">{msg.subject}</td>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        msg.status === "unread" || msg.status === "new"
                          ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300"
                          : "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                      }`}
                    >
                      {msg.status}
                    </span>
                  </td>
                  <td className="p-3 text-muted-foreground text-sm">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2 justify-end">
                      {(msg.status === "unread" || msg.status === "new") && (
                        <button
                          onClick={() => handleMarkAsRead(msg.id)}
                          className="px-2 py-1 text-xs bg-primary/10 text-primary rounded hover:bg-primary/20"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="px-2 py-1 text-xs bg-destructive/10 text-destructive rounded hover:bg-destructive/20"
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
          <div className="text-center py-12 text-muted-foreground">
            <Mail className="mx-auto h-8 w-8 mb-2 opacity-50" />
            <p>No contact messages yet.</p>
          </div>
        )}
      </div>
    </main>
  );
}