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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-destructive">
        <p>{error}</p>
      </div>
    );
  }

  const handleFormDataChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-foreground">Sponsor Banners</h1>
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
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Banner
          </button>
        </div>

        {showForm && (
          <div className="mb-8 bg-card border border-input rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">{editingBanner ? "Edit Banner" : "New Banner"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Image URL *</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => handleFormDataChange("image_url", e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Link URL *</label>
                  <input
                    type="url"
                    value={formData.link_url}
                    onChange={(e) => handleFormDataChange("link_url", e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Start Date *</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => handleFormDataChange("start_date", e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">End Date *</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => handleFormDataChange("end_date", e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium text-foreground">Position</label>
                  <select
                    value={formData.position}
                    onChange={(e) => handleFormDataChange("position", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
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
                  <span className="text-sm font-medium text-foreground">Active</span>
                </label>
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
                >
                  {editingBanner ? "Update" : "Create"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingBanner(null);
                  }}
                  className="px-4 py-2 border border-input bg-background hover:bg-secondary rounded-lg font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-3 font-medium">Preview</th>
                <th className="text-left p-3 font-medium">Link</th>
                <th className="text-left p-3 font-medium">Dates</th>
                <th className="text-left p-3 font-medium">Position</th>
                <th className="text-left p-3 font-medium">Status</th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {banners.map((banner) => (
                <tr key={banner.id} className="hover:bg-muted/50">
                  <td className="p-3">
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
                      <span className="w-3 h-3 text-muted-foreground">📅</span>
                      <span>{new Date(banner.start_date).toLocaleDateString()} - {new Date(banner.end_date).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="p-3 text-sm">{banner.position}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${banner.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                      {banner.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleActive()}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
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
                        className="px-2 py-1 text-xs bg-amber-100 text-amber-800 rounded hover:bg-amber-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete()}
                        className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200"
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
          <div className="text-center py-12 text-muted-foreground">
            <span className="mx-auto h-8 w-8 mb-2 opacity-50 block">🖼️</span>
            <p>No sponsor banners yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}