import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const admin = cookieStore.get("internbd_admin");
  
  if (!admin || admin.value !== "1") {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  
  cookieStore.set("internbd_admin", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  return NextResponse.json({ success: true });
}
