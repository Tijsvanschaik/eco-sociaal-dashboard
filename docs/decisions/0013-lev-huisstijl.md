---
Status: accepted
Datum: 2026-12-01
---

# ADR 0013: LEVgroep huisstijl (Package A)

## Context

ADR 0005 introduceerde een Stitch/CFTF magenta-palette, Plus Jakarta Sans en
Material Symbols als platformbrand. LEVgroep levert nu een eigen huisstijl
(groen/paars, Google Sans, ECO SOCIAAL + LEVgroep logos, iconenpakket). De
Sahar mock-up geeft look + copy; layout/compositie blijft zoals de huidige app.

## Beslissing

- **Primary-CTA = groen** (`#5B7711` / dim `#485F09` / container `#EDF7D9`).
- **Paars alleen voor sociaal** (`#4C1365` / container `#F3EAFA`) via
  `--tertiary` / `--tertiary-container`.
- **Google Sans** via `next/font/local` (Regular/Medium/Bold) als `--font-sans`.
- **ECO SOCIAAL** wordmark in product-header/login; **LEVgroep** wordmark at
  sidebar top (clover mark when collapsed) and on public/kiosk footers.
- Chrome surfaces stay near-white (`--surface-container-low`); full mint
  `#EDF7D9` is reserved for `--primary-container` (welcome band, eco tiles).
- **CFTF-logo volledig uit product-UI** (incl. e-mailafzenderregel → LEVgroep).
- Iconen: LEVgroep SVG-pakket waar gemapt; Material Symbols alleen als fallback
  (`components/ui/icon.tsx`).
- Geen layout-herbouw; geen registratiewizard (B) of DB/org-renames (C).

## Gevolgen

+ TV/embed/public surfaces meekleurend via tokens.
+ Eco/sociaal semantiek: eco → primary (groen), sociaal → tertiary (paars).
- Instructie-PDF ontbreekt nog; thema-/activiteit-copy blijft deels bij Package C.
- Dark mode blijft pragmatisch tot er een LEVgroep dark-ontwerp is.

## Relatie tot ADR 0005

ADR 0005 blijft historisch relevant voor shadcn-tokenmapping. De concrete
kleuren, fonts en merkchrome uit 0005 zijn hiermee vervangen.
