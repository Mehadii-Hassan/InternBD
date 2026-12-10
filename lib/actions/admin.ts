"use server";

import { createServiceClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { rateLimit } from "@/lib/actions/rateLimit";

export async function verifyAdminPassword(formData: FormData) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for")?.split(",")[0]?.trim() || 
             headersList.get("x-real-ip") || 
             "unknown";

  const rateLimitResult = await rateLimit(ip);
  if (!rateLimitResult.allowed) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  const password = formData.get("password") as string;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedPassword) {
    return { success: false, error: "Admin password not configured" };
  }

  if (password !== expectedPassword) {
    return { success: false, error: "Invalid password" };
  }

  const cookieStore = await cookies();
  cookieStore.set("internbd_admin", "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  return { success: true };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.set("internbd_admin", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });
  redirect("/");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const admin = cookieStore.get("internbd_admin");
  return admin?.value === "1";
}

export async function requireAdmin() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    redirect("/admin/login");
  }
}

export async function logAdminAction(action: string, targetType: string, targetId: string | null, details: string | null) {
  const supabase = createServiceClient();
  const cookieStore = await cookies();
  const ipHash = cookieStore.get("internbd_admin_ip")?.value || "unknown";

  await supabase.from("admin_actions").insert([
    {
      admin_ip_hash: ipHash,
      action,
      target_type: targetType,
      target_id: targetId,
      details,
    },
  ]);
}

export async function getAdminStats() {
  await requireAdmin();
  const supabase = createServiceClient();

  const [
    { count: total },
    { count: pending },
    { count: approved },
    { count: rejected },
    { count: expired },
    { count: newToday },
    { count: removalRequests },
    { data: scrapeRuns },
  ] = await Promise.all([
    supabase.from("internships").select("*", { count: "exact", head: true }),
    supabase.from("internships").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("internships").select("*", { count: "exact", head: true }).eq("status", "approved"),
    supabase.from("internships").select("*", { count: "exact", head: true }).eq("status", "rejected"),
    supabase.from("internships").select("*", { count: "exact", head: true }).eq("status", "expired"),
    supabase
      .from("internships")
      .select("*", { count: "exact", head: true })
      .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
    supabase.from("removal_requests").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("scrape_runs").select("*").order("created_at", { ascending: false }).limit(10),
  ]);

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const { count: newThisWeek } = await supabase
    .from("internships")
    .select("*", { count: "exact", head: true })
    .gte("created_at", weekAgo.toISOString());

  // Posts by source
  const { data: bySource } = await supabase
    .from("internships")
    .select("source")
    .eq("status", "approved");

  // Posts by category
  const { data: byCategory } = await supabase
    .from("internships")
    .select("category")
    .eq("status", "approved");

  // Posts by location
  const { data: byLocation } = await supabase
    .from("internships")
    .select("location")
    .eq("status", "approved");

  // Top companies
  const { data: byCompany } = await supabase
    .from("internships")
    .select("company_name")
    .eq("status", "approved");

  const countBy = (arr: any[], field: string) => {
    const counts: Record<string, number> = {};
    for (const row of arr) {
      const v = row[field];
      if (v) counts[v] = (counts[v] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  };

  return {
    total: total || 0,
    pending: pending || 0,
    approved: approved || 0,
    rejected: rejected || 0,
    expired: expired || 0,
    newToday: newToday || 0,
    newThisWeek: newThisWeek || 0,
    removalRequests: removalRequests || 0,
    scrapeRuns: scrapeRuns || [],
    bySource: countBy(bySource || [], "source"),
    byCategory: countBy(byCategory || [], "category"),
    byLocation: countBy(byLocation || [], "location"),
    topCompanies: countBy(byCompany || [], "company_name"),
  };
}

export async function getPendingInternships() {
  await requireAdmin();
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("internships")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    return { internships: [], error: error.message };
  }

  return { internships: (data || []) as any[], error: null };
}

export async function getRemovalRequests() {
  await requireAdmin();
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("removal_requests")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    return { requests: [], error: error.message };
  }

  return { requests: (data || []) as any[], error: null };
}

