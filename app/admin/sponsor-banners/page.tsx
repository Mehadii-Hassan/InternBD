"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { getSponsorBanners, createSponsorBanner, updateSponsorBanner, deleteSponsorBanner } from "@/lib/actions/admin";
import Image from "next/image";

interface SponsorBanner {
  id: string;
  image_url: string;
  link_url: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  position: "listings" | "detail" | "both";
  created_at: string;
}

export default function SponsorBannersPage() {
  const [banners, setBanners] = useState<SponsorBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState<SponsorBanner | null>(null);
  const [formData, setFormData] = useState({
    image_url: "",
    link_url: "",
    start_date: new Date().toISOString().split("T")[0],
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    is_active: true,
    position: "both",
  });

  async function fetchBanners() {
    try {
      const result = await getSponsorBanners();
      if (result.error) {
        setError(result.error);
      } else {
        setBanners(result.banners || []);
      }
    } catch {
      setError("Failed to load sponsor banners");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingBanner) {
      const result = await updateSponsorBanner(new FormData());
      if (result.success) {
        setShowForm(false);
        setEditingBanner(null);
        fetchBanners();
      } else {
        setError(result.error || "Failed to update banner");
      }
    } else {
      const result = await createSponsorBanner(new FormData());
      if (result.success) {
        setShowForm(false);
        fetchBanners();
      } else {
        setError(result.error || "Failed to create banner");
      }
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this sponsor banner?")) return;
    const result = await deleteSponsorBanner(new FormData());
    if (result.success) {
      fetchBanners();
    } else {
      setError(result.error || "Failed to delete banner");
    }
  }

  async function handleToggleActive() {
    const result = await updateSponsorBanner(new FormData());
    if (result.success) {
      fetchBanners();
    } else {
      setError(result.error || "Failed to update banner");
    }
  }

  useEffect(() => {
    fetchBanners();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600 dark:border-slate-700 dark:border-t-slate-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center text-sm text-red-700 dark:text-red-400">
        <p>{error}</p>
      </div>
    );
  }

  const handleFormDataChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div>
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Sponsor Banners</h1>
          <button
            onClick={() => {
              setEditingBanner(null);
              setFormData({
                image_url: "",
                link_url: "",
                start_date: new Date().toISOString().split("T")[0],
                end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
                is_active: true,
                position: "both",
              });
              setShowForm(true);
            }}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Plus className="w-4 h-4" />
            Add Banner
          </button>
        </div>

        {showForm && (
          <div className="mb-8 bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">{editingBanner ? "Edit Banner" : "New Banner"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-100">Image URL *</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => handleFormDataChange("image_url", e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-100">Link URL *</label>
                  <input
                    type="url"
                    value={formData.link_url}
                    onChange={(e) => handleFormDataChange("link_url", e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-100">Start Date *</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => handleFormDataChange("start_date", e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-100">End Date *</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => handleFormDataChange("end_date", e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium text-slate-900 dark:text-slate-100">Position</label>
                  <select
                    value={formData.position}
                    onChange={(e) => handleFormDataChange("position", e.target.value)}
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground transition-colors duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="listings">Listings Page Only</option>
                    <option value="detail">Detail Page Only</option>
                    <option value="both">Both Pages</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => handleFormDataChange("is_active", e.target.checked.toString())}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">Active</span>
                </label>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {editingBanner ? "Update" : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingBanner(null);
                  }}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-secondary">
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Preview</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Link</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Dates</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Position</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-400 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner) => (
                <tr key={banner.id} className="border-t border-border transition-colors duration-150 hover:bg-secondary/50">
                  <td className="px-4 py-3 align-top">
                    <Image
                      fill
                      src={banner.image_url}
                      alt="Banner"
                      className="w-24 h-12 object-cover rounded border"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </td>
                  <td className="p-3 text-sm font-mono">{banner.link_url}</td>
                  <td className="p-3 text-sm">
                    <div className="flex items-center gap-1">
                      
                      <span>{new Date(banner.start_date).toLocaleDateString()} - {new Date(banner.end_date).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="p-3 text-sm">{banner.position}</td>
                  <td className="px-4 py-3 align-top">
                    <span className="inline-flex h-6 items-center rounded-full border border-border bg-secondary px-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {banner.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 align-top">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleActive()}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {banner.is_active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => {
                          setEditingBanner(banner);
                          setFormData({
                            image_url: banner.image_url,
                            link_url: banner.link_url,
                            start_date: banner.start_date.split("T")[0],
                            end_date: banner.end_date.split("T")[0],
                            is_active: banner.is_active,
                            position: banner.position,
                          });
                          setShowForm(true);
                        }}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete()}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-3 text-sm font-medium text-red-700 transition-colors duration-150 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
        {banners.length === 0 && !showForm && (
          <div className="py-12 text-center text-sm text-slate-600 dark:text-slate-400">
            
            <p>No sponsor banners yet.</p>
          </div>
        )}
      </div>
    
  );
}