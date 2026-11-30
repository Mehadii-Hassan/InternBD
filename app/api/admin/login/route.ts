import { NextResponse } from "next/server";
import { verifyAdminPassword } from "@/lib/actions/admin";
import { rateLimit } from "@/lib/actions/rateLimit";

export async function POST(request: Request) {
  try {
    // Rate limiting
    const headers = new Headers(request.headers);
    const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headers.get("x-real-ip") ||
      "unknown";
    
    const rl = await rateLimit(ip, "admin-login");
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": Math.ceil((rl.resetTime - Date.now()) / 1000).toString() } }
      );
    }

    const formData = await request.formData();
    const result = await verifyAdminPassword(formData);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 401 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { success: false, error: "Login failed" },
      { status: 500 }
    );
  }
}