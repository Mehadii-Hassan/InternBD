import { NextRequest, NextResponse } from "next/server";
import { subscribeToJobAlerts } from "@/lib/actions/internships-public";
import { rateLimit } from "@/lib/actions/rateLimit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    
    const rl = await rateLimit(ip, "subscribe");
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again later." },
        { status: 429, headers: { "Retry-After": Math.ceil((rl.resetTime - Date.now()) / 1000).toString() } }
      );
    }

    const formData = await request.formData();
    
    const email = formData.get("email") as string;
    const categories = parseFormArray(formData.get("categories") as string | null, formData.getAll("categories") as string[]);
    const locations = parseFormArray(formData.get("locations") as string | null, formData.getAll("locations") as string[]);
    
    const result = await subscribeToJobAlerts({ email, categories, locations });

    if (result.error) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: result.message });
  } catch (error) {
    console.error("Subscribe error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process subscription" },
      { status: 500 }
    );
  }
}

function parseFormArray(single: string | null, all: string[]): string[] {
  if (single) {
    try {
      return JSON.parse(single);
    } catch {
      // Not JSON, fall through to getAll
    }
  }
  return all;
}
