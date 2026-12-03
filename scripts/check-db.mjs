import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anon = createClient(url, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const admin = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY);

const pendingTables = [
  "rate_limits",
  "boost_requests",
  "sponsor_banners",
  "view_tracking",
  "subscribers",
  "internship_views",
];

console.log("=== DATABASE CHECK ===\n");

let allApplied = true;

// 1. Check each pending table: existence + row counts via service role
for (const t of pendingTables) {
  const { data: rows, error: rowErr, count } = await admin
    .from(t)
    .select("*", { count: "exact", head: true });

  if (rowErr) {
    console.log(`TABLE ${t}: MISSING or inaccessible (${rowErr.message})`);
    allApplied = false;
    continue;
  }
  console.log(`TABLE ${t}: EXISTS | rows=${count}`);
}

// 2. Check featured/tracking columns on internships by trying to select them
console.log("\n--- internships featured/tracking columns ---");
for (const c of ["is_featured", "featured_expires_at", "view_count", "apply_click_count"]) {
  const { data, error } = await admin.from("internships").select(c).limit(1);
  if (error) {
    console.log(`  ${c}: MISSING (${error.message})`);
    allApplied = false;
  } else {
    console.log(`  ${c}: EXISTS`);
  }
}

// 3. Check anon key access
console.log("\n--- ANON KEY ACCESS CHECK ---");
const anonReadable = ["boost_requests", "sponsor_banners", "subscribers"];
const anonPrivate = ["rate_limits", "view_tracking", "internship_views"];

for (const t of anonReadable) {
  const { count, error } = await anon.from(t).select("*", { count: "exact", head: true });
  if (error) {
    console.log(`ANON ${t}: BLOCKED (unexpectedly) - ${error.message}`);
  } else {
    console.log(`ANON ${t}: READABLE (${count} rows) - public read allowed`);
  }
}

console.log("\n--- ANON SHOULD BE BLOCKED ---");
for (const t of anonPrivate) {
  const { count, error } = await anon.from(t).select("*", { count: "exact", head: true });
  if (error) {
    console.log(`ANON ${t}: correctly blocked - ${error.message}`);
  } else {
    console.log(`ANON ${t}: UNEXPECTEDLY READABLE (${count} rows) - SECURITY ISSUE`);
  }
}

console.log("\n=== RESULT ===");
console.log(`pending.sql applied: ${allApplied ? "YES" : "PARTIAL"}`);
