"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Mail, Trash2, Check, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied";
  created_at: string;
}

export function ContactMessagesClient() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  async function fetchMessages() {
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setMessages(data || []);
    } catch (e) {
      setError("Failed to load messages");
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(id: string) {
    await supabase.from("contact_messages").update({ status: "read" }).eq("id", id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: "read" } : m)));
  }

  async function deleteMessage(id: string) {
    await supabase.from("contact_messages").delete().eq("id", id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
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
        <X className="mx-auto h-8 w-8 mb-2" />
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left p-3 font-medium">From</th>
            <th className="text-left p-3 font-medium">Subject</th>
            <th className="text-left p-3 font-medium">Status</th>
            <th className="text-left p-3 font-medium">Date</th>
            <th className="text-right p-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((msg) => (
            <tr key={msg.id} className="border-b border-border/50 hover:bg-accent/50">
              <td className="p-3">
                <div>
                  <p className="font-medium">{msg.name}</p>
                  <p className="text-xs text-muted-foreground">{msg.email}</p>
                </div>
              </td>
              <td className="p-3 max-w-xs truncate">{msg.subject}</td>
              <td className="p-3">
                <span
                  className={cn(
                    "px-2 py-0.5 text-xs rounded-full",
                    msg.status === "unread" && "bg-primary/10 text-primary",
                    msg.status === "read" && "bg-green/10 text-green",
                    msg.status === "replied" && "bg-blue/10 text-blue"
                  )}
                >
                  {msg.status}
                </span>
              </td>
              <td className="p-3 text-muted-foreground">
                {new Date(msg.created_at).toLocaleDateString()}
              </td>
              <td className="p-3">
                <div className="flex items-center gap-2 justify-end">
                  {msg.status === "unread" && (
                    <button
                      onClick={() => markAsRead(msg.id)}
                      className="px-2 py-1 text-xs bg-primary/10 text-primary rounded hover:bg-primary/20"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => deleteMessage(msg.id)}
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
      {messages.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Mail className="mx-auto h-8 w-8 mb-2 opacity-50" />
          <p>No contact messages yet.</p>
        </div>
      )}
    </div>
  );
}