import { NextRequest, NextResponse } from "next/server";
import { createBoostRequest } from "@/lib/actions/internships";
import { rateLimit } from "@/lib/actions/rateLimit";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    
    const rl = await rateLimit(ip, "boost");
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429, headers: { "Retry-After": Math.ceil((rl.resetTime - Date.now()) / 1000).toString() } }
      );
    }

    const requestFormData = await request.formData();

    const company_name = requestFormData.get("company_name") as string;
    const company_email = requestFormData.get("company_email") as string;
    const contact_phone = requestFormData.get("contact_phone") as string;
    const listing_url = requestFormData.get("listing_url") as string;
    const amount = requestFormData.get("amount") as string;
    const payment_method = requestFormData.get("payment_method") as string;
    const transaction_id = requestFormData.get("transaction_id") as string;

    // Validate required fields
    if (!company_name || !company_email || !listing_url || !amount || !payment_method || !transaction_id) {
      return NextResponse.json(
        { error: "All required fields must be filled" },
        { status: 400 }
      );
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(company_email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate amount
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum < 100) {
      return NextResponse.json(
        { error: "Amount must be at least 100 BDT" },
        { status: 400 }
      );
    }

    // Create FormData for createBoostRequest
    const boostFormData = new FormData();
    boostFormData.append("company_name", company_name);
    boostFormData.append("company_email", company_email);
    if (contact_phone) boostFormData.append("contact_phone", contact_phone);
    boostFormData.append("listing_url", listing_url);
    boostFormData.append("amount", amount);
    boostFormData.append("payment_method", payment_method);
    boostFormData.append("transaction_id", transaction_id);

    const result = await createBoostRequest(boostFormData);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Boost request submitted successfully" });
  } catch (error) {
    console.error("Boost request error:", error);
    return NextResponse.json(
      { error: "Failed to process boost request" },
      { status: 500 }
    );
  }
}