import { createPublicClient, createServiceClient } from "@/lib/supabase/public";
import type { Internship } from "@/lib/types";

interface PublicInternshipsResult {
  internships: Internship[];
  total: number;
  page: number;
  totalPages: number;
  error: string | null;
}

export async function getPublicInternships({
  search,
  company,
  category,
  location,
  department,
  paid,
  mode,
  duration,
  deadline,
  posted,
  verified,
  sort,
  page = 1,
  limit = 12,
}: {
  search?: string;
  company?: string;
  category?: string;
  location?: string;
  department?: string;
  paid?: string;
  mode?: string;
  duration?: string;
  deadline?: string;
  posted?: string;
  verified?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<PublicInternshipsResult> {
  const supabase = createPublicClient();

  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("*", { count: "exact" })
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  if (search) {
    query = query.ilike("title", `%${search}%`).or(`title.ilike.%${search}%,company_name.ilike.%${search}%`);
  }
  if (company) {
    query = query.eq("company_name", company);
  }
  if (category) query = query.eq("category", category);
  if (location) query = query.eq("location", location);
  if (department) query = query.eq("department", department);
  if (paid) query = query.eq("is_paid", paid);
  if (mode) query = query.eq("work_mode", mode);
  if (duration) query = query.eq("duration", duration);
  if (verified) query = query.eq("is_verified", true);

  // Exclude expired featured posts (only if featured columns exist)
  // Note: featured_expires_at column may not exist if pending.sql not applied
  try {
    const nowISO = new Date().toISOString();
    query = query.or(`is_featured.eq.false,and(is_featured.eq.true,featured_expires_at.gt.${nowISO})`);
  } catch {
    // Column doesn't exist (pending.sql not applied), skip featured filtering
  }

  if (deadline && deadline !== "any") {
    const now = new Date();
    let futureDate: Date;
    if (deadline === "week") {
      futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    } else if (deadline === "month") {
      futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    } else {
      futureDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    }
    query = query.lte("deadline", futureDate.toISOString().split("T")[0]);
  }

  if (posted && posted !== "any") {
    const now = new Date();
    let pastDate: Date;
    if (posted === "24h") {
      pastDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (posted === "7d") {
      pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (posted === "30d") {
      pastDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else {
      pastDate = new Date(0);
    }
    query = query.gte("created_at", pastDate.toISOString());
  }

  if (sort === "newest") {
    query = query.order("created_at", { ascending: false });
  } else if (sort === "deadline") {
    query = query.order("deadline", { ascending: true });
  } else if (sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let data: any[] = [];
  let error: any = null;
  let count: number | null = null;
  try {
    const result = await query.range(from, to);
    data = result.data || [];
    error = result.error;
    count = result.count;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return { internships: [], total: 0, page: 1, totalPages: 0, error: error?.message || "Network error" };
  }

  return {
    internships: (data || []) as Internship[],
    total: count || 0,
    page,
    totalPages: Math.ceil((count || 0) / limit),
    error: null,
  };
}

export async function getPublicInternshipById(id: string) {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("*")
    .eq("id", id)
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  let data: any = null;
  let error: any = null;
  try {
    const result = await query.single();
    data = result.data;
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error || !data) {
    return { internship: null, error: error?.message || "Not found" };
  }

  return { internship: data as Internship, error: null };
}

export async function getPublicCategoriesWithCounts() {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("category")
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  let data: any[] = [];
  let error: any = null;
  try {
    const result = await query;
    data = result.data || [];
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return [];
  }

  const counts: Record<string, number> = {};
  for (const row of data) {
    const v = row.category;
    if (v) counts[v] = (counts[v] || 0) + 1;
  }

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getPublicLocationsWithCounts() {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("location")
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  let data: any[] = [];
  let error: any = null;
  try {
    const result = await query;
    data = result.data || [];
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return [];
  }

  const counts: Record<string, number> = {};
  for (const row of data) {
    const v = row.location;
    if (v) counts[v] = (counts[v] || 0) + 1;
  }

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getPublicDepartmentsWithCounts() {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("department")
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  let data: any[] = [];
  let error: any = null;
  try {
    const result = await query;
    data = result.data || [];
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return [];
  }

  const counts: Record<string, number> = {};
  for (const row of data) {
    const v = row.department;
    if (v) counts[v] = (counts[v] || 0) + 1;
  }

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getPublicStats() {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("*", { count: "exact", head: true })
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  let total: number | null = null;
  let error: any = null;
  try {
    const result = await query;
    total = result.count;
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return { total: 0, byCategory: [], byLocation: [], byDepartment: [] };
  }

  // Get counts by category, location, department
  let byCat: any[] = [];
  let byLoc: any[] = [];
  let byDept: any[] = [];
  try {
    const results = await Promise.all([
      supabase.from("internships").select("category").eq("status", "approved"),
      supabase.from("internships").select("location").eq("status", "approved"),
      supabase.from("internships").select("department").eq("status", "approved"),
    ]);
    byCat = results[0].data || [];
    byLoc = results[1].data || [];
    byDept = results[2].data || [];
  } catch {
    // ignore
  }

  const countBy = (arr: any[], field: string) => {
    const counts: Record<string, number> = {};
    for (const row of arr || []) {
      const v = row[field];
      if (v) counts[v] = (counts[v] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  };

  return {
    total: total || 0,
    byCategory: countBy(byCat, "category"),
    byLocation: countBy(byLoc, "location"),
    byDepartment: countBy(byDept, "department"),
  };
}

export async function getPublicRelatedInternships(category: string, location: string, excludeId: string, limit = 4) {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  let query = supabase
    .from("internships")
    .select("*")
    .eq("status", "approved")
    .neq("id", excludeId);

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  query = query.or(`category.eq.${category},location.eq.${location}`);

  let data: any[] = [];
  let error: any = null;
  try {
    const result = await query.limit(limit);
    data = result.data || [];
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return [];
  }

  return (data || []) as Internship[];
}

export async function getPublicCompanies() {
  const supabase = createPublicClient();

  let data: any[] = [];
  let error: any = null;
  try {
    const result = await supabase
      .from("internships")
      .select("company_name")
      .eq("status", "approved");
    data = result.data || [];
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return { companies: [], error: error.message };
  }

  const counts: Record<string, number> = {};
  for (const row of data || []) {
    const name = row.company_name;
    if (name) counts[name] = (counts[name] || 0) + 1;
  }

  const companies = Object.entries(counts).map(([name, count]) => ({
    name,
    count,
  })).sort((a, b) => b.count - a.count);

  return { companies, error: null };
}

export async function getActiveSponsorBanners(position: "listings" | "detail") {
  const supabase = createPublicClient();

  const now = new Date().toISOString();

  let data: any[] = [];
  let error: any = null;
  try {
    const result = await supabase
      .from("sponsor_banners")
      .select("*")
      .eq("is_active", true)
      .lte("start_date", now)
      .gte("end_date", now)
      .or(`position.eq.${position},position.eq.both`)
      .order("created_at", { ascending: false })
      .limit(1);
    data = result.data || [];
    error = result.error;
  } catch {
    error = { message: "Unknown error" };
  }

  if (error) {
    return { banner: null, error: error.message };
  }

  return { banner: (data && data[0]) as any, error: null };
}

export async function incrementApplyClickCount(internshipId: string) {
  const supabase = createPublicClient();

  const { error } = await supabase.rpc("increment_apply_click_count", { p_internship_id: internshipId });

  if (error) {
    console.error("Failed to increment apply click count:", error);
  }
}

export async function subscribeToJobAlerts(data: { email: string; categories: string[]; locations: string[] }) {
  const supabase = createServiceClient();

  const { email, categories, locations } = data;

  if (!email) {
    return { error: "Email is required" };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { error: "Invalid email format" };
  }

  const confirmToken = crypto.randomUUID();
  const unsubscribeToken = crypto.randomUUID();

  const { error } = await supabase.from("subscribers").insert({
    email,
    categories: categories.length > 0 ? categories : null,
    locations: locations.length > 0 ? locations : null,
    confirm_token: confirmToken,
    unsubscribe_token: unsubscribeToken,
    confirmed: false,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "This email is already subscribed" };
    }
    return { error: error.message };
  }

  // TODO: Send confirmation email if RESEND_API_KEY is set

  return { success: true, message: "Please check your email to confirm your subscription" };
}

export async function unsubscribeFromJobAlerts(token: string) {
  const supabase = createServiceClient();

  const { error } = await supabase.from("subscribers").delete().eq("unsubscribe_token", token);

  if (error) {
    return { error: "Invalid unsubscribe link" };
  }

  return { success: true, message: "You have been unsubscribed from job alerts" };
}
