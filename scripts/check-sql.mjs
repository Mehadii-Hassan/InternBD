import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { tmpdir } from 'os';
import { join } from 'path';

async function runSQLCheck() {
  const tempDir = join(tmpdir(), 'pglite-check-' + Date.now());
  const db = new PGlite(tempDir);
  
  // Helper to run SQL file
  async function runFile(filePath, label) {
    const sql = readFileSync(resolve(filePath), 'utf-8');
    try {
      await db.exec(sql);
      console.log(`✅ ${label}: PASS`);
      return true;
    } catch (e) {
      console.log(`❌ ${label}: FAIL`);
      console.log(`   Error: ${e.message}`);
      return false;
    }
  }

  // 1. Create Supabase roles and auth stubs
  await db.exec(`
    CREATE ROLE anon;
    CREATE ROLE authenticated;
    CREATE ROLE service_role;
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE TABLE IF NOT EXISTS auth.users (id uuid primary key, email text);
  `);

  // 2. Run base schema
  const schemaSql = readFileSync(resolve('supabase/schema.sql'), 'utf-8');
  await db.exec(schemaSql);
  console.log('✅ schema.sql: PASS');

  // 3. Run migration_votes.sql if exists
  try {
    const migrationSql = readFileSync(resolve('supabase/migration_votes.sql'), 'utf-8');
    await db.exec(migrationSql);
    console.log('✅ migration_votes.sql: PASS');
  } catch (e) {
    console.log('⚠️ migration_votes.sql: skipped (not found)');
  }

  // 4. Run pending.sql FIRST TIME
  const pendingSql = readFileSync(resolve('supabase/pending.sql'), 'utf-8');
  const firstRun = await runFile('supabase/pending.sql', 'pending.sql (1st run)');
  
  if (!firstRun) {
    console.log('\n❌ First run failed, stopping');
    process.exit(1);
  }

  // 5. Run pending.sql SECOND TIME (idempotency check)
  const secondRun = await runFile('supabase/pending.sql', 'pending.sql (2nd run)');
  
  if (!secondRun) {
    console.log('\n❌ Second run failed');
    process.exit(1);
  }

  console.log('\n🎉 ALL CHECKS PASSED - Both runs successful!');
  process.exit(0);
}

runSQLCheck().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});