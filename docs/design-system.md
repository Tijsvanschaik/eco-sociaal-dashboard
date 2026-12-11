# Design system

Brand en UI-fundament voor het Eco-sociaal Dashboard. LEVgroep huisstijl
(december 2026) gemapt op de shadcn/Tailwind-tokenconventie. Zie ADR 0013.

## Uitgangspunten

- **Een token-set**. Geen parallelle MD3-naming; we gebruiken shadcn
  (`--primary`, `--muted`, ...) plus `--primary-dim`, `--tertiary`, `--chart-*`.
- **CSS-tokens in `app/globals.css`**. Aliassen in `@theme inline` zodat
  Tailwind utilities als `bg-primary-dim` of `text-tertiary` werken.
- **Dark mode via `.dark`-class**. Geplumd via `next-themes`; standaard `light`.
- **Google Sans** voor alle tekst, via `next/font/local` (`--font-google-sans`).
- **Iconen**: LEVgroep SVG-pakket via `<Icon />` waar gemapt; Material Symbols
  Outlined als fallback (self-hosted subset).

## Token-map (light)

| Token (shadcn)           | Waarde (light) | Rol                                              |
| ------------------------ | -------------- | ------------------------------------------------ |
| `--background`           | `#ffffff`      | Pagina-achtergrond (tenant pages: wit, geen mint-band) |
| `--foreground`           | `#1f1a24`      | Lopende tekst                                    |
| `--card`                 | `#ffffff`      | Card/paneel-oppervlakken                         |
| `--primary`              | `#5b7711`      | CTA, eco-cijfers, focus-ring, brand-koppen       |
| `--primary-dim`          | `#485f09`      | Gradient-einde, donkere groene koppen/iconen     |
| `--primary-container`    | `#edf7d9`      | Eco-tegels, welkomstband, lichte brand-vlakken   |
| `--on-primary-container` | `#485f09`      | Tekst op `--primary-container`                   |
| `--secondary`            | `#edf7d9`      | Zachte pill-buttons / subtiele surfaces          |
| `--tertiary`             | `#4c1365`      | Sociale score-cijfers/balken                     |
| `--tertiary-container`   | `#f3eafa`      | Sociale score-tegel, menuknop-accent             |
| `--muted`                | `#eef3e3`      | Subtiele mint backgrounds                        |
| `--muted-foreground`     | `#5c5a57`      | Secundaire tekst                                 |
| `--accent`               | `#d5e6a5`      | Steun/rand-accent (themalabels)                  |
| `--destructive`          | `#ac3149`      | Error-states                                     |
| `--border` / `--input`   | `#d7e0c4` / `#e8efd8` | Zachte randen / input-achtergrond (niet full mint) |
| `--surface-container-low`| `#e8f0d8`      | Sidebar / chrome; full mint blijft primary-container |
| `--ring`                 | `#5b7711`      | Focus-ring                                       |
| `--chart-1`              | `#5b7711`      | Eco-series                                       |
| `--chart-2`              | `#4c1365`      | Sociaal-series                                   |

### Themakleuren (11 dec 2026)

Donut, legenda en `categories.color` gebruiken dezelfde fills. Namen zijn de
bestaande DB-namen. Lichte fills (`#D5E6A5`, `#E3D4EE`) krijgen donkere tekst
(`#1f1a24`); de overige fills wit.

| DB-naam | Token | Fill |
| --- | --- | --- |
| Afval & hergebruik | `--category-afval` | `#764505` |
| Mobiliteit | `--category-mobiliteit` | `#4C1365` |
| Energie | `--category-energie` | `#782402` |
| Gezond leven | `--category-gezond` | `#485F09` |
| Klimaatadaptatie | `--category-klimaat` | `#D5E6A5` |
| Kennis delen en bewustwording | `--category-kennis` | `#E3D4EE` |

Sahar schreef „Klimaatadaptie” en „Bewustwording en communicatie”. Dat zijn
deze twee rijen; de categorienaam in de database verandert niet.

### Radii

| Token         | Waarde   | Gebruik                      |
| ------------- | -------- | ---------------------------- |
| `--radius-sm` | 0.75rem  | Inputs, badges               |
| `--radius`    | 1rem     | Default: cards, buttons      |
| `--radius-lg` | 2rem     | Grote paneel-oppervlakken    |
| `--radius-xl` | 3rem     | Hero/illustratie-wrappers    |
| `full`        | 9999px   | Pill-buttons                 |

## Branding chrome

- Header / login: ECO SOCIAAL logo (`components/brand/logo.tsx` →
  `/brand/logo-ecosociaal-*.png`).
- Sidebar top: LEV wordmark + clover (11 dec 2026); collapsed rail: clover
  crop from that file (`LevFooterMark` → `/brand/logo-levgroep.svg` /
  `/brand/mark-levgroep.svg`). Favicon blijft het EcoSociaal beeldmerk.
- Public/kiosk footers & mail afzender: LEVgroep wordmark.
- Welcome band: Sahar-accent (`primary-container`) + ECO SOCIAAL wordmark +
  witte “Over de cijfers”-strip (`OrgWelcomePanel`) — bewust anders dan panelen.
- Grote panelen (`DashboardPanel`, impact-outer, settings-secties): **wit +
  dunne groene rand** (`border-primary/15`), flat (geen drop-shadow / elevation).
- Welcome-band: Sahar-accent; grote EcoSociaal-decoratie rechts (~70% bandbreedte);
  copy met extra rechter padding.
- Sidebar chrome: mint `surface-container-low` OK als contrast.
- Content-footer: lavender LEV-tint (`tertiary-container`) in **main body**
  (`LevContentFooter`), zelfde panel-box/padding/corners als andere secties;
  disclaimer één regel op desktop; niet in de sidebar.
- Soft flat cards: grote radii, bijna geen shadow; brand-CTA = groene pill +
  optionele ronde icoonchip; KPI’s typografisch zwaarder.
- Favicon / PWA icons: EcoSociaal beeldmerk — bron
  `public/brand/svg/ecosociaal_beeldmerk_groen.svg` via `npm run pwa:icons`
  (schrijft `public/icons/icon.svg` + PNGs); LEV-klaver blijft sidebar/brand
  chrome logo, niet de tab-favicon.
- Score cards: Sahar ecoscore (mint) / sociale score (lavender) tegels.
- Team ranking: aparte gestapelde eco- + social-balken per team; geen
  periode-/metric-ondertitel onder sectiekoppen.
- Activiteitenkaarten: impactpills inline; desktop 4 kolommen; kortere foto (`16/10`).
- Recente activiteiten: alleen Team-filter (rechtsboven); geen Periode-filter.
- Spelling in UI-copy: **LEVgroep** (één woord).

## Componenten

- `components/ui/button.tsx` — `variant="brand"` (gradient primary → primary-dim).
- `components/ui/icon.tsx` — pack SVG first, Material fallback.
- `components/ui/brand-icon.tsx` — expliciete pack-key API.
- `components/theme-provider.tsx` — `next-themes` wrapper.

## Dark mode

`.dark` tokens zijn een pragmatische inversie tot er een dark LEVgroep-ontwerp is.
Niet-functioneel in de UI: er staat nog geen toggle.

## Foto’s

Registratiekaarten gebruiken aspect **16:10** (korter dan 4:3). Optionele
`photoCredit`-prop voor fotograafregel.
