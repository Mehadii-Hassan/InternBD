import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rate limiting store (in-memory, for single instance)
// In production, use Redis or similar
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwarded?.split(",")[0]?.trim() || realIp || "unknown";
}

function checkRateLimit(ip: string, limit: number, windowMs: number, request?: NextRequest): { allowed: boolean; remaining: number; resetTime: number } {
  // Test bypass: allow all requests when TEST_BYPASS_TOKEN is provided and matches
  const testBypassToken = process.env.TEST_BYPASS_TOKEN;
  if (testBypassToken && request) {
    const bypassToken = request.headers.get("X-Test-Bypass");
    if (bypassToken && bypassToken === testBypassToken) {
      return { allowed: true, remaining: limit, resetTime: Date.now() + windowMs };
    }
  }
  
  const now = Date.now();
  const record = rateLimitStore.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetTime: now + windowMs };
  }
  
  if (record.count >= limit) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime };
  }
  
  record.count++;
  return { allowed: true, remaining: limit - record.count, resetTime: record.resetTime };
}

function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim();
}

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const ip = getClientIp(request);
  const path = request.nextUrl.pathname;
  
  // Security headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  
  // CSP header
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https://*.supabase.co https://api.resend.com https://api.telegram.org",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  
  response.headers.set("Content-Security-Policy", csp);
  
  // Rate limiting for specific routes
  const rateLimitRoutes = [
    { path: "/api/", limit: 60, windowMs: 60000 }, // 60 req/min for API
    { path: "/post", limit: 10, windowMs: 3600000 }, // 10 posts/hour
    { path: "/report", limit: 20, windowMs: 3600000 }, // 20 reports/hour
    { path: "/contact", limit: 20, windowMs: 3600000 }, // 20 contacts/hour
    { path: "/admin/login", limit: 5, windowMs: 900000 }, // 5 login attempts/15min
  ];
  
  const isPrefetch =
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("rsc") === "1" ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("sec-purpose") === "prefetch";

  for (const route of rateLimitRoutes) {
    if (path.startsWith(route.path)) {
      const isPageRoute = !route.path.startsWith("/api/");
      const isExemptPageRequest =
        isPageRoute &&
        (isPrefetch || request.method === "GET" || request.method === "HEAD");
      if (isExemptPageRequest) {
        break;
      }
      const { allowed, remaining, resetTime } = checkRateLimit(`${ip}:${route.path}`, route.limit, route.windowMs, request);
      
      response.headers.set("X-RateLimit-Limit", String(route.limit));
      response.headers.set("X-RateLimit-Remaining", String(remaining));
      response.headers.set("X-RateLimit-Reset", String(Math.ceil(resetTime / 1000)));
      
      if (!allowed) {
        return new NextResponse(
          JSON.stringify({ error: "Too many requests. Please try again later." }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": String(Math.ceil((resetTime - Date.now()) / 1000)),
            },
          }
        );
      }
      break;
    }
  }
  
  // Admin routes - additional security
  if (path.startsWith("/admin") && !path.startsWith("/admin/login")) {
    // Check for admin session cookie
    const adminSession = request.cookies.get("internbd_admin");
    if (!adminSession || adminSession.value !== "1") {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return NextResponse.redirect(loginUrl);
    }
  }
  
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|images).*)",
  ],
}