import Link from "next/link";
import { Mail, Trash2, Check, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export const dynamic = 'force-dynamic';

export default async function ContactMessagesPage() {
  const supabase = await createClient();

  const { data: messages, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load messages:", error);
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
              {messages?.map((msg) => (
                <tr key={msg.id} className="hover:bg-muted/50">
                  <td className="p-3 font-medium text-foreground">{msg.name}</td>
                  <td className="p-3 text-muted-foreground">{msg.email}</td>
                  <td className="p-3 max-w-xs truncate">{msg.subject}</td>
                  <td className="p-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        msg.status === "unread"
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
                    <a
                      href={`/admin/contact-messages/${msg.id}`}
                      className="px-2 py-1 text-xs bg-primary/10 text-primary rounded hover:bg-primary/20"
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}