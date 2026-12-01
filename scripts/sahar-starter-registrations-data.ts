/**
 * Locked Sahar starter registrations (mock-up page 2).
 * Source of truth: Project store `docs/plan-starter-registraties.md` (1 dec 2026).
 *
 * No photo_credit. Exactly four rows. Taal & Tuin = 6u / 8p / 2026-05-12.
 */

export type SaharStarterRegistrationTemplate = {
  /** DB intervention name AFTER rename (PDF title). */
  interventionName: string;
  /** Previous DB name (before mock-up rename); same as interventionName when unchanged. */
  previousInterventionName: string;
  teamName: string;
  quantity: number;
  socialQuantity: number;
  happenedOn: string;
  note: string | null;
  /** Filename under STARTER_PHOTOS_DIR (store: docs/lev-intake/fotos/). */
  photoFile: string;
};

/** Idempotent rename map: current/old name → mock-up title. */
export const SAHAR_INTERVENTION_RENAMES: ReadonlyArray<{
  from: string;
  to: string;
}> = [
  { from: "Energiecoach (contactuur)", to: "Gesprek met energiecoach" },
  { from: "Repaircafé - hersteld item", to: "Repaircafé: spullen hersteld" },
  { from: "Teamfietsen (km ipv auto)", to: "Fietsen in plaats van de auto" },
];

export const SAHAR_STARTER_REGISTRATIONS: readonly SaharStarterRegistrationTemplate[] = [
  {
    interventionName: "Gesprek met energiecoach",
    previousInterventionName: "Energiecoach (contactuur)",
    teamName: "LEV Best",
    quantity: 3,
    socialQuantity: 10,
    happenedOn: "2026-11-27",
    note: null,
    photoFile: "energie_lamp.jpg",
  },
  {
    interventionName: "Repaircafé: spullen hersteld",
    previousInterventionName: "Repaircafé - hersteld item",
    teamName: "LEVgroep Helmond",
    quantity: 5,
    socialQuantity: 1,
    happenedOn: "2026-02-20",
    note: null,
    photoFile: "naaiatelier stadsleerbedrijf Helmond.jpg",
  },
  {
    interventionName: "Fietsen in plaats van de auto",
    previousInterventionName: "Teamfietsen (km ipv auto)",
    teamName: "LEV Laarbeek",
    quantity: 172,
    socialQuantity: 1,
    happenedOn: "2026-04-05",
    note: "Wijkronde en twee bezoeken op de fiets in plaats van met de auto.",
    photoFile: "mobiliteit_fietser.jpg",
  },
  {
    interventionName: "Taal & Tuin",
    previousInterventionName: "Taal & Tuin",
    teamName: "LEVgroep Helmond",
    quantity: 6,
    socialQuantity: 8,
    happenedOn: "2026-05-12",
    note: "Deelnemers oefenen Nederlands terwijl ze samen tuinieren en leren over gezond eten.",
    photoFile: "Taal en tuin Helmond - STadsleerbedrijf Helmond.jpg",
  },
] as const;
