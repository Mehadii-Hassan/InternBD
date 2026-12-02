import { createPublicClient } from "@/lib/supabase/public";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createPublicClient();
  const showSample = process.env.SHOW_SAMPLE_DATA === "true";

  try {
    let query = supabase
      .from("internships")
      .select("category, location, department, work_mode, duration, is_paid, is_verified")
      .eq("status", "approved");

    if (!showSample) {
      query = query.eq("is_sample", false);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ categories: [], locations: [], departments: [], modes: [], durations: [], paid: [], verified: [] });
    }

    const rows = data || [];

    const categories = [...new Set(rows.map((r: any) => r.category).filter(Boolean))].sort();
    const locations = [...new Set(rows.map((r: any) => r.location).filter(Boolean))].sort();
    const departments = [...new Set(rows.map((r: any) => r.department).filter(Boolean))].sort();
    const modes = [...new Set(rows.map((r: any) => r.work_mode).filter(Boolean))].sort();
    const durations = [...new Set(rows.map((r: any) => r.duration).filter(Boolean))].sort();
    const paid = [...new Set(rows.map((r: any) => r.is_paid).filter(Boolean))].sort();
    const verified = [...new Set(rows.map((r: any) => r.is_verified).filter(Boolean))];

    return NextResponse.json({
      categories: categories.map((c: string) => ({ name: c, count: 0 })),
      locations: locations.map((l: string) => ({ name: l, count: 0 })),
      departments: departments.map((d: string) => ({ name: d, count: 0 })),
      modes,
      durations,
      paid,
      verified: verified.includes(true),
    });
  } catch {
    return NextResponse.json({ categories: [], locations: [], departments: [], modes: [], durations: [], paid: [], verified: [] });
  }
}
