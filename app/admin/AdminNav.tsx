"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const dynamic = 'force-dynamic';

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/moderate", label: "Moderation" },
  { href: "/admin/sources", label: "Sources" },
  { href: "/admin/boost-requests", label: "Boost requests" },
  { href: "/admin/sponsor-banners", label: "Sponsor banners" },
  { href: "/admin/contact-messages", label: "Messages" },
];

export default function AdminNav() {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/admin/dashboard" className="inline-flex min-h-11 shrink-0 items-center text-base font-semibold text-slate-900 dark:text-slate-100">
          InternBD Admin
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-5 whitespace-nowrap lg:flex" aria-label="Admin">
          {LINKS.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap text-sm transition-colors duration-150",
                  active
                    ? "font-medium text-primary"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="ml-auto inline-flex h-11 shrink-0 items-center justify-center rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:ml-0"
        >
          Logout
        </button>
      </div>

      <nav className="w-full overflow-x-auto border-t border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden" aria-label="Admin">
        <div className="flex w-max min-w-full gap-1 px-3 py-1.5">
          {LINKS.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-sm transition-colors duration-150",
                  active
                    ? "font-medium text-primary"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
