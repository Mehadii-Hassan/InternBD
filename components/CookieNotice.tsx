"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function CookieNotice() {
  const pathname = usePathname();
  const [accepted, setAccepted] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("internbd_cookies") !== null;
  });

  useEffect(() => {
    if (accepted) {
      const el = document.getElementById("cookie-notice");
      if (el) el.style.display = "none";
    }
  }, [accepted]);

  if (accepted) return null;

  return (
    <div
      id="cookie-notice"
      className={`fixed inset-x-3 sm:left-auto sm:right-3 sm:max-w-md z-30 bg-card border border-border rounded-xl p-3.5 shadow-sm ${pathname?.startsWith("/internship/") ? "bottom-[84px] lg:bottom-3" : "bottom-3"}`}
      role="dialog"
      aria-label="Cookie notice"
    >
      <div className="block sm:flex sm:items-center sm:gap-3">
        <p className="flex-1 text-[13px] leading-snug text-slate-600 dark:text-slate-400 sm:text-sm">
          We use cookies for bookmarks and votes.{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-4 transition-colors duration-150 hover:text-slate-900 dark:hover:text-slate-100"
          >
            Privacy Policy
          </Link>
        </p>
        <div className="mt-2.5 flex gap-2 shrink-0 sm:mt-0">
          <button
            type="button"
            onClick={() => {
              localStorage.setItem("internbd_cookies", "accepted");
              setAccepted(true);
            }}
            className="inline-flex flex-1 sm:flex-none h-11 sm:h-9 px-4 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => {
              localStorage.setItem("internbd_cookies", "declined");
              setAccepted(true);
            }}
            className="inline-flex flex-1 sm:flex-none h-11 sm:h-9 px-4 items-center justify-center rounded-lg border border-border bg-transparent text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
