/**
 * Provisional Renée participant list for 14 Dec session (C5b).
 * Source: Project store `docs/renee-deelnemers-14-dec.md` (mail 2026-12-01).
 *
 * Do NOT invent missing emails. Blockers stay blockers until filled in.
 */

export type SessionUserRole = "admin" | "worker";

export type SessionParticipant = {
  name: string;
  email: string | null;
  /** Team name as it exists in DB after C1 (or null if unknown). */
  teamName: string | null;
  role: SessionUserRole;
  /** Why this row may be blocked / provisional. */
  status: "ready" | "blocked" | "needs_decision";
  note: string;
};

/**
 * Ron → provisional LEV-groep centraal (needs_decision).
 * Ronald → provisional admin (needs_decision whether manager = org admin).
 * Sahar / Renée → blocked (email missing).
 */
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
    teamName: "LEV Helmond",
    role: "worker",
    status: "ready",
    note: "LEV Helmond",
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
    teamName: "LEV Helmond",
    role: "worker",
    status: "ready",
    note: "LEV Helmond",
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
    teamName: "LEV-groep centraal",
    role: "worker",
    status: "needs_decision",
    note: "Mail: innovatie — provisional map to LEV-groep centraal until innovatie-team decision",
  },
  {
    name: "Ronald van Litsenburg",
    email: "ronald.vanlitsenburg@levgroep.nl",
    teamName: null,
    role: "admin",
    status: "needs_decision",
    note: "Mail: Manager — provisional org admin; confirm manager=admin before APPLY",
  },
  {
    name: "Sahar Mokamel",
    email: null,
    teamName: null,
    role: "worker",
    status: "blocked",
    note: "E-mail ontbreekt — niet provisionen tot adres bekend is",
  },
  {
    name: "Renée Rutten",
    email: null,
    teamName: null,
    role: "worker",
    status: "blocked",
    note: "E-mail ontbreekt — niet provisionen tot adres bekend is",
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
