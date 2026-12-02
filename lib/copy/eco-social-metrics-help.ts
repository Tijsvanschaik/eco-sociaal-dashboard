export type MetricsHelpSection = {
  body: string;
  title: string;
};

export type MetricsHelpContent = {
  footer?: string;
  paragraphs: string[];
  sections?: MetricsHelpSection[];
  title: string;
};

export const INTERVENTIONS_OVERVIEW_HELP: MetricsHelpContent = {
  title: "Activiteiten",
  paragraphs: [
    "Een activiteit is iets dat een medewerker kan kiezen bij het registreren, bijvoorbeeld Energiecoach of Repaircafé.",
    "Er zijn twee getallen: één voor klimaat (tijd, km, stuks of kg) en één voor mensen.",
    "Het klimaatgetal bepaalt hoeveel CO₂ we tellen. Het mensengetal bepaalt de sociale score op het dashboard.",
  ],
};

export const ECO_UNIT_COLUMN_HELP: MetricsHelpContent = {
  title: "Klimaat-eenheid",
  paragraphs: [
    "Dit is het label bij het eerste getal: uur, km, stuk of kg.",
    "Medewerkers vullen dit in voor de gekozen activiteit.",
  ],
};

export const CO2_FACTOR_COLUMN_HELP: MetricsHelpContent = {
  title: "CO₂ per eenheid",
  paragraphs: [
    "Hoeveel kilo CO₂ telt één uur, km, stuk of kg mee.",
    "Voorbeeld: 2 uur × 0,15 = 0,30 kg CO₂.",
  ],
};

export const SOCIAL_UNIT_COLUMN_HELP: MetricsHelpContent = {
  title: "Mensen-eenheid",
  paragraphs: [
    "Dit is het label bij het tweede getal. Bij LEVgroep is dat bijna altijd personen.",
    "Tel deelnemers of bewoners — niet dezelfde uren of kilometers nog een keer.",
  ],
};

export const SOCIAL_SCORE_COLUMN_HELP: MetricsHelpContent = {
  title: "Gewicht per persoon",
  paragraphs: [
    "Hoe zwaar telt één persoon mee op de sociale score. Standaard is 1,0.",
    "Voorbeeld: 10 mensen × 1,0 = 10 punten op het dashboard.",
  ],
};

export const INTERVENTION_ECO_SECTION_HELP: MetricsHelpContent = {
  title: "Klimaat instellen",
  paragraphs: [
    "Kies waar medewerkers op tellen: uren, km, stuks of kg.",
    "Vul ook in hoeveel kilo CO₂ één eenheid waard is.",
  ],
};

export const INTERVENTION_SOCIAL_SECTION_HELP: MetricsHelpContent = {
  title: "Mensen instellen",
  paragraphs: [
    "Meestal tellen we aanwezige personen. Tel geen medewerkers mee.",
    "Het gewicht (standaard 1,0) bepaalt hoe zwaar één persoon meetelt.",
  ],
};

export const QUANTITIES_PANEL_HELP: MetricsHelpContent = {
  title: "Twee getallen",
  paragraphs: [
    "Vul twee dingen in: hoeveel je hebt gedaan, en hoeveel mensen meededen.",
  ],
  sections: [
    {
      title: "Tijd of hoeveelheid",
      body: "Bijvoorbeeld uren, kilometers of stuks. Het label staat naast het vakje.",
    },
    {
      title: "Mensen",
      body: "Tel deelnemers of bewoners. Tel jezelf en collega’s niet mee.",
    },
  ],
  footer: "Zo laten we samen zien wat jullie doen.",
};

const ECO_UNIT_HINTS: Record<string, string> = {
  uur: "Tel hoeveel uur je aan deze activiteit hebt besteed. Halve uren mag, bijvoorbeeld 0,5.",
  km: "Tel kilometers die je duurzaam deed in plaats van met de auto.",
  stuk: "Tel het aantal keren, spullen of stappen, zoals in de activiteitsnaam staat.",
  kg: "Tel het gewicht in kilo’s (of een afgesproken schatting).",
};

const SOCIAL_UNIT_HINTS_BY_ECO: Record<string, string> = {
  uur: "Tel hoeveel mensen meededen of je hebt bereikt. Vul hier geen uren in.",
  km: "Tel hoeveel mensen je hierdoor hebt bereikt. Alleen zelf gereden? Vul 1 in.",
  stuk: "Tel hoeveel mensen erbij waren per keer of bijeenkomst.",
  kg: "Tel hoeveel mensen meehielpen of aanwezig waren. Niet het gewicht.",
};

const DEFAULT_ECO_HINT =
  "Kijk naar het label naast het vakje. Vul daar het juiste getal in.";

const DEFAULT_SOCIAL_HINT =
  "Tel mensen die meededen of die je hebt bereikt. Meestal zijn dit personen.";

export function getEcoQuantityHelp(ecoUnit?: string): MetricsHelpContent {
  const normalized = ecoUnit?.trim().toLowerCase();
  const unitHint = normalized ? ECO_UNIT_HINTS[normalized] : undefined;

  return {
    title: "Hoeveel heb je gedaan?",
    paragraphs: [
      unitHint ?? DEFAULT_ECO_HINT,
      "Met dit getal rekenen we uit hoeveel CO₂ jullie hebben bespaard.",
    ],
  };
}

export function getSocialQuantityHelp(ecoUnit?: string): MetricsHelpContent {
  const normalized = ecoUnit?.trim().toLowerCase();
  const unitHint = normalized ? SOCIAL_UNIT_HINTS_BY_ECO[normalized] : undefined;

  return {
    title: "Hoeveel mensen?",
    paragraphs: [
      "Tel hoeveel mensen meededen of je hebt bereikt.",
      unitHint ?? DEFAULT_SOCIAL_HINT,
    ],
  };
}

/** Field label for the eco quantity input (Sahar wording for hours). */
export function getEcoQuantityLabel(ecoUnit?: string): string {
  const normalized = ecoUnit?.trim().toLowerCase();
  switch (normalized) {
    case "km":
      return "Hoeveel kilometer heb je gedaan?";
    case "stuk":
      return "Hoeveel stuks?";
    case "kg":
      return "Hoeveel kilo?";
    case "uur":
    default:
      return "Hoeveel uur heb je besteed?";
  }
}

/** Field label for the social quantity input (Sahar wording). */
export function getSocialQuantityLabel(): string {
  return "Hoeveel mensen heb je bereikt?";
}