export async function moderateInternship(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const internshipId = formData.get("internship_id") as string;
  const action = formData.get("action") as string;

  const { data: internship } = await supabase
    .from("internships")
    .select("company_name")
    .eq("id", internshipId)
    .single();

  if (!internship) {
    return { success: false, error: "Internship not found" };
  }

  const updates: any = {};
  let adminAction = "";

  if (action === "approve") {
    updates.status = "approved";
    adminAction = "approve";
  } else if (action === "reject") {
    updates.status = "rejected";
    adminAction = "reject";
  } else if (action === "delete") {
    await supabase.from("internships").delete().eq("id", internshipId);
    await logAdminAction("delete_internship", "internship", internshipId, `Deleted ${internshipId}`);
    return { success: true };
  } else if (action === "verify") {
    updates.is_verified = true;
    adminAction = "verify_internship";
  } else if (action === "unverify") {
    updates.is_verified = false;
    adminAction = "unverify_internship";
  } else if (action === "feature") {
    updates.is_featured = true;
    adminAction = "feature_internship";
  } else if (action === "unfeature") {
    updates.is_featured = false;
    adminAction = "unfeature_internship";
  }

  if (Object.keys(updates).length > 0) {
    await supabase.from("internships").update(updates).eq("id", internshipId);
  }

  await logAdminAction(adminAction, "internship", internshipId, `${adminAction} ${internshipId}`);

  return { success: true };
}

export async function toggleCompanyTrust(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const companySlug = formData.get("company_slug") as string;
  const isTrusted = formData.get("is_trusted") === "true";

  const { error } = await supabase
    .from("companies")
    .update({ is_trusted: isTrusted })
    .eq("slug", companySlug);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    isTrusted ? "trust_company" : "untrust_company",
    "company",
    null,
    `${isTrusted ? "Trusted" : "Untrusted"} company ${companySlug}`
  );

  return { success: true };
}

export async function removeAllSampleData() {
  await requireAdmin();
  const supabase = createServiceClient();

  const { error } = await supabase.from("internships").delete().eq("is_sample", true);
  const { error: error2 } = await supabase.from("companies").delete().eq("is_sample", true);

  if (error || error2) {
    return { success: false, error: error?.message || error2?.message };
  }

  await logAdminAction("remove_all_sample_data", "system", null, "Removed all sample data");

  return { success: true };
}

export async function getAdminActions() {
  await requireAdmin();
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("admin_actions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return { actions: [], error: error.message };
  }

  return { actions: (data || []) as any[], error: null };
}

export async function getBoostRequests() {
  await requireAdmin();
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("boost_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { requests: [], error: error.message };
  }

  return { requests: (data || []) as any[], error: null };
}

export async function updateBoostRequest(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const id = formData.get("id") as string;
  const status = formData.get("status") as "paid" | "rejected" | "expired";
  const featuredExpiresAt = formData.get("featured_expires_at") as string | null;

  if (!id || !status) {
    return { success: false, error: "Missing required fields" };
  }

  const updates: any = { status, updated_at: new Date().toISOString() };
  if (featuredExpiresAt) {
    updates.featured_expires_at = featuredExpiresAt;
  }

  const { error } = await supabase
    .from("boost_requests")
    .update(updates)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction("update_boost_request", "boost_request", id, `Status changed to ${status}`);

  return { success: true };
}

export async function deleteBoostRequest(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const id = formData.get("id") as string;

  if (!id) {
    return { success: false, error: "Missing ID" };
  }

  const { error } = await supabase
    .from("boost_requests")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction("delete_boost_request", "boost_request", id, "Deleted boost request");

  return { success: true };
}

export async function getSponsorBanners() {
  await requireAdmin();
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("sponsor_banners")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { banners: [], error: error.message };
  }

  return { banners: (data || []) as any[], error: null };
}

export async function createSponsorBanner(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const image_url = formData.get("image_url") as string;
  const link_url = formData.get("link_url") as string;
  const start_date = formData.get("start_date") as string;
  const end_date = formData.get("end_date") as string;
  const is_active = formData.get("is_active") === "true";
  const position = formData.get("position") as "listings" | "detail" | "both";

  if (!image_url || !link_url || !start_date || !end_date || !position) {
    return { success: false, error: "Missing required fields" };
  }

  const { error } = await supabase
    .from("sponsor_banners")
    .insert({
      image_url,
      link_url,
      start_date: `${start_date}T00:00:00Z`,
      end_date: `${end_date}T23:59:59Z`,
      is_active,
      position,
    });

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction("create_sponsor_banner", "sponsor_banner", null, "Created sponsor banner");

  return { success: true };
}

