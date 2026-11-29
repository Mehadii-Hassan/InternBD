import { readFileSync } from 'fs';
const env = {};
for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, '');
}

// Extract project ref from URL: https://[PROJECT_REF].supabase.co
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const match = url.match(/https:\/\/(.+?)\.supabase\.co/);
const projectRef = match ? match[1] : null;

if (!projectRef) {
  console.log('ERROR: Could not extract project ref from URL:', url);
  process.exit(1);
}

const sql = readFileSync('supabase/pending.sql', 'utf8');

fetch(`https://api.supabase.com/v1/projects/${projectRef}/sql`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ query: sql }),
})
  .then(async (res) => {
    const body = await res.text();
    if (res.ok) {
      console.log('MIGRATION APPLIED SUCCESSFULLY');
      console.log(body);
    } else {
      console.log('MIGRATION FAILED:', res.status, body);
    }
  })
  .catch(e => console.log('FETCH ERROR:', e.message));