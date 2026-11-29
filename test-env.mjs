import { readFileSync } from "fs";

const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, "");
}

console.log("URL:", env.NEXT_PUBLIC_SUPABASE_URL);
console.log("Service key:", env.SUPABASE_SERVICE_ROLE_KEY ? "SET" : "NOT SET");

try {
  const res = await fetch("http://localhost:3000/");
  console.log("Server status:", res.status);
} catch (e) {
  console.log("Server error:", e.message);
}