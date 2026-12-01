# LEV — intake voor de sessie van 14 december 2026

Vastgelegd op 1 december 2026 (Europe/Amsterdam), vóór de online afstemming van 11:30–12:30 en vóór de live sessie op 14 december.

Dit is de werkmap voor de aanpassingen die Sahar wil zien op dinsdag 8 december, en daarna samen doorlopen. Implementatie start hier niet; dit document zet bronnen, besluiten en open punten op één plek.

## Bronnen

| Bron | Wat erin staat |
| --- | --- |
| [Sessie LEV Groep](https://app.notion.com/p/425426f25f848080b3c7e01508c4dafd) | Notulen en transcript, 27 november 2026. Laatst bewerkt 27 november 2026, 11:21 (Europe/Amsterdam). |
| [LEVgroep to do’s](https://app.notion.com/p/09c426f25f8483699d1e01a74e081d15) | Korte takenlijst in Notion, deadline 1 december 2026. |
| Mail Sahar Mokamel | Instructie na het nalopen van het dashboard. Dit document volgt haar lijst waar die specifieker is dan de notulen. |
| Mail Renée Rutten | Voorlopige deelnemerslijst voor 14 december. Zie [deelnemers](deelnemers-14-december.md). |

### Bijlagen uit de mail van Sahar

Verwacht in de map `cursor context LEV`. Die map zit niet in deze werkkopie, dus de bestanden zijn hier nog niet uitgepakt.

Leg ze in `bronnen/` met deze indeling:

| Map | Inhoud |
| --- | --- |
| `bronnen/01-instructie/` | Pdf: aanpassingen, teksten, kleur per onderdeel, icoon per plek, hoofdstuk registratieformulier. |
| `bronnen/02-mockup/` | Pdf: dashboard, stap 1 “Kies je activiteit”, stap 2 “Vul je activiteit in”. Cijfers komen uit testdata. |
| `bronnen/03-logo-eco-sociaal/` | Zip: logo ECO SOCIAAL in groen en wit, beeldmerk los, svg en png. Status: voorstel. |
| `bronnen/04-huisstijl/` | Zip: logo LEVgroep, kleurcodes, iconenpakket, voorbeeldfoto’s, leesmij. |
| `bronnen/05-grafisch/` | Hartvorm, blad, patroon en confetti in groen. |
| `bronnen/06-powerpoint/` | Template Duurzaam leven voor 14 december. Dia’s over de tool komen hierin. Openingsboodschap hoort op de dia’s “Waarom eco-sociaal werken”. |

Lettertype: Google Sans Regular, Medium en Bold, via Google Fonts. Nu gebruikt de app Plus Jakarta Sans (`docs/decisions/0005-design-system.md`, `docs/design-system.md`).

## Wat er al in de app staat

Seed voor slug `lev-groep` in `supabase/sql/9000_seed.sql`.

Huidige teams: LEV Asten, LEV Best, LEV Deurne, LEV Geldrop-Mierlo, LEV Helmond, LEV Laarbeek, LEV Nuenen, LEV Son en Breugel, WIJzer Oirschot, LEV-groep centraal.

Huidige categorieën: Afval & Scheiding, Duurzame Mobiliteit, Energie & Besparing, Groen & Leefomgeving, Hergebruik & Circulair, Ontmoeting & Bewustwording. Activiteiten en factoren: `docs/lev-categorien-en-interventies.md` en ADR [`0007`](../../decisions/0007-lev-intervention-impact-factors.md).

Huisstijl nu: magenta/cream, Plus Jakarta Sans, Material Symbols. Confetti: `lib/celebration/confetti.ts`.

## Aanpassingen — dashboard

Sahar, mail. Doorvoeren vóór 14 december; zij wil het resultaat 8 december zien.

- Schrijf de organisatienaam overal als **LEVgroep**, aan elkaar. Nu staat er “LEV Groep”.
- Zet het logo **ECO SOCIAAL** in de kop. Zet het logo van LEVgroep als afzender in de voettekst. Het ECO SOCIAAL-logo is een voorstel; Ronald en Renée kijken er nog naar.
- Haal magenta/roze als hoofdkleur weg. Groen is de hoofdkleur, gekoppeld aan de expertise Duurzaam leven. Eco is groen, sociaal is paars. Hex-codes per onderdeel staan in het instructiedocument.
- Vervang Plus Jakarta Sans door Google Sans, en Material-iconen door de iconen uit het huisstijlpakket.
- Zes thema’s, elk met eigen icoon en een korte uitleg met voorbeelden:
  1. Energie
  2. Gezond leven
  3. Afval & hergebruik
  4. Mobiliteit
  5. Klimaatadaptatie
  6. Kennis delen en bewustwording
- Teams: **LEV Asten**, **LEV Geldrop-Mierlo** en **LEV Son en Breugel** eruit. **LEV Waalre** erbij. Elke teamnaam begint met “LEV”.
- Foto’s op kaarten in 4:3, plus een regel voor de naam van de fotograaf. Zonder foto: standaardfoto per thema.
- Bedankmoment: confetti in harten en bladeren, in groen en paars.
- Testdata: testteksten en testfoto’s weg, zodat de tellers in januari op nul beginnen. De mock-up gebruikt nog wel de huidige testdata als voorbeeld. Wis pas na de demo van 8 december, vóór 1 januari 2027. `9000_seed.sql` is destructief voor slug `lev-groep` en hoort niet op een omgeving met echte accounts.

### Thema’s ten opzichte van de huidige seed

| Nu in de seed | Voorstel Sahar |
| --- | --- |
| Energie & Besparing | Energie |
| Groen & Leefomgeving (deels) plus gezondheid/voeding | Gezond leven. Gezondheidsbevordering en voeding zijn samengevoegd. Taal & Tuin staat hieronder. Nieuwe activiteiten in voorstel: Wandelen met inwoners, Samen koken. |
| Afval & Scheiding plus Hergebruik & Circulair | Afval & hergebruik. Opruimactie staat hieronder. |
| Duurzame Mobiliteit | Mobiliteit |
| Groen & Leefomgeving (deels) | Klimaatadaptatie |
| Ontmoeting & Bewustwording | Kennis delen en bewustwording |

De volledige activiteitennamen in gewone taal staan in het instructiedocument. Voorbeeld: “Gesprek met energiecoach” in plaats van “Energiecoach (contactuur)”.

In de notulen heetten de zes thema’s nog bewustwording, circulariteit, energie, gezondheidsbevordering en voeding, klimaatadaptatie en mobiliteit. De rij “Green Deal Zorg MRE 3.0 - 2025-2026” hoort er niet bij. Sahars namen hierboven zijn de lijst om na te lopen; Ronald en Renée bevestigen ze nog.

## Aanpassingen — Activiteit registreren

- Twee stappen: eerst de activiteit kiezen, dan invullen.
- Filter als knoppen met icoon en themanaam. Nu zijn het gekleurde blokjes zonder tekst, en twee hebben hetzelfde icoon.
- Activiteiten gegroepeerd per thema, korte namen in gewone taal.
- Vragen in gewone taal: “Hoeveel uur heb je besteed?” en “Hoeveel mensen heb je bereikt?”. De eenheid volgt de activiteit; “uur” geldt waar de activiteit in uren gaat. De volledige formulering per activiteit staat in het document.
- “Niet verplicht” in plaats van “optioneel”.
- “Laat zien wat jullie hebben gedaan” in plaats van “Laat de community zien wat je hebt bereikt”.
- Gekozen activiteit en gekozen team in donkergroen met een vinkje.
- Privacy: twee verplichte vinkjes vóór opslaan. De tekst staat in het document.

Uit de notulen, nog niet herhaald in de mail: tijdens de sessie vullen we per locatie de activiteiten, zodat iemand geen waslijst van dertig activiteiten ziet. Of dat een filter op team wordt of een kortere gedeelde lijst, ligt nog open tot het instructiedocument en de mock-up er zijn.

Avatars op het eiland: donkergroen van Duurzaam leven, informele mix. Geen aparte bedrijfskleding. Oirschot heeft een eigen blauwe branding; die gebruiken we niet voor deze poppetjes.

## Accounts voor 14 december

Voorlopige lijst: [deelnemers-14-december.md](deelnemers-14-december.md). Iedereen logt in via QR en zet de tool als webapp op het homescreen. Er kunnen nog mensen uit Deurne en Waalre bijkomen. De adressen blijven in de mail van Renée; deze repo is publiek.

Accounts aanmaken wacht tot de lijst stabiel is en de teamnamen voor Oirschot en centraal bekend zijn.

## Pilot (context, geen bouwwerk voor 8 december)

- Sessie 14 december, 15:00–16:00, Kadans buurthuis in Best, daarna kerstbijeenkomst.
- Pilot vanaf 1 januari 2027, evaluatie rond 1 april 2027.
- Doel Q1: 12 registraties met foto.
- Intranet: Sahar praat bij op 8 december over de plek op het nieuwe AFAS-intranet (live 1 januari 2027). Live feed op schermen komt later.

## Open punten

### Wachten op de bijlagen

- Kleurcode per schermonderdeel.
- Icoon per plek, en de standaardfoto per thema.
- Volledige activiteitenlijst met nieuwe namen.
- Tekst van de twee privacy-vinkjes.
- Uitleg per thema.
- Bevestiging of de vraag altijd “Hoeveel uur…” is, of meebeweegt met km, stuk en kg.

### Vragen van Sahar aan Thijs

- Waarom de sociale score per activiteit een andere factor heeft (voorbeeld 1,13). Kort antwoord staat hieronder; de definitieve uitleg schrijft zij.
- Menu en mobiele weergave delen. Die heeft zij nog niet gezien.
- Rekenwaarden bepalen voor “Wandelen met inwoners” en “Samen koken”.

### Vragen van Sahar aan Ronald en Renée

- Themanamen, uitleg per thema en nieuwe activiteitennamen nalopen.
- Past het logo ECO SOCIAAL bij wat eco-sociaal werken moet uitstralen?
- Hoe heten “WIJzer Oirschot” en “LEV-groep centraal” in de tool? De regel “elke teamnaam begint met LEV” botst met WIJzer, tot zij een naam kiezen.
- Openingsboodschap voor 14 december, op de PowerPoint-dia’s “Waarom eco-sociaal werken”.

### Nog niet genoemd in de mail, wel in de seed

- **LEV Nuenen** staat in de seed en staat niet op de verwijderlijst. Bevestigen of die blijft.

## Antwoordconcept — sociale score

Voor Sahar, op basis van ADR 0007. De score op een registratie is `aantal mensen × sociale-score-factor` van die activiteit. De factor is een interne weging, geen landelijke norm. Hij verschilt omdat activiteiten niet hetzelfde soort contact zijn:

| Band | Wanneer |
| --- | --- |
| ongeveer 0–0,4 | Kort contact naast een andere taak, zoals een teamrit. |
| ongeveer 0,5–0,9 | Bewoners informeren, zonder dat de relatie het doel is. |
| ongeveer 1,0–1,2 | Vast bewonerscontact: coach, spreekuur, advies. 1,13 zit hier (in de seed: kierenjagers). |
| ongeveer 1,3–1,6 | Buurt of netwerk opbouwen. |
| ongeveer 1,7–2,0 | Programma’s waarin nabijheid tussen groepen het doel is, zoals Taal & Tuin. |

CO₂-factor en sociale factor zijn twee aparte gewichten. Een energiecoach-uur telt zwaarder op CO₂; een tuin- of taaluur telt zwaarder op sociaal.

“Wandelen met inwoners” en “Samen koken” krijgen pas een factor als de eenheid vaststaat (uur, en personen als sociale eenheid, past bij de rest van de seed) en Ronald en Renée het thema Gezond leven bevestigen.
