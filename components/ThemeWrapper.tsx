"use client";

import * as React from 'react';
import { useState, useEffect } from 'react';
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CookieNotice } from "@/components/CookieNotice";
import { AdSlot } from "@/components/AdSlot";
import { CommandPalette } from "@/components/CommandPalette";
import { Sun, Moon } from "lucide-react";

export default function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [pathname, setPathname] = useState<string>("");
  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);
  const isAdminRoute = pathname.startsWith("/admin");
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement;
        if (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA" && !(target as HTMLElement).isContentEditable) {
          e.preventDefault();
          setCommandPaletteOpen(true);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="internbd-theme">
      {!isAdminRoute && <Navbar />}
      {!isAdminRoute && (
        <button
          data-testid="theme-toggle"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="fixed top-4 right-4 z-50 p-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
        >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      )}
      <AdSlot />
      <main>{children}</main>
      <Footer />
      <CookieNotice />
      <AdSlot />
      {commandPaletteOpen && (
        <CommandPalette onClose={() => setCommandPaletteOpen(false)} />
      )}
    </NextThemesProvider>
  );
}
