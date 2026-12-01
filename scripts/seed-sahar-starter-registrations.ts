/**
 * Seeds exactly four Sahar mock-up “Recente activiteiten” for `lev-groep`.
 *
 * SAFETY:
 *   - Defaults to DRY RUN (no writes). Pass APPLY=1 to mutate.
 *   - Do NOT run against live until explicit user OK (see go-live plan).
 *   - Never sends email. No photo_credit.
 *
 *   npx tsx scripts/seed-sahar-starter-registrations.ts
 *   APPLY=1 STARTER_PHOTOS_DIR=/path/to/fotos npx tsx scripts/seed-sahar-starter-registrations.ts
 *   APPLY=1 STARTER_CLEAR=1 STARTER_PHOTOS_DIR=... npx tsx scripts/seed-sahar-starter-registrations.ts
 *
 * STARTER_PHOTOS_DIR: folder with the four JPG filenames from the locked plan
 *   (Project store: docs/lev-intake/fotos/).
 *
 * Requires .env.local: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 * Prerequisites on DB: C0 wipe + 0014–0017 applied; each target team has ≥1 membership.
 */

import { randomUUID } from "node:crypto";
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { type SupabaseClient, createClient } from "@supabase/supabase-js";
import sharp from "sharp";

import { calculateCo2, calculateSocialScore } from "../lib/impact";
import { REGISTRATIONS_BUCKET } from "../lib/registrations/photo-upload";
import type { Database } from "../supabase/types/supabase";
import {
  SAHAR_INTERVENTION_RENAMES,
  SAHAR_STARTER_REGISTRATIONS,
} from "./sahar-starter-registrations-data";

const ORG_SLUG = process.env.DEMO_ORG_SLUG ?? "lev-groep";
const APPLY = process.env.APPLY === "1" || process.env.APPLY === "true";
const CLEAR = process.env.STARTER_CLEAR === "1" || process.env.STARTER_CLEAR === "true";
const PHOTOS_DIR = process.env.STARTER_PHOTOS_DIR?.trim() || "";

