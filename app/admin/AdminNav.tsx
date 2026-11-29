"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";

export const dynamic = 'force-dynamic';

export default function AdminNav() {
  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <nav className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
      <div className="px-4 py-3 lg:px-8 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-2 text-bangla font-bold text-lg tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
            IB
          </div>
          <span className="text-inter">Admin</span>
        </Link>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/admin/dashboard" className="text-sm font-medium text-foreground/70 hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/admin/moderate" className="text-sm font-medium text-foreground/70 hover:text-primary transition-colors">
            Moderation
          </Link>
          <Link href="/admin/sources" className="text-sm font-medium text-foreground/70 hover:text-primary transition-colors">
            Sources
          </Link>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-1" /> Sign Out
          </button>
        </div>
        
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <LogOut className="w-3 h-3 mr-1" /> Sign Out
          </button>
        </div>
      </div>
    </nav>
  );
}