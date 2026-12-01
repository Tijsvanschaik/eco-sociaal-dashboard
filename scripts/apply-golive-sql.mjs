/**
 * One-shot go-live SQL runner for lev-groep (C0 → 0017).
 *
 * Safety:
 *   - No-op unless APPLY_GOLIVE_SQL=1
 *   - Requires POSTGRES_URL (or POSTGRES_URL_NON_POOLING)
 *   - Never logs connection strings or secrets
 *
 * Intended for a gated production build, or local ops with DB URL.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const APPLY = process.env.APPLY_GOLIVE_SQL === "1" || process.env.APPLY_GOLIVE_SQL === "true";

const FILES = [
  "supabase/sql/runbooks/c0_wipe_lev_registrations.sql",
  "supabase/sql/0014_lev_teams_december.sql",
  "supabase/sql/0015_lev_themes_sahar.sql",
  "supabase/sql/0016_intervention_team_scope.sql",
  "supabase/sql/0017_lev_mockup_intervention_titles.sql",
];

function resolveConnectionString() {
  const raw =
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    "";
  if (!raw) return null;
  // vercel env pull may wrap values in quotes
  let value = raw;
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  // Strip URL ssl flags; configure TLS on the pg Client instead.
  // Newer `pg` treats sslmode=require as verify-full and fails on marketplace certs.
  try {
    const u = new URL(value);
    for (const key of [
      "sslmode",
      "ssl",
      "sslrootcert",
      "sslcert",
      "sslkey",
      "uselibpqcompat",
    ]) {
      u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return value;
  }
}

function redact(msg) {
  return String(msg).replace(/[A-Za-z0-9+/=_-]{20,}/g, "[redacted]");
}

async function main() {
  if (!APPLY) {
    console.log("apply-golive-sql: skipped (set APPLY_GOLIVE_SQL=1 to run)");
    return;
  }

  const connectionString = resolveConnectionString();
  if (!connectionString) {
    throw new Error(
      "APPLY_GOLIVE_SQL=1 but POSTGRES_URL / POSTGRES_URL_NON_POOLING is missing",
    );
  }

  console.log("apply-golive-sql: starting C0 → 0017");

  const client = new pg.Client({
    connectionString,
    // Explicitly accept Supabase/Vercel marketplace cert chain.
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    for (const rel of FILES) {
      const full = path.join(ROOT, rel);
      if (!fs.existsSync(full)) {
        throw new Error(`Missing SQL file: ${rel}`);
      }
      const sql = fs.readFileSync(full, "utf8");
      console.log(`→ running ${rel} (${sql.length} chars)`);
      const started = Date.now();
      await client.query(sql);
      console.log(`✓ ${rel} ok in ${Date.now() - started}ms`);
    }

    const verify = await client.query(`
      select
        (select count(*)::int from public.registrations r
           join public.organizations o on o.id = r.org_id
          where o.slug = 'lev-groep') as regs,
        (select count(*)::int from public.teams t
           join public.organizations o on o.id = t.org_id
          where o.slug = 'lev-groep' and coalesce(t.is_archived,false)=false) as active_teams,
        (select count(*)::int from public.teams t
           join public.organizations o on o.id = t.org_id
          where o.slug = 'lev-groep' and coalesce(t.is_archived,false)=true) as archived_teams,
        (select to_regclass('public.intervention_teams') is not null) as has_intervention_teams
    `);
    console.log("verify:", JSON.stringify(verify.rows[0]));
  } finally {
    await client.end().catch(() => {});
  }

  console.log("apply-golive-sql: done");
}

main().catch((err) => {
  console.error("apply-golive-sql FAILED:", redact(err?.message || err));
  process.exit(1);
});
