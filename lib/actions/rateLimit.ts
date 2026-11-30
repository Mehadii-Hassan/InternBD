"use server";

// Simple in-memory rate limiter
// In production, replace with Redis-backed rate limiter for multi-instance support

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Default limits - can be overridden per endpoint
const DEFAULT_POINTS = 10; // requests per window
const DEFAULT_WINDOW_MS = 60 * 1000; // 1 minute

// Stricter limits for sensitive endpoints
const RATE_LIMITS: Record<string, { points: number; windowMs: number }> = {
  "post": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "vote": { points: 30, windowMs: 60 * 1000 }, // 30 per minute
  "report": { points: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  "contact": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "removal": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "admin-login": { points: 5, windowMs: 15 * 60 * 1000 }, // 5 per 15 min
  "boost": { points: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  "default": { points: DEFAULT_POINTS, windowMs: DEFAULT_WINDOW_MS },
};

function getClientKey(ip: string, endpoint: string): string {
  return `${endpoint}:${ip}`;
}

export async function rateLimit(ip: string, endpoint: string = "default"): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  const now = Date.now();
  const config = RATE_LIMITS[endpoint] || RATE_LIMITS.default;
  const key = getClientKey(ip, endpoint);
  const entry = rateLimitMap.get(key);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + config.windowMs });
    return { allowed: true, remaining: config.points - 1, resetTime: now + config.windowMs };
  }

  if (entry.count >= config.points) {
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }

  entry.count++;
  return { allowed: true, remaining: config.points - entry.count, resetTime: entry.resetTime };
}

export async function withRateLimit<T>(
  ip: string,
  endpoint: string,
  action: () => Promise<T>
): Promise<T | { error: string }> {
  const result = await rateLimit(ip, endpoint);
  if (!result.allowed) {
    const retryAfter = Math.ceil((result.resetTime - Date.now()) / 1000);
    return { error: `Too many requests. Please try again in ${retryAfter} seconds.` } as unknown as T;
  }
  return action();
}

// Cleanup old entries periodically (run every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);