"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, Trash2, Check, Clock } from "lucide-react";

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
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/contact_messages?order=created_at.desc`, {
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""}`,
        },
      });
      const data = await res.json();
      setMessages(data || []);
    } catch (e) {
      setError("Failed to load messages");
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(id: string) {
    await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/contact_messages?id=eq.${id}`, {
      method: "PATCH",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ status: "read" }),
    });
    setMessages(messages.map(m => m.id === id ? { ...m, status: "read" } : m));
  }

  async function deleteMessage(id: string) {
    await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/contact_messages?id=eq.${id}`, {
      method: "DELETE",
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""}`,
      },
    });
    setMessages(messages.filter(m => m.id !== id));
    setSelected(new Set());
  }

  async function bulkAction(action: string) {
    const selectedArray = Array.from(selected);
    for (const id of selectedArray) {
      if (action === "markRead") {
        await markAsRead(id);
      } else if (action === "delete") {
        await deleteMessage(id);
      }
    }
    setSelected(new Set());
  }

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isSelected = (id: string) => selected.has(id);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground text-bangla">Contact Messages</h1>
            <p className="text-muted-foreground text-sm">
              {messages.length} message{messages.length !== 1 ? "s" : ""} received
            </p>
          </div>
          {selected.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{selected.size} selected</span>
              <button
                onClick={() => bulkAction("markRead")}
                className="px-3 py-1.5 rounded-md bg-green-50 text-green-600 text-sm font-medium hover:bg-green-100 transition-colors"
              >
                Mark Read
              </button>
              <button
                onClick={() => bulkAction("delete")}
                className="px-3 py-1.5 rounded-md bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors"
              >
                Delete Selected
              </button>
              <button
                onClick={() => setSelected(new Set())}
                className="px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-secondary transition-colors"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="w-8 px-3 py-3">
                  <input
                    type="checkbox"
                    className="rounded border-input"
                    onChange={() => {
                      if (selected.size === messages.length) {
                        setSelected(new Set());
                      } else {
                        setSelected(new Set(messages.map(m => m.id)));
                      }
                    }}
                    checked={selected.size === messages.length && messages.length > 0}
                  />
                </th>
                <th className="px-3 py-3">From</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">Subject</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Received</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <tr key={msg.id} className="border-b border-border/50 hover:bg-secondary/50">
                  <td className="py-3">
                    <input
                      type="checkbox"
                      className="rounded border-input"
                      checked={isSelected(msg.id)}
                      onChange={() => toggleSelect(msg.id)}
                    />
                  </td>
                  <td className="py-3 text-sm font-medium text-foreground">{msg.name}</td>
                  <td className="py-3 text-sm text-muted-foreground">{msg.email}</td>
                  <td className="py-3 text-sm text-foreground line-clamp-1">{msg.subject}</td>
                  <td className="py-3 text-sm">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      msg.status === "read"
                        ? "bg-green-50 text-green-600 dark:text-green-400"
                        : "bg-amber-50 text-amber-600 dark:text-amber-400"
                    }`}>
                      {msg.status}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {!isSelected(msg.id) && (
                        <button
                          onClick={() => markAsRead(msg.id)}
                          className="px-2 py-1 rounded bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100 transition-colors"
                          title="Mark as read"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteMessage(msg.id)}
                        className="px-2 py-1 rounded bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
