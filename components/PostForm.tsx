"use client";

import { useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/types";
import { Loader2, CheckCircle2 } from "lucide-react";

const LOCATIONS = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh", "Remote"];
const DEPARTMENTS = ["Software/IT", "Marketing", "Finance", "HR", "Design", "Data/AI", "Engineering", "Sales", "Operations", "Other"];
const DURATIONS = ["3 months", "3-6 months", "6-12 months", "12+ months"];
const PAID_STATUSES = ["Paid", "Unpaid"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary";
const textareaClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

export function PostForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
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

  function validate() {
    const errs: Record<string, string> = {};
    if (!formData.title.trim()) errs.title = "Title is required.";
    if (!formData.company_name.trim()) errs.company_name = "Company name is required.";
    if (!formData.company_email.trim()) errs.company_email = "Company email is required.";
    if (!formData.description.trim()) errs.description = "Description is required.";
    if (!formData.requirements.trim()) errs.requirements = "Requirements are required.";
    if (!formData.how_to_apply.trim()) errs.how_to_apply = "How to apply is required.";
    if (!formData.deadline) errs.deadline = "Deadline is required.";
    if (!formData.stipend.trim()) errs.stipend = "Stipend is required.";
    return errs;
  }

  async function handleSubmit() {
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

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
        setFieldErrors({});
        setSubmitted(true);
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

  const fieldError = (key: string) =>
    fieldErrors[key] ? (
      <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{fieldErrors[key]}</p>
    ) : null;

  const star = <span className="text-red-600 dark:text-red-400">*</span>;

  if (submitted) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border">
          <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Thank you — your post is under review</h2>
        <p className="mx-auto mt-2 max-w-[480px] text-base text-muted-foreground">
          We check every post before it goes live. You'll find it here once approved.
        </p>
        <Link
          href="/internships"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
        >
          Browse internships
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="space-y-8">
        <fieldset>
          <legend className="text-lg font-semibold text-foreground">Basics</legend>
          <p className="mt-1 text-sm text-muted-foreground">The basics students see first.</p>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="title" className={labelClass}>
                Internship Title {star}
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className={inputClass}
                placeholder="e.g., Frontend Developer Intern"
              />
              {fieldError("title")}
            </div>

            <div>
              <label htmlFor="company_name" className={labelClass}>
                Company Name {star}
              </label>
              <input
                id="company_name"
                name="company_name"
                type="text"
                value={formData.company_name}
                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                required
                className={inputClass}
              />
              {fieldError("company_name")}
            </div>

            <div>
              <label htmlFor="company_email" className={labelClass}>
                Company Email {star}
              </label>
              <input
                id="company_email"
                name="company_email"
                type="email"
                value={formData.company_email}
                onChange={(e) => setFormData({ ...formData, company_email: e.target.value })}
                required
                className={inputClass}
                placeholder="hr@company.com"
              />
              {fieldError("company_email")}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className={labelClass}>
                  Category {star}
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  className={inputClass}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-muted-foreground">Broad field of the internship, for example Software/IT.</p>
              </div>
              <div>
                <label htmlFor="department" className={labelClass}>
                  Department {star}
                </label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  required
                  className={inputClass}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-muted-foreground">Team or department, for example CSE or Marketing.</p>
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold text-foreground">Details</legend>
          <p className="mt-1 text-sm text-muted-foreground">Where, when, and what it pays.</p>
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="location" className={labelClass}>
                  Location {star}
                </label>
                <select
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  className={inputClass}
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="work_mode" className={labelClass}>
                  Work Mode {star}
                </label>
                <select
                  id="work_mode"
                  name="work_mode"
                  value={formData.work_mode}
                  onChange={(e) => setFormData({ ...formData, work_mode: e.target.value })}
                  required
                  className={inputClass}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="duration" className={labelClass}>
                  Duration {star}
                </label>
                <select
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                  className={inputClass}
                >
                  {DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>{dur}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="is_paid" className={labelClass}>
                  Paid Status {star}
                </label>
                <select
                  id="is_paid"
                  name="is_paid"
                  value={formData.is_paid}
                  onChange={(e) => setFormData({ ...formData, is_paid: e.target.value })}
                  required
                  className={inputClass}
                >
                  {PAID_STATUSES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="stipend" className={labelClass}>
                  Stipend / Salary {star}
                </label>
                <input
                  id="stipend"
                  name="stipend"
                  type="text"
                  value={formData.stipend}
                  onChange={(e) => setFormData({ ...formData, stipend: e.target.value })}
                  required
                  className={inputClass}
                  placeholder="e.g., 15,000 BDT/month or Negotiable"
                />
                {fieldError("stipend")}
              </div>
              <div>
                <label htmlFor="deadline" className={labelClass}>
                  Application Deadline {star}
                </label>
                <input
                  id="deadline"
                  name="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  required
                  className={inputClass}
                  min={new Date().toISOString().split("T")[0]}
                />
                {fieldError("deadline")}
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold text-foreground">About the role</legend>
          <p className="mt-1 text-sm text-muted-foreground">Tell students what the role involves.</p>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="description" className={labelClass}>
                Description {star}
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={4}
                className={textareaClass}
                placeholder="Describe the internship role, company, and what the intern will do..."
              />
              {fieldError("description")}
            </div>

            <div>
              <label htmlFor="requirements" className={labelClass}>
                Requirements {star}
              </label>
              <textarea
                id="requirements"
                name="requirements"
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                required
                rows={3}
                className={textareaClass}
                placeholder="List required skills, qualifications, experience..."
              />
              {fieldError("requirements")}
            </div>

            <div>
              <label htmlFor="responsibilities" className={labelClass}>
                Responsibilities
              </label>
              <textarea
                id="responsibilities"
                name="responsibilities"
                value={formData.responsibilities}
                onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
                rows={3}
                className={textareaClass}
                placeholder="List day-to-day tasks and responsibilities..."
              />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-lg font-semibold text-foreground">How to apply</legend>
          <p className="mt-1 text-sm text-muted-foreground">Give a link or email so students can apply.</p>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="how_to_apply" className={labelClass}>
                Application instructions {star}
              </label>
              <textarea
                id="how_to_apply"
                name="how_to_apply"
                value={formData.how_to_apply}
                onChange={(e) => setFormData({ ...formData, how_to_apply: e.target.value })}
                required
                rows={3}
                className={textareaClass}
                placeholder="Explain how candidates can apply (e.g., send CV to email, apply on company website)..."
              />
              {fieldError("how_to_apply")}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="apply_link" className={labelClass}>
                  Application Link
                </label>
                <input
                  id="apply_link"
                  name="apply_link"
                  type="url"
                  value={formData.apply_link}
                  onChange={(e) => setFormData({ ...formData, apply_link: e.target.value })}
                  className={inputClass}
                  placeholder="https://company.com/apply"
                />
              </div>
              <div>
                <label htmlFor="apply_email" className={labelClass}>
                  Application Email
                </label>
                <input
                  id="apply_email"
                  name="apply_email"
                  type="email"
                  value={formData.apply_email}
                  onChange={(e) => setFormData({ ...formData, apply_email: e.target.value })}
                  className={inputClass}
                  placeholder="hr@company.com"
                />
              </div>
            </div>
          </div>
        </fieldset>

        <label className="hidden">
          <input
            type="checkbox"
            name="is_sample"
            checked={formData.is_sample}
            onChange={(e) => setFormData({ ...formData, is_sample: e.target.checked })}
            className="h-4 w-4 rounded border-input bg-background focus:ring-2 focus:ring-primary"
          />
          <span className="text-sm text-muted-foreground">Mark as sample data (for testing)</span>
        </label>

        <button
          type="submit"
          onClick={handleSubmit}
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Posting..." : "Post Internship"}
        </button>
      </div>
    </div>
  );
}
