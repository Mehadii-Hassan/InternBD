"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/types";
import { Loader2 } from "lucide-react";

const LOCATIONS = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh", "Remote"];
const DEPARTMENTS = ["Software/IT", "Marketing", "Finance", "HR", "Design", "Data/AI", "Engineering", "Sales", "Operations", "Other"];
const DURATIONS = ["3 months", "3-6 months", "6-12 months", "12+ months"];
const PAID_STATUSES = ["Paid", "Unpaid"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];

export function PostForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    company_name: "",
    company_email: "",
    category: "Software/IT",
    description: "",
    requirements: "",
    responsibilities: "",
    how_to_apply: "",
    location: "Dhaka",
    department: "Software/IT",
    duration: "3-6 months",
    stipend: "Negotiable",
    deadline: "",
    apply_link: "",
    apply_email: "",
    is_paid: "Unpaid",
    work_mode: "On-site",
    is_sample: false,
  });

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);

    const payload = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        payload.append(key, String(value));
      }
    });

    try {
      const res = await fetch("/api/internships", {
        method: "POST",
        body: payload,
      });
      const result = await res.json();

      if (result.error) {
        setError(result.error);
      } else {
        setFormData({
          title: "",
          company_name: "",
          company_email: "",
          category: "",
          description: "",
          requirements: "",
          responsibilities: "",
          how_to_apply: "",
          location: "Dhaka",
          department: "Software/IT",
          duration: "3-6 months",
          stipend: "Negotiable",
          deadline: "",
          apply_link: "",
          apply_email: "",
          is_paid: "Unpaid",
          work_mode: "On-site",
          is_sample: false,
        });
        const event = new CustomEvent("post-success");
        window.dispatchEvent(event);
      }
    } catch {
      setError("Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 bg-card border border-border rounded-xl p-6 max-w-3xl mx-auto">
      {error && (
        <div className="mb-6 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg> {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium text-foreground">
            Internship Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            placeholder="e.g., Frontend Developer Intern"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium text-foreground">
            Category *
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="company_name" className="text-sm font-medium text-foreground">
            Company Name *
          </label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="company_email" className="text-sm font-medium text-foreground">
            Company Email *
          </label>
          <input
            id="company_email"
            name="company_email"
            type="email"
            value={formData.company_email}
            onChange={(e) => setFormData({ ...formData, company_email: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            placeholder="hr@company.com"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium text-foreground">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
            rows={4}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none resize-y"
            placeholder="Describe the internship role, company, and what the intern will do..."
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="requirements" className="text-sm font-medium text-foreground">
            Requirements *
          </label>
          <textarea
            id="requirements"
            name="requirements"
            value={formData.requirements}
            onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
            required
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none resize-y"
            placeholder="List required skills, qualifications, experience..."
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="responsibilities" className="text-sm font-medium text-foreground">
            Responsibilities
          </label>
          <textarea
            id="responsibilities"
            name="responsibilities"
            value={formData.responsibilities}
            onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none resize-y"
            placeholder="List day-to-day tasks and responsibilities..."
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="how_to_apply" className="text-sm font-medium text-foreground">
            How to Apply *
          </label>
          <textarea
            id="how_to_apply"
            name="how_to_apply"
            value={formData.how_to_apply}
            onChange={(e) => setFormData({ ...formData, how_to_apply: e.target.value })}
            required
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none resize-y"
            placeholder="Explain how candidates can apply (e.g., send CV to email, apply on company website)..."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="location" className="text-sm font-medium text-foreground">
              Location *
            </label>
            <select
              id="location"
              name="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="department" className="text-sm font-medium text-foreground">
              Department *
            </label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label htmlFor="duration" className="text-sm font-medium text-foreground">
              Duration *
            </label>
            <select
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            >
              {DURATIONS.map((dur) => (
                <option key={dur} value={dur}>{dur}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="is_paid" className="text-sm font-medium text-foreground">
              Paid Status *
            </label>
            <select
              id="is_paid"
              name="is_paid"
              value={formData.is_paid}
              onChange={(e) => setFormData({ ...formData, is_paid: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            >
              {PAID_STATUSES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="work_mode" className="text-sm font-medium text-foreground">
              Work Mode *
            </label>
            <select
              id="work_mode"
              name="work_mode"
              value={formData.work_mode}
              onChange={(e) => setFormData({ ...formData, work_mode: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
            >
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="stipend" className="text-sm font-medium text-foreground">
              Stipend / Salary *
            </label>
            <input
              id="stipend"
              name="stipend"
              type="text"
              value={formData.stipend}
              onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
              placeholder="e.g., 15,000 BDT/month or Negotiable"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="deadline" className="text-sm font-medium text-foreground">
              Application Deadline *
            </label>
            <input
              id="deadline"
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="apply_link" className="text-sm font-medium text-foreground">
              Application Link
            </label>
            <input
              id="apply_link"
              name="apply_link"
              type="url"
              value={formData.apply_link}
              onChange={(e) => setFormData({ ...formData, apply_link: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
              placeholder="https://company.com/apply"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="apply_email" className="text-sm font-medium text-foreground">
              Application Email
            </label>
            <input
              id="apply_email"
              name="apply_email"
              type="email"
              value={formData.apply_email}
              onChange={(e) => setFormData({ ...formData, apply_email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none"
              placeholder="hr@company.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Sample Data</label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="is_sample"
              checked={formData.is_sample}
              onChange={(e) => setFormData({ ...formData, is_sample: e.target.checked })}
              className="w-4 h-4 rounded border-input bg-background focus:ring-2 focus:ring-primary"
            />
            <span className="text-sm text-muted-foreground">Mark as sample data (for testing)</span>
          </label>
        </div>

        <button
          type="submit"
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold text-lg hover:bg-primary/90 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
        >
          {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
          {submitting ? "Posting..." : "Post Internship"}
        </button>
      </div>
      </div>
  );
}