import { readFileSync } from "fs";

const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}

console.log("BASE:", "http://localhost:3000");
console.log("SUPABASE_URL:", env.NEXT_PUBLIC_SUPABASE_URL);

async function fetchWithTimeout(url, ms = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function serverReachable() {
  try {
    process.stdout.write("  Checking server reachability...\n");
    const res = await fetchWithTimeout("http://localhost:3000/", 5000);
    process.stdout.write(`  Server responded: ${res?.status}\n`);
    return res && res.ok;
  } catch {
    process.stdout.write("  Server not reachable\n");
    return false;
  }
}

const reachable = await serverReachable();
console.log("Reachable:", reachable);