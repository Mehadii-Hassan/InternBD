"use client";

export const dynamic = 'force-dynamic';

import { useState } from "react";
import { toggleCompanyTrust } from "@/lib/actions/admin";
import { Shield, Plus } from "lucide-react";

interface ScrapeSource {
  id: string;
  name: string;
  url: string;
  type: string;
  is_active: boolean;
  is_trusted: boolean;
  created_at: string;
}

const MOCK_SOURCES: ScrapeSource[] = [
  { id: "1", name: "Commure Bangladesh", url: "https://jobs.ashbyhq.com/commure", type: "ashby_html", is_active: true, is_trusted: true, created_at: "2026-11-20" },
  { id: "2", name: "Field Nation (Lever)", url: "https://jobs.lever.co/fieldnation", type: "ats_json", is_active: true, is_trusted: true, created_at: "2026-11-20" },
  { id: "3", name: "RWS TrainAI (Lever)", url: "https://jobs.lever.co/rws", type: "ats_json", is_active: true, is_trusted: true, created_at: "2026-11-20" },
  { id: "4", name: "Bangladesh Software Solution", url: "https://bssoln.com/careers", type: "html", is_active: true, is_trusted: true, created_at: "2026-11-20" },
];

export default function SourcesPage() {
  const [sources, setSources] = useState<ScrapeSource[]>(MOCK_SOURCES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newSource, setNewSource] = useState({ name: "", url: "", type: "html", is_trusted: false });

  async function handleToggleTrust(slug: string, current: boolean) {
    const formData = new FormData();
    formData.append("company_slug", slug);
    formData.append("is_trusted", String(!current));

    try {
      const result = await toggleCompanyTrust(formData);
      if (result.error) {
        alert(result.error);
      } else {
        setSources(sources.map((s) => (s.name.toLowerCase().replace(/\s+/g, "-") === slug ? { ...s, is_trusted: !current } : s)));
      }
    } catch {
      alert("Failed to update trust status");
    }
  }

  return (
    <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 text-bangla">Scrape Sources</h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm">Manage automatic internship collection sources.</p>
          </div>
          <button
            onClick={() => setEditingId("new")}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Plus className="w-3 h-3" /> Add Source
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-secondary">
              <tr className="text-slate-600 dark:text-slate-400">
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Type</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Status</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Trusted</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {editingId === "new" ? (
                <tr className="border-t border-border bg-secondary/50">
                  <td className="px-4 py-3 align-top">
                    <input
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-slate-900 dark:text-slate-100 transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      placeholder="Source name"
                      value={newSource.name}
                      onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                    />
                  </td>
                  <td className="hidden px-4 py-3 align-top sm:table-cell">
                    <select
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-slate-900 dark:text-slate-100 transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      value={newSource.type}
                      onChange={(e) => setNewSource({ ...newSource, type: e.target.value as any })}
                    >
                      <option value="html">HTML Page</option>
                      <option value="ats_json">Lever JSON API</option>
                      <option value="ashby_html">Ashby Careers</option>
                    </select>
                  </td>
                  <td className="hidden px-4 py-3 align-top sm:table-cell">
                    <span className="inline-flex h-6 items-center rounded-full border border-border bg-secondary px-2 text-xs font-medium text-slate-700 dark:text-slate-300">Active</span>
                  </td>
                  <td className="hidden px-4 py-3 align-top sm:table-cell">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newSource.is_trusted}
                        onChange={(e) => setNewSource({ ...newSource, is_trusted: e.target.checked })}
                        className="w-4 h-4 rounded border-border text-primary accent-primary"
                      />
                      Trusted
                    </label>
                  </td>
                  <td className="px-4 py-3 align-top text-right">
                    <button
                      onClick={() => {
                        setEditingId(null);
                      }}
                      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ml-1"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ) : (
                sources.map((source) => (
                  <tr key={source.id} className="border-t border-border transition-colors duration-150 hover:bg-secondary/50">
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <Shield className="w-3 h-3 text-slate-600 dark:text-slate-400" />
                        <span className="text-slate-900 dark:text-slate-100">{source.name}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 align-top text-xs text-slate-600 dark:text-slate-400 sm:table-cell">
                      {source.type}
                    </td>
                    <td className="hidden px-4 py-3 align-top text-xs text-slate-600 dark:text-slate-400 sm:table-cell">
                      <span className="inline-flex h-6 items-center rounded-full border border-border bg-secondary px-2 text-xs font-medium text-slate-700 dark:text-slate-300">Active</span>
                    </td>
                    <td className="hidden px-4 py-3 align-top sm:table-cell">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={source.is_trusted}
                          onChange={() => handleToggleTrust(source.name.toLowerCase().replace(/\s+/g, "-"), source.is_trusted)}
                          className="w-4 h-4 rounded border-border text-primary accent-primary"
                        />
                        {source.is_trusted ? "Trusted" : "Not Trusted"}
                      </label>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <button
                        onClick={() => alert("Edit source functionality coming soon")}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-slate-900 dark:text-slate-100 transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 text-xs text-slate-600 dark:text-slate-400">
          <p>Sources are scraped automatically every day at 06:00 Bangladesh time via GitHub Actions. Trusted sources have their submissions auto-approved.</p>
        </div>
      </div>
    
  );
}
