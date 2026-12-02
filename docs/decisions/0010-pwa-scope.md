---
Status: accepted
Datum: 2026-06-23
Updated: 2026-12-01
---

# ADR 0010: PWA-scope (manifest + service worker)

## Context

Medewerkers registreren eco-sociale activiteiten vooral op de telefoon. Een
installeerbare webapp (Add to Home Screen) maakt terugkerend gebruik sneller en
app-achtiger, zonder een native app te onderhouden.

In ADR 0002 is PWA bewust uit Fase 0 gehouden. Stream 7 van Fase 6 bracht PWA
terug op de backlog.

## Beslissing

### Scope v1

- **Installeerbaar** via Web App Manifest (`app/manifest.ts`) en PNG-icons
  (192 / 512 / maskable) gegenereerd uit het officiële EcoSociaal beeldmerk
  (`public/brand/svg/ecosociaal_beeldmerk_groen.svg` → `npm run pwa:icons`).
- **Service worker** via `@serwist/next` + `serwist`, alleen in production
  builds (`disable` in development).
- **Caching (privacy boundary)**:
  - CacheFirst / StaleWhileRevalidate **alleen** voor statische assets
    (`/_next/static`, fonts, images, JS/CSS).
  - **NetworkOnly** voor HTML + RSC (inclusief tenant/admin/superadmin/auth),
    alle `/api/*`, en **alle cross-origin** GETs (Supabase REST/Auth).
  - Geen Serwist `defaultCache` NetworkFirst op documenten of APIs — Cache
    Storage mag geen persoonsgegevens of sessie-gebonden JSON bewaren.
  - Bij uitloggen: client wist Serwist runtime-caches (`pages`, `pages-rsc*`,
    `apis`, `cross-origin`, `others`, …) vóór de sign-out POST.
- **Offline fallback**: `/~offline` voor document-navigatie zonder netwerk.
  Geen offline registratie of sync in v1.
- **Doelgroep-routes**: tenant-app `(app)/[orgSlug]/*` + `/login`. Kiosk
  (`/tv`, `/embed`) en publieke share (`/p`) blijven gewone webpagina's; geen
  install-hint daar.
- **start_url**: `/login` (voorspelbare cold-start; vermijdt redirect-keten via `/`).
- **Install-hint**: zachte banner in `TenantAppShell` na ≥2 mobiele bezoeken,
  dismissible via `localStorage`. `beforeinstallprompt` wordt **direct bij mount**
  geregistreerd (niet pas wanneer de banner zichtbaar is). Android: native
  install-CTA wanneer deferred prompt bestaat; iOS: instructie Deel → Zet op
  beginscherm.
- **Update-UX**: toast “Nieuwe versie beschikbaar” wanneer een wachtende SW
  klaarstaat; gebruiker kiest zelf om te verversen (`skipWaiting: false`).
  Ververs stuurt `SKIP_WAITING` en herlaadt **één keer** op `controlling`
  (niet direct na postMessage — dat liet de waiter hangen).

### Buiten scope v1

- Offline activiteit-registratie + background sync
- Push-notificaties
- Org-specifieke manifest (naam/icon per tenant)
- PWA voor TV/embed/share surfaces

### Technische keuzes

| Onderdeel | Keuze |
| --- | --- |
| Integratie | `@serwist/next` (Workbox-successor, Next 15-compatibel) |
| Manifest | `app/manifest.ts` (Next Metadata Route API) |
| SW-bron | `app/sw.ts` → build output `public/sw.js` (gitignored) |
| Runtime cache | `lib/pwa/runtime-caching.ts` (geen stock `defaultCache` voor docs/API) |
| Registratie | `SerwistProvider` in root layout |
| Middleware | `sw.js` / `swe-worker-*.js` uitgesloten van auth middleware |

## Gevolgen

+ Medewerkers kunnen de app op het startscherm zetten; herhaalde registratie
  voelt sneller door **asset**-caching.
+ Geen extra native codebase of app-store distributie.
+ Security-model: auth + RLS blijven server-side; de SW cached **geen** HTML/RSC
  van authenticated routes en **geen** Supabase/cross-origin GETs. Runtime
  caches worden bij logout gewist.
- Service worker vereist HTTPS (Vercel production); lokaal alleen via
  `npm run build && npm run start`.
- Icon-generatie vereist `npm run pwa:icons` (sharp) na wijziging van het
  officiële beeldmerk; PNG's + `public/icons/icon.svg` / `app/icon.svg` worden
  gecommit. Maskable is echt 512×512 full-bleed (geen baked squircle / extend).

## Later (v2)

- Offline draft-registraties (IndexedDB) + sync bij reconnect
- Org-specifieke `short_name` / theme / `start_url` uit org-profiel
- Lighthouse CI gate op “installable”