export async function updateSponsorBanner(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const id = formData.get("id") as string;
  const image_url = formData.get("image_url") as string;
  const link_url = formData.get("link_url") as string;
  const start_date = formData.get("start_date") as string;
  const end_date = formData.get("end_date") as string;
  const is_active = formData.get("is_active") === "true";
  const position = formData.get("position") as "listings" | "detail" | "both";

  if (!id) {
    return { success: false, error: "Missing ID" };
  }

  const updates: any = { updated_at: new Date().toISOString() };
  if (image_url) updates.image_url = image_url;
  if (link_url) updates.link_url = link_url;
  if (start_date) updates.start_date = `${start_date}T00:00:00Z`;
  if (end_date) updates.end_date = `${end_date}T23:59:59Z`;
  if (is_active !== undefined) updates.is_active = is_active;
  if (position) updates.position = position;

  const { error } = await supabase
    .from("sponsor_banners")
    .update(updates)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction("update_sponsor_banner", "sponsor_banner", id, "Updated sponsor banner");

  return { success: true };
}

export async function deleteSponsorBanner(formData: FormData) {
  await requireAdmin();
  const supabase = createServiceClient();

  const id = formData.get("id") as string;

  if (!id) {
    return { success: false, error: "Missing ID" };
  }

  const { error } = await supabase
    .from("sponsor_banners")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction("delete_sponsor_banner", "sponsor_banner", id, "Deleted sponsor banner");

  return { success: true };
}

import { revalidatePath } from "next/cache";

type ScrapeRunSummary = {
  status: string | null;
  found: number;
  inserted: number;
  errors: number;
  finished_at: string | null;
};

export async function getScrapeSources() {
  await requireAdmin();
  const supabase = createServiceClient();

  const sources: any[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("scrape_sources")
      .select("id, name, url, type, is_active, is_trusted")
      .order("name", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      throw new Error(error.message);
    }

    const rows = data || [];
    sources.push(...rows);
    if (rows.length < pageSize) {
      break;
    }
  }

  const { data: runs, error: runsError } = await supabase
    .from("scrape_runs")
    .select("source_name, status, found, inserted, errors, finished_at")
    .order("created_at", { ascending: false })
    .limit(500);

  if (runsError) {
    throw new Error(runsError.message);
  }

  const latestBySource = new Map<string, ScrapeRunSummary>();
  for (const run of runs || []) {
    if (!run.source_name || latestBySource.has(run.source_name)) {
      continue;
    }
    latestBySource.set(run.source_name, {
      status: run.status ?? null,
      found: run.found ?? 0,
      inserted: run.inserted ?? 0,
      errors: run.errors ?? 0,
      finished_at: run.finished_at ?? null,
    });
  }

  return sources.map((s: any) => ({
    id: s.id,
    name: s.name,
    url: s.url,
    type: s.type,
    is_active: s.is_active ?? false,
    is_trusted: s.is_trusted ?? false,
    lastRun: latestBySource.get(s.name) ?? null,
  }));
}

export async function setScrapeSourceActive(id: string, active: boolean) {
  await requireAdmin();

  if (!id) {
    return { success: false, error: "Missing ID" };
  }

  const supabase = createServiceClient();

  const { error } = await supabase
    .from("scrape_sources")
    .update({ is_active: active })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    "scrape_source_active",
    "scrape_source",
    id,
    JSON.stringify({ value: active })
  );

  revalidatePath("/admin/sources");

  return { success: true };
}

export async function setScrapeSourceTrusted(id: string, trusted: boolean) {
  await requireAdmin();

  if (!id) {
    return { success: false, error: "Missing ID" };
  }

  const supabase = createServiceClient();

  const { error } = await supabase
    .from("scrape_sources")
    .update({ is_trusted: trusted })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminAction(
    "scrape_source_trusted",
    "scrape_source",
    id,
    JSON.stringify({ value: trusted })
  );

  revalidatePath("/admin/sources");

  return { success: true };
}