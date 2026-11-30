import { NextRequest, NextResponse } from "next/server";
import { validateCsrfToken, getCsrfToken } from "@/lib/csrf";

export async function adminAuthMiddleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Allow login page without auth
  if (path === "/admin/login") {
    return NextResponse.next();
  }
  
  // Check admin session cookie
  const adminSession = request.cookies.get("internbd_admin");
  if (!adminSession || adminSession.value !== "1") {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // For POST/PUT/DELETE requests, validate CSRF token
  if (["POST", "PUT", "DELETE", "PATCH"].includes(request.method)) {
    const csrfToken = request.headers.get("x-csrf-token") || 
                      (await request.formData()).get("csrf_token") as string;
    
    if (!await validateCsrfToken(csrfToken)) {
      return NextResponse.json(
        { error: "Invalid CSRF token" },
        { status: 403 }
      );
    }
  }
  
  // Add CSRF token to response headers for client-side use
  const response = NextResponse.next();
  const csrfToken = await getCsrfToken();
  if (csrfToken) {
    response.headers.set("X-CSRF-Token", csrfToken);
  }
  
  return response;
}