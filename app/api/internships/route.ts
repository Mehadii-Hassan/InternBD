import { createPublicClient } from "@/lib/supabase/public";
import type { Internship } from "@/lib/types";
import { NextResponse } from "next/server";
import { createInternship } from "@/lib/actions/internships";

const PAGE_SIZE = 24;

interface FilterParams {
  search?: string;
  category?: string;
  location?: string;
  department?: string;
  paid?: string;
  mode?: string;
  duration?: string;
  deadline?: string;
  posted?: string;
  verified?: string;
  sort?: string;
  page?: string;
  limit?: string;
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const params: FilterParams = {};
  for (const [key, value] of searchParams.entries()) {
    params[key as keyof FilterParams] = value;
  }

  const page = parseInt(params.page || "1", 10);
  const limit = Math.min(parseInt(params.limit || String(PAGE_SIZE), 10), 100);
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  const supabase = createPublicClient();

  let query = supabase
    .from("internships")
    .select("*", { count: "exact" })
    .eq("status", "approved");

  if (!showSample) {
    query = query.eq("is_sample", false);
  }

  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,company_name.ilike.%${params.search}%`);
  }
  if (params.category) query = query.eq("category", params.category);
  if (params.location) query = query.eq("location", params.location);
  if (params.department) query = query.eq("department", params.department);
  if (params.paid) query = query.eq("is_paid", params.paid);
  if (params.mode) query = query.eq("work_mode", params.mode);
  if (params.duration) query = query.eq("duration", params.duration);
  if (params.verified === "true") query = query.eq("is_verified", true);

  if (params.deadline && params.deadline !== "any") {
    const now = new Date();
    let futureDate: Date;
    if (params.deadline === "week") futureDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    else if (params.deadline === "month") futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    else futureDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
    query = query.lte("deadline", futureDate.toISOString().split("T")[0]);
  }

  if (params.posted && params.posted !== "any") {
    const now = new Date();
    let pastDate: Date;
    if (params.posted === "24h") pastDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    else if (params.posted === "7d") pastDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    else if (params.posted === "30d") pastDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    else pastDate = new Date(0);
    query = query.gte("created_at", pastDate.toISOString());
  }

  if (params.sort === "deadline") {
    query = query.order("deadline", { ascending: true });
  } else if (params.sort === "oldest") {
    query = query.order("created_at", { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message, internships: [], total: 0, page, totalPages: 0 }, { status: 500 });
  }

  return NextResponse.json(
    {
      internships: (data || []) as Internship[],
      total: count || 0,
      page,
      totalPages: Math.ceil((count || 0) / limit),
      filters: params,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await createInternship(formData);
    return NextResponse.json(result);
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to create internship" }, { status: 500 });
  }
}