async function loadEnvLocal(): Promise<void> {
  const envPath = ".env.local";
  if (!existsSync(envPath)) return;
  const rl = createInterface({ input: createReadStream(envPath) });
  for await (const raw of rl) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    const key = match[1];
    const valueRaw = match[2];
    if (!key || valueRaw === undefined) continue;
    const value = valueRaw.replace(/^['"]|['"]$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}

async function processPhotoToJpeg43(sourcePath: string): Promise<Buffer> {
  const image = sharp(await readFile(sourcePath), { failOn: "none" });
  const meta = await image.metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  if (width < 4 || height < 3) {
    throw new Error(`Foto te klein of onleesbaar: ${sourcePath}`);
  }

  const targetRatio = 4 / 3;
  const currentRatio = width / height;
  let left = 0;
  let top = 0;
  let cropW = width;
  let cropH = height;

  if (currentRatio > targetRatio) {
    cropW = Math.round(height * targetRatio);
    left = Math.round((width - cropW) / 2);
  } else if (currentRatio < targetRatio) {
    cropH = Math.round(width / targetRatio);
    top = Math.round((height - cropH) / 2);
  }

  // Re-encode JPEG → strips EXIF/metadata by default.
  return image
    .extract({ left, top, width: cropW, height: cropH })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

async function renameInterventions(
  admin: SupabaseClient<Database>,
  orgId: string,
  dryRun: boolean,
): Promise<void> {
  for (const { from, to } of SAHAR_INTERVENTION_RENAMES) {
    const { data: existingTo } = await admin
      .from("interventions")
      .select("id")
      .eq("org_id", orgId)
      .eq("name", to)
      .maybeSingle();
    if (existingTo) {
      console.log(`   · rename skip (al aanwezig): ${to}`);
      continue;
    }

    const { data: fromRow } = await admin
      .from("interventions")
      .select("id")
      .eq("org_id", orgId)
      .eq("name", from)
      .maybeSingle();
    if (!fromRow) {
      console.warn(`   ! rename bron ontbreekt: ${from}`);
      continue;
    }

    if (dryRun) {
      console.log(`   ~ DRY-RUN rename: ${from} → ${to}`);
      continue;
    }

    const { error } = await admin.from("interventions").update({ name: to }).eq("id", fromRow.id);
    if (error) throw error;
    console.log(`   + renamed: ${from} → ${to}`);
  }
}

async function clearStarterRegistrations(
  admin: SupabaseClient<Database>,
  orgId: string,
  tuples: Array<{ interventionId: string; teamId: string; happenedOn: string }>,
  dryRun: boolean,
): Promise<void> {
  const { data: rows, error } = await admin
    .from("registrations")
    .select("id, photo_path, intervention_id, team_id, happened_on")
    .eq("org_id", orgId)
    .in("intervention_id", [...new Set(tuples.map((t) => t.interventionId))])
    .in("team_id", [...new Set(tuples.map((t) => t.teamId))])
    .in("happened_on", [...new Set(tuples.map((t) => t.happenedOn))]);
  if (error) throw error;

  const matched = (rows ?? []).filter((row) =>
    tuples.some(
      (t) =>
        t.interventionId === row.intervention_id &&
        t.teamId === row.team_id &&
        t.happenedOn === row.happened_on,
    ),
  );

  console.log(`   STARTER_CLEAR: ${matched.length} matching registration(s)`);
  if (dryRun || matched.length === 0) return;

  const photoPaths = matched
    .map((r) => r.photo_path)
    .filter((p): p is string => typeof p === "string" && p.length > 0);
  if (photoPaths.length > 0) {
    const { error: storageErr } = await admin.storage.from(REGISTRATIONS_BUCKET).remove(photoPaths);
    if (storageErr) {
      console.warn(`   ! storage remove: ${storageErr.message}`);
    }
  }

  const { error: delErr } = await admin
    .from("registrations")
    .delete()
    .in(
      "id",
      matched.map((r) => r.id),
    );
  if (delErr) throw delErr;
}

async function main(): Promise<void> {
  await loadEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY moeten beschikbaar zijn (bv. via .env.local).",
    );
  }

  const dryRun = !APPLY;
  console.log(
    dryRun
      ? "=== DRY-RUN (geen writes). Zet APPLY=1 om uit te voeren. ==="
      : "=== APPLY mode — schrijft naar de database ===",
  );
  if (!dryRun) {
    console.log("WAARSCHUWING: alleen uitvoeren na expliciet user-OK + C0–0017 op deze omgeving.");
  }

  const admin = createClient<Database>(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: org, error: orgErr } = await admin
    .from("organizations")
    .select("id, name, slug")
    .eq("slug", ORG_SLUG)
    .maybeSingle();
  if (orgErr) throw orgErr;
  if (!org) throw new Error(`Organisatie '${ORG_SLUG}' niet gevonden.`);

  console.log(`→ Org ${org.slug} (${org.id})`);
  console.log("→ Interventie-renames (mock-up titels)");
  await renameInterventions(admin, org.id, dryRun);

  const neededTeamNames = [...new Set(SAHAR_STARTER_REGISTRATIONS.map((t) => t.teamName))];
  const neededInterventionNames = [
    ...new Set(SAHAR_STARTER_REGISTRATIONS.map((t) => t.interventionName)),
  ];

  const { data: teams, error: teamsErr } = await admin
    .from("teams")
    .select("id, name, is_archived")
    .eq("org_id", org.id)
    .in("name", neededTeamNames);
  if (teamsErr) throw teamsErr;

  const teamByName = new Map((teams ?? []).map((t) => [t.name, t]));
  for (const name of neededTeamNames) {
    const team = teamByName.get(name);
    if (!team) throw new Error(`Team ontbreekt: ${name}`);
    if (team.is_archived) throw new Error(`Team is gearchiveerd: ${name}`);
  }

  const { data: interventions, error: intErr } = await admin
    .from("interventions")
    .select("id, name, co2_factor_kg, social_score_factor, is_archived")
    .eq("org_id", org.id)
    .in("name", neededInterventionNames);
  if (intErr) throw intErr;

  // In dry-run before renames applied, also accept previous names for planning.
  const { data: previousInterventions } = dryRun
    ? await admin
        .from("interventions")
        .select("id, name, co2_factor_kg, social_score_factor, is_archived")
        .eq("org_id", org.id)
        .in(
          "name",
          SAHAR_STARTER_REGISTRATIONS.map((t) => t.previousInterventionName),
        )
    : {
        data: [] as Array<{
          id: string;
          name: string;
          co2_factor_kg: number;
          social_score_factor: number;
          is_archived: boolean;
        }>,
      };

  const interventionByName = new Map(
    [...(interventions ?? []), ...(previousInterventions ?? [])].map((i) => [i.name, i]),
  );

  const teamIds = neededTeamNames.map((n) => {
    const team = teamByName.get(n);
    if (!team) throw new Error(`Team ontbreekt: ${n}`);
    return team.id;
  });

  const { data: memberships, error: tmErr } = await admin
    .from("team_memberships")
    .select("team_id, user_id")
    .eq("org_id", org.id)
    .in("team_id", teamIds);
  if (tmErr) throw tmErr;

  const userByTeamId = new Map<string, string>();
  for (const row of memberships ?? []) {
    if (!userByTeamId.has(row.team_id)) userByTeamId.set(row.team_id, row.user_id);
  }

  console.log("→ Plan (4 starterregs):");
  const planRows: Array<{
    template: (typeof SAHAR_STARTER_REGISTRATIONS)[number];
    teamId: string;
    userId: string;
    interventionId: string;
    co2: number;
    social: number;
  }> = [];

  for (const template of SAHAR_STARTER_REGISTRATIONS) {
    const team = teamByName.get(template.teamName);
    if (!team) {
      throw new Error(`Team ontbreekt in map: ${template.teamName}`);
    }
    const intervention =
      interventionByName.get(template.interventionName) ??
      interventionByName.get(template.previousInterventionName);
    if (!intervention) {
      throw new Error(
        `Interventie ontbreekt: ${template.interventionName} (of oud: ${template.previousInterventionName}). Run 0017 / renames eerst.`,
      );
    }
    if (intervention.is_archived) {
      throw new Error(`Interventie gearchiveerd: ${intervention.name}`);
    }
    const userId = userByTeamId.get(team.id);
    if (!userId) {
      throw new Error(
        `Geen team_memberships voor ${template.teamName}. Provision users eerst of wijs een member toe.`,
      );
    }

    const co2 = calculateCo2(template.quantity, Number(intervention.co2_factor_kg));
    const social = calculateSocialScore(
      template.socialQuantity,
      Number(intervention.social_score_factor ?? 0),
    );

    console.log(
      `   - ${template.happenedOn} | ${template.teamName} | ${template.interventionName} | ` +
        `${template.quantity}/${template.socialQuantity} → ${co2} kg · ${social} pt | foto=${template.photoFile}`,
    );

    planRows.push({
      template,
      teamId: team.id,
      userId,
      interventionId: intervention.id,
      co2,
      social,
    });
  }

  if (CLEAR) {
    console.log("→ STARTER_CLEAR");
    await clearStarterRegistrations(
      admin,
      org.id,
      planRows.map((r) => ({
        interventionId: r.interventionId,
        teamId: r.teamId,
        happenedOn: r.template.happenedOn,
      })),
      dryRun,
    );
  }

  if (dryRun) {
    console.log("→ DRY-RUN klaar. Geen inserts/uploads.");
    if (!PHOTOS_DIR) {
      console.log("   Tip: zet STARTER_PHOTOS_DIR voor APPLY (store: docs/lev-intake/fotos/).");
    }
    return;
  }

  if (!PHOTOS_DIR) {
    throw new Error("STARTER_PHOTOS_DIR is verplicht bij APPLY=1.");
  }
  if (!existsSync(PHOTOS_DIR)) {
    throw new Error(`STARTER_PHOTOS_DIR bestaat niet: ${PHOTOS_DIR}`);
  }

  console.log("→ Foto’s crop 4:3 + EXIF strip + upload + insert");
  for (const row of planRows) {
    const photoPath = path.join(PHOTOS_DIR, row.template.photoFile);
    if (!existsSync(photoPath)) {
      throw new Error(`Foto ontbreekt: ${photoPath}`);
    }

    const jpeg = await processPhotoToJpeg43(photoPath);
    if (jpeg.byteLength > 5 * 1024 * 1024) {
      throw new Error(`Foto > 5 MB na compressie: ${row.template.photoFile}`);
    }

    const storagePath = `${org.id}/${row.userId}/${randomUUID()}.jpg`;
    const { error: upErr } = await admin.storage
      .from(REGISTRATIONS_BUCKET)
      .upload(storagePath, jpeg, {
        contentType: "image/jpeg",
        upsert: false,
        cacheControl: "3600",
      });
    if (upErr) throw upErr;

    const { error: insErr } = await admin.from("registrations").insert({
      org_id: org.id,
      team_id: row.teamId,
      user_id: row.userId,
      intervention_id: row.interventionId,
      quantity: row.template.quantity,
      social_quantity: row.template.socialQuantity,
      happened_on: row.template.happenedOn,
      note: row.template.note,
      photo_path: storagePath,
      co2_kg_cached: row.co2,
      social_score_cached: row.social,
    });
    if (insErr) {
      await admin.storage.from(REGISTRATIONS_BUCKET).remove([storagePath]);
      throw insErr;
    }
    console.log(`   + inserted ${row.template.interventionName} (${storagePath})`);
  }

  console.log("Klaar: precies 4 starterregs. LEV Waalre ongemoeid. Geen photo_credit.");
}

main().catch((err) => {
  console.error("Mislukt:", err);
  process.exit(1);
});
