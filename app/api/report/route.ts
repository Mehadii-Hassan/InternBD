import { NextRequest, NextResponse } from "next/server";
import { createRemovalRequest } from "@/lib/actions/internships";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const internship_id = formData.get("internship_id") as string;
    const reason = formData.get("reason") as string;
    const description = formData.get("description") as string;

    if (!internship_id || !reason) {
      return NextResponse.json(
        { error: "Internship ID and reason are required" },
        { status: 400 }
      );
    }

    const formDataForAction = new FormData();
    formDataForAction.append("internship_id", internship_id);
    formDataForAction.append("reason", reason);
    if (description) formDataForAction.append("description", description);

    const result = await createRemovalRequest(formData);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Report submitted successfully" });
  } catch (error) {
    console.error("Report error:", error);
    return NextResponse.json(
      { error: "Failed to process report" },
      { status: 500 }
    );
  }
}