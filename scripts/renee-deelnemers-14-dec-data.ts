/**
 * Renée participant list for 14 Dec session (C5b) — locked go-live 2026-12-01.
 * Source: Project store `docs/renee-deelnemers-14-dec.md` + go-live decisions.
 *
 * Rule: role=admin → attach to ALL active teams for the org (script-enforced).
 * Do NOT invent emails. SEND_INVITES stays off.
 */

export type SessionUserRole = "admin" | "worker";

export type SessionParticipant = {
  name: string;
  email: string | null;
  /**
   * Primary team for workers. For admins this may be null — sync attaches
   * admins to every active team regardless of teamName.
   */
  teamName: string | null;
  role: SessionUserRole;
  status: "ready" | "blocked" | "needs_decision";
  note: string;
};

export const RENEE_SESSION_PARTICIPANTS: readonly SessionParticipant[] = [
  {
    name: "Nicole Reker",
    email: "n.reker@wijzer-oirschot.nl",
    teamName: "WIJzer Oirschot",
    role: "worker",
    status: "ready",
    note: "Mail: Oirschot → WIJzer Oirschot",
  },
  {
    name: "Uma Bachu",
    email: "u.bachoe@wijzer-oirschot.nl",
    teamName: "WIJzer Oirschot",
    role: "worker",
    status: "ready",
    note: "Mail: Oirschot → WIJzer Oirschot",
  },
  {
    name: "Lara Tamarinof",
    email: "lara.tamarinof@levgroep.nl",
    teamName: "LEVgroep Helmond",
    role: "worker",
    status: "ready",
    note: "LEVgroep Helmond",
  },
  {
    name: "Bart Drouen",
    email: "bart.drouen@levgroep.nl",
    teamName: "LEV Laarbeek",
    role: "worker",
    status: "ready",
    note: "LEV Laarbeek",
  },
  {
    name: "Loes van de Steeg",
    email: "loes.vandesteeg@levgroep.nl",
    teamName: "LEV Laarbeek",
    role: "worker",
    status: "ready",
    note: "LEV Laarbeek",
  },
  {
    name: "Mervyn Dreesen",
    email: "mervyn.dreesen@levgroep.nl",
    teamName: "LEVgroep Helmond",
    role: "worker",
    status: "ready",
    note: "LEVgroep Helmond",
  },
  {
    name: "Jos van Spelde",
    email: "jos.vanspelde@levgroep.nl",
    teamName: "LEV Best",
    role: "worker",
    status: "ready",
    note: "LEV Best",
  },
  {
    name: "Ron Krielen",
    email: "ron.krielen@levgroep.nl",
    teamName: null,
    role: "admin",
    status: "ready",
    note: "Go-live: org admin → all active teams (not centraal-only)",
  },
  {
    name: "Ronald van Litsenburg",
    email: "ronald.vanlitsenburg@levgroep.nl",
    teamName: null,
    role: "admin",
    status: "ready",
    note: "Go-live: manager = org admin → all active teams",
  },
  {
    name: "Sahar Mokamel",
    email: "sahar.mokamel@levgroep.nl",
    teamName: null,
    role: "admin",
    status: "ready",
    note: "Go-live: admin → all active teams",
  },
  {
    name: "Renée Rutten",
    email: "r.rutten@wijzer-oirschot.nl",
    teamName: null,
    role: "admin",
    status: "ready",
    note: "Go-live: admin → all active teams",
  },
] as const;

export function participantsReadyForProvision(
  rows: readonly SessionParticipant[] = RENEE_SESSION_PARTICIPANTS,
): SessionParticipant[] {
  return rows.filter((p) => p.email && (p.status === "ready" || p.status === "needs_decision"));
}

export function participantsBlocked(
  rows: readonly SessionParticipant[] = RENEE_SESSION_PARTICIPANTS,
): SessionParticipant[] {
  return rows.filter((p) => p.status === "blocked" || !p.email);
}

export function participantsAdmins(
  rows: readonly SessionParticipant[] = RENEE_SESSION_PARTICIPANTS,
): SessionParticipant[] {
  return rows.filter((p) => p.role === "admin" && p.email);
}
