/**
 * Pre-provisions 14 Dec session users for `lev-groep` (C5b prep).
 *
 * SAFETY defaults:
 *   - DRY-RUN unless APPLY=1
 *   - Never sends magic-link / invite mail (SEND_INVITES is refused)
 *   - Does not touch platform_admins
 *   - Does not delete auth.users
 *   - Skips blocked rows (missing email)
 *   - needs_decision rows require ALLOW_PROVISIONAL=1 on APPLY
 *
 *   npx tsx scripts/sync-renee-session-users.ts
 *   APPLY=1 ALLOW_PROVISIONAL=1 npx tsx scripts/sync-renee-session-users.ts
 *   APPLY=1 DROP_OFFLIST_MEMBERSHIPS=1 npx tsx scripts/sync-renee-session-users.ts
 *
 * Off-list membership drop is opt-in and never deletes auth users.
 */

import { createReadStream, existsSync } from "node:fs";
import { createInterface } from "node:readline";
import { type SupabaseClient, createClient } from "@supabase/supabase-js";

import type { Database } from "../supabase/types/supabase";
import {
  RENEE_SESSION_PARTICIPANTS,
  type SessionParticipant,
  participantsBlocked,
  participantsReadyForProvision,
} from "./renee-deelnemers-14-dec-data";

const ORG_SLUG = process.env.DEMO_ORG_SLUG ?? "lev-groep";
const APPLY = process.env.APPLY === "1" || process.env.APPLY === "true";
const ALLOW_PROVISIONAL =
  process.env.ALLOW_PROVISIONAL === "1" || process.env.ALLOW_PROVISIONAL === "true";
const DROP_OFFLIST =
  process.env.DROP_OFFLIST_MEMBERSHIPS === "1" || process.env.DROP_OFFLIST_MEMBERSHIPS === "true";
const SEND_INVITES = process.env.SEND_INVITES === "1" || process.env.SEND_INVITES === "true";

type Db = SupabaseClient<Database>;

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

async function findUserIdByEmail(admin: Db, email: string): Promise<string | null> {
  const normalized = email.trim().toLowerCase();
  let page = 1;
  while (true) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email?.toLowerCase() === normalized);
    if (hit) return hit.id;
    if (data.users.length < 200) return null;
    page += 1;
  }
}

async function findOrCreateUserId(
  admin: Db,
  email: string,
  fullName: string,
  dryRun: boolean,
): Promise<string | null> {
  const existing = await findUserIdByEmail(admin, email);
  if (existing) {
    console.log(`   · user bestaat: ${email}`);
    return existing;
  }
  if (dryRun) {
    console.log(`   ~ DRY-RUN createUser: ${email} (${fullName})`);
    return null;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email: email.trim().toLowerCase(),
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      session_14_dec: true,
      // No pending invite stamp that would trigger onboarding mails.
      provisioned_without_invite: true,
    },
  });
  if (error || !data.user) {
    throw new Error(error?.message ?? `createUser failed for ${email}`);
  }
  console.log(`   + user aangemaakt (geen mail): ${email}`);
  return data.user.id;
}

function shouldProvision(p: SessionParticipant): boolean {
  if (!p.email) return false;
  if (p.status === "blocked") return false;
  if (p.status === "needs_decision") return ALLOW_PROVISIONAL;
  return p.status === "ready";
}

