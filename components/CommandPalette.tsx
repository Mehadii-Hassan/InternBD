"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchResult {
  type: "internship" | "company" | "category" | "location" | "page";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  icon: React.ReactNode;
}

const SEARCH_RESULTS: SearchResult[] = [
  {
    type: "page",
    id: "post",
    title: "Post an Internship",
    subtitle: "Submit a new internship listing",
    href: "/post",
    icon: <Clock className="w-4 h-4" />,
  },
  {
    type: "page",
    id: "internships",
    title: "All Internships",
    subtitle: "Browse all available internships",
    href: "/internships",
    icon: <Search className="w-4 h-4" />,
  },
  {
    type: "page",
    id: "companies",
    title: "Companies",
    subtitle: "Browse companies offering internships",
    href: "/companies",
    icon: <Search className="w-4 h-4" />,
  },
  {
    type: "page",
    id: "categories",
    title: "Categories",
    subtitle: "Browse internships by category",
    href: "/categories",
    icon: <Search className="w-4 h-4" />,
  },
  {
    type: "page",
    id: "locations",
    title: "Locations",
    subtitle: "Browse internships by location",
    href: "/locations",
    icon: <Search className="w-4 h-4" />,
  },
];

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, SEARCH_RESULTS.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const result = SEARCH_RESULTS[selectedIndex];
        if (result) {
          window.location.href = result.href;
        }
        return;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const filteredResults = SEARCH_RESULTS.filter((r) =>
    r.title.toLowerCase().includes(query.toLowerCase()) ||
    r.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[10vh]"
    >
      <div className="w-full max-w-lg">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex h-12 items-center gap-2 border-b border-border px-4">
            <div className="flex w-full items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search internships, companies, categories..."
                className="flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-slate-400"
                autoFocus
              />
              <button
                onClick={() => setQuery("")}
                className="text-slate-500 transition-colors duration-150 hover:text-slate-900 dark:hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {filteredResults.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-slate-600 dark:text-slate-400">
                No results found
              </div>
            ) : (
              filteredResults.map((result, index) => (
                <button
                  key={result.id}
                  onClick={() => {
                    window.location.href = result.href;
                    onClose();
                  }}
                  className={cn(
                    "flex h-11 w-full items-center gap-3 px-4 text-left text-sm transition-colors duration-150",
                    selectedIndex === index
                      ? "bg-secondary text-foreground"
                      : "text-slate-600 dark:text-slate-400 hover:bg-secondary"
                  )}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-slate-500">
                    {result.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{result.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{result.subtitle}</div>
                  </div>
                  <div className="text-xs text-slate-500">{result.type}</div>
                </button>
              ))
            )}
          </div>
          <div className="border-t border-border px-4 py-2">
            <p className="text-xs text-slate-500">
              <span className="font-medium">Ctrl+K</span> Search • <span className="font-medium">Esc</span> Close
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
