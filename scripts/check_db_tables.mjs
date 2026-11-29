import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
const env = {};
for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^"|"$/g, '');
}
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const tables = ['votes','removal_requests','admin_actions','boost_requests','email_subscribers','internship_views','ad_slots','contact_messages','internships','companies','scrape_runs','scrape_sources'];
Promise.all(tables.map(t => 
  sb.from(t).select('*', {count:'exact', head: true}).then(r => 
    console.log(t + ': count=' + (r.count !== undefined ? r.count : 'ERROR: ' + (r.error && r.error.message))))
  .catch(e => console.log(t + ': ERROR - ' + e.message))
));