async function main(): Promise<void> {
  await loadEnvLocal();

  if (SEND_INVITES) {
    throw new Error(
      "SEND_INVITES is geweigerd in dit script. Niemand mailen tot expliciet ops/Tijs OK. " +
        "Gebruik daarna desgewenst de bestaande beheer/magic-link flow — niet dit sync-script.",
    );
  }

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
      ? "=== DRY-RUN (geen writes). Zet APPLY=1 om te provisionen (zonder mail). ==="
      : "=== APPLY mode — creates users + memberships; NO invite mail ===",
  );

  const blocked = participantsBlocked();
  const provisional = RENEE_SESSION_PARTICIPANTS.filter((p) => p.status === "needs_decision");
  const ready = RENEE_SESSION_PARTICIPANTS.filter((p) => p.status === "ready");

  console.log("→ Blockers (overslaan tot data compleet):");
  for (const p of blocked) {
    console.log(`   ✗ ${p.name}: ${p.note}`);
  }
  console.log("→ Needs decision (APPLY vereist ALLOW_PROVISIONAL=1):");
  for (const p of provisional) {
    console.log(
      `   ? ${p.name} <${p.email}> → role=${p.role} team=${p.teamName ?? "—"} | ${p.note}`,
    );
  }
  console.log("→ Ready:");
  for (const p of ready) {
    console.log(`   ✓ ${p.name} <${p.email}> → ${p.teamName} (${p.role})`);
  }

  const admin = createClient<Database>(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: org, error: orgErr } = await admin
    .from("organizations")
    .select("id, slug, name")
    .eq("slug", ORG_SLUG)
    .maybeSingle();
  if (orgErr) throw orgErr;
  if (!org) throw new Error(`Organisatie '${ORG_SLUG}' niet gevonden.`);

  const { data: teams, error: teamsErr } = await admin
    .from("teams")
    .select("id, name, is_archived")
    .eq("org_id", org.id);
  if (teamsErr) throw teamsErr;
  const teamByName = new Map((teams ?? []).map((t) => [t.name, t]));

  const { data: platformAdmins, error: paErr } = await admin
    .from("platform_admins")
    .select("user_id");
  if (paErr) throw paErr;
  const superadminIds = new Set((platformAdmins ?? []).map((r) => r.user_id));

  const provisionList = participantsReadyForProvision().filter(shouldProvision);
  if (!ALLOW_PROVISIONAL) {
    const skipped = provisional.filter((p) => p.email);
    if (skipped.length > 0) {
      console.log(
        `→ ${skipped.length} provisional overgeslagen (zet ALLOW_PROVISIONAL=1 na beslissing).`,
      );
    }
  }

  const keptEmails = new Set(
    provisionList.flatMap((p) => (p.email ? [p.email.trim().toLowerCase()] : [])),
  );

  for (const p of provisionList) {
    if (!p.email) {
      throw new Error(`${p.name}: expected email after shouldProvision filter`);
    }
    const email = p.email.trim().toLowerCase();
    console.log(`→ Provision ${p.name} <${email}>`);

    const activeTeams = (teams ?? []).filter((t) => !t.is_archived);

    let workerTeamId: string | null = null;
    if (p.role === "worker") {
      if (!p.teamName) {
        throw new Error(`${p.name}: worker zonder teamName`);
      }
      const team = teamByName.get(p.teamName);
      if (!team || team.is_archived) {
        throw new Error(`${p.name}: team '${p.teamName}' ontbreekt of is gearchiveerd`);
      }
      workerTeamId = team.id;
    }

    if (dryRun) {
      if (p.role === "admin") {
        console.log(
          `   ~ DRY-RUN membership admin + team_memberships × ${activeTeams.length} active teams`,
        );
      } else {
        console.log(`   ~ DRY-RUN membership worker / team ${p.teamName}`);
      }
      await findOrCreateUserId(admin, email, p.name, true);
      continue;
    }

    const userId = await findOrCreateUserId(admin, email, p.name, false);
    if (!userId) throw new Error(`Geen userId voor ${email}`);

    if (superadminIds.has(userId)) {
      console.log(`   · platform_admin onaangeroerd (alleen membership sync): ${email}`);
    }

    const { error: memErr } = await admin.from("memberships").upsert(
      {
        org_id: org.id,
        user_id: userId,
        role: p.role,
      },
      { onConflict: "org_id,user_id" },
    );
    if (memErr) throw memErr;

    // Locked rule: admin → ALL active teams; worker → single team.
    const teamTargets =
      p.role === "admin"
        ? activeTeams
        : workerTeamId
          ? activeTeams.filter((t) => t.id === workerTeamId)
          : [];

    if (teamTargets.length === 0) {
      throw new Error(`${p.name}: geen team_memberships targets`);
    }

    const { error: tmErr } = await admin.from("team_memberships").upsert(
      teamTargets.map((t) => ({
        org_id: org.id,
        team_id: t.id,
        user_id: userId,
      })),
      { onConflict: "team_id,user_id" },
    );
    if (tmErr) throw tmErr;

    console.log(
      p.role === "admin"
        ? `   + membership admin + ${teamTargets.length} team_memberships (all active)`
        : `   + membership worker / team ${p.teamName}`,
    );
  }

  if (DROP_OFFLIST) {
    console.log("→ DROP_OFFLIST_MEMBERSHIPS");
    const { data: members, error: mErr } = await admin
      .from("memberships")
      .select("id, user_id, role")
      .eq("org_id", org.id);
    if (mErr) throw mErr;

    for (const member of members ?? []) {
      if (superadminIds.has(member.user_id)) {
        console.log(`   · skip platform_admin membership user ${member.user_id}`);
        continue;
      }
      // Resolve email via auth admin
      const { data: userData, error: uErr } = await admin.auth.admin.getUserById(member.user_id);
      if (uErr || !userData.user?.email) {
        console.warn(`   ! kan e-mail niet resolven voor ${member.user_id}`);
        continue;
      }
      const email = userData.user.email.toLowerCase();
      if (keptEmails.has(email)) continue;

      console.log(`   - off-list membership drop: ${email}`);
      if (dryRun) continue;

      await admin
        .from("team_memberships")
        .delete()
        .eq("org_id", org.id)
        .eq("user_id", member.user_id);
      await admin.from("memberships").delete().eq("id", member.id);
    }
  } else {
    console.log("→ Off-list memberships behouden (zet DROP_OFFLIST_MEMBERSHIPS=1 om te droppen).");
  }

  console.log(
    dryRun
      ? "DRY-RUN klaar. Geen users/memberships gewijzigd. Geen mail verstuurd."
      : "APPLY klaar. Accounts provisioned zonder invite-mail. Magic link later in sessie.",
  );
}

main().catch((err) => {
  console.error("Mislukt:", err);
  process.exit(1);
});
