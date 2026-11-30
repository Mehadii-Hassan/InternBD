"use server";

import { createServiceClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

// Rate limit configuration per endpoint
const RATE_LIMITS: Record<string, { points: number; windowMs: number }> = {
  "post": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "vote": { points: 30, windowMs: 60 * 1000 }, // 30 per minute
  "report": { points: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  "contact": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "removal": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "admin-login": { points: 5, windowMs: 15 * 60 * 1000 }, // 5 per 15 min
  "boost": { points: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  "subscribe": { points: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  "default": { points: 10, windowMs: 60 * 1000 }, // 10 per minute (not used for GET)
};

function getClientKey(ip: string, endpoint: string): string {
  return `${endpoint}:${ip}`;
}

async function hashKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function rateLimit(ip: string, endpoint: string = "default"): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  // Test bypass: allow all requests in test mode with valid bypass token
  if (process.env.NODE_ENV !== "production") {
    const headersList = await headers();
    const bypassToken = headersList.get("X-Test-Bypass");
    if (bypassToken && bypassToken === process.env.TEST_BYPASS_TOKEN) {
      return { allowed: true, remaining: 999, resetTime: Date.now() + 86400000 };
    }
  }

  const config = RATE_LIMITS[endpoint] || RATE_LIMITS.default;
  const key = getClientKey(ip, endpoint);
  const keyHash = await hashKey(key);
  const windowStart = new Date(Date.now() - (Date.now() % config.windowMs));
  const windowStartISO = windowStart.toISOString();
  const resetTime = Date.now() + config.windowMs;

  const supabase = createServiceClient();

  // Try to get existing rate limit entry
  const { data: existing } = await supabase
    .from("rate_limits")
    .select("count")
    .eq("key_hash", keyHash)
    .eq("endpoint", endpoint)
    .eq("window_start", windowStartISO)
    .single();

  if (!existing) {
    // Insert new entry
    const { error } = await supabase
      .from("rate_limits")
      .insert({
        key_hash: keyHash,
        endpoint,
        window_start: windowStartISO,
        count: 1,
      });
    
    if (error) {
      // On conflict (race condition), retry once
      const { data: retry } = await supabase
        .from("rate_limits")
        .select("count")
        .eq("key_hash", keyHash)
        .eq("endpoint", endpoint)
        .eq("window_start", windowStartISO)
        .single();
      
      if (retry) {
        const newCount = retry.count + 1;
        if (newCount > config.points) {
          return { allowed: false, remaining: 0, resetTime };
        }
        await supabase
          .from("rate_limits")
          .update({ count: newCount })
          .eq("key_hash", keyHash)
          .eq("endpoint", endpoint)
          .eq("window_start", windowStartISO);
        return { allowed: true, remaining: config.points - newCount, resetTime };
      }
    }
    return { allowed: true, remaining: config.points - 1, resetTime };
  }

  const newCount = existing.count + 1;
  if (newCount > config.points) {
    return { allowed: false, remaining: 0, resetTime };
  }

  await supabase
    .from("rate_limits")
    .update({ count: newCount })
    .eq("key_hash", keyHash)
    .eq("endpoint", endpoint)
    .eq("window_start", windowStartISO);

  return { allowed: true, remaining: config.points - newCount, resetTime };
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