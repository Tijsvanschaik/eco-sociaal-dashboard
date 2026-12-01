/**
 * One-shot go-live SQL runner for lev-groep (C0 → 0019).
 *
 * Safety:
 *   - No-op unless APPLY_GOLIVE_SQL=1
 *   - Requires POSTGRES_URL (or POSTGRES_URL_NON_POOLING)
 *   - Never logs connection strings or secrets
 *
 * C0 note: Supabase blocks direct DELETE on storage.objects, so photo wipe
 * uses the Storage API (service role) after the registrations DELETE.
 *
 * Missing listed files are skipped (filter) so the runner stays safe across
 * partially applied environments.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const APPLY = process.env.APPLY_GOLIVE_SQL === "1" || process.env.APPLY_GOLIVE_SQL === "true";
const SKIP_C0 = process.env.GOLIVE_SKIP_C0 === "1" || process.env.GOLIVE_SKIP_C0 === "true";
const ORG_SLUG = process.env.DEMO_ORG_SLUG ?? "lev-groep";

const SQL_AFTER_C0 = [
  "supabase/sql/0014_lev_teams_december.sql",
  "supabase/sql/0015_lev_themes_sahar.sql",
  "supabase/sql/0016_intervention_team_scope.sql",
  "supabase/sql/0017_lev_mockup_intervention_titles.sql",
  "supabase/sql/0018_lev_team_renames_statusupdate.sql",
  "supabase/sql/0019_category_default_photos.sql",
].filter((relativePath) => fs.existsSync(path.join(ROOT, relativePath)));

function resolveConnectionString() {
  const raw =
    process.env.POSTGRES_URL_NON_POOLING ||
    process.env.POSTGRES_URL ||
    process.env.DATABASE_URL ||
    "";
  if (!raw) return null;
  let value = raw;
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  try {
    const u = new URL(value);
    for (const key of ["sslmode", "ssl", "sslrootcert", "sslcert", "sslkey", "uselibpqcompat"]) {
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

async function wipeStoragePhotos(orgId) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Storage wipe needs NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY");
  }
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let removed = 0;
  let offset = 0;
  const pageSize = 100;
  for (;;) {
    const { data, error } = await supabase.storage
      .from("registrations")
      .list(orgId, { limit: pageSize, offset });
    if (error) throw error;
    const files = (data ?? []).filter((f) => f.name && f.id);
    if (files.length === 0) break;
    const paths = files.map((f) => `${orgId}/${f.name}`);
    const { error: delError } = await supabase.storage.from("registrations").remove(paths);
    if (delError) throw delError;
    removed += paths.length;
    if (files.length < pageSize) break;
    offset += pageSize;
  }
  console.log(`✓ storage wipe removed ${removed} object(s) under org prefix`);
}

async function runSqlFile(client, rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) throw new Error(`Missing SQL file: ${rel}`);
  const sql = fs.readFileSync(full, "utf8");
  console.log(`→ running ${rel} (${sql.length} chars)`);
  const started = Date.now();
  await client.query(sql);
  console.log(`✓ ${rel} ok in ${Date.now() - started}ms`);
}

async function main() {
  if (!APPLY) {
    console.log("apply-golive-sql: skipped (set APPLY_GOLIVE_SQL=1 to run)");
    return;
  }

  const connectionString = resolveConnectionString();
  if (!connectionString) {
    throw new Error("APPLY_GOLIVE_SQL=1 but POSTGRES_URL / POSTGRES_URL_NON_POOLING is missing");
  }

  console.log(
    SKIP_C0
      ? "apply-golive-sql: starting 0014→0019 (C0 skipped)"
      : "apply-golive-sql: starting C0 → 0019",
  );

  const client = new pg.Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    if (SKIP_C0) {
      console.log("→ C0 skipped (GOLIVE_SKIP_C0=1); keeping existing registrations");
    } else {
      // C0 registrations wipe (storage.objects DELETE is blocked on hosted Supabase)
      console.log("→ C0 registrations DELETE");
      const wipeRegs = await client.query(
        `
      delete from public.registrations as r
      using public.organizations as o
      where o.slug = $1
        and r.org_id = o.id
      returning r.id
      `,
        [ORG_SLUG],
      );
      console.log(`✓ C0 regs deleted: ${wipeRegs.rowCount ?? 0}`);

      const orgRes = await client.query(
        "select id::text as id from public.organizations where slug = $1 limit 1",
        [ORG_SLUG],
      );
      if (!orgRes.rows[0]?.id) throw new Error(`Org not found: ${ORG_SLUG}`);
      await wipeStoragePhotos(orgRes.rows[0].id);
    }

    for (const rel of SQL_AFTER_C0) {
      await runSqlFile(client, rel);
    }

    const verify = await client.query(
      `
      select
        (select count(*)::int from public.registrations r
           join public.organizations o on o.id = r.org_id
          where o.slug = $1) as regs,
        (select count(*)::int from public.teams t
           join public.organizations o on o.id = t.org_id
          where o.slug = $1 and coalesce(t.is_archived,false)=false) as active_teams,
        (select count(*)::int from public.teams t
           join public.organizations o on o.id = t.org_id
          where o.slug = $1 and coalesce(t.is_archived,false)=true) as archived_teams,
        (select to_regclass('public.intervention_teams') is not null) as has_intervention_teams
      `,
      [ORG_SLUG],
    );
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
