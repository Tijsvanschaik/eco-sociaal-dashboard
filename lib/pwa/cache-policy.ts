/**
 * Cache-policy helpers for the Serwist service worker.
 * Keep URL classification pure so unit tests can assert the privacy boundary.
 */

/** First path segments that are public / non-tenant (mirrors middleware). */
export const PUBLIC_FIRST_SEGMENTS = new Set([
  "",
  "login",
  "p",
  "tv",
  "embed",
  "~offline",
  "manifest.webmanifest",
  "robots.txt",
  "sitemap.xml",
  "favicon.ico",
  "fonts",
  "_next",
  "icons",
  "assets",
  "brand",
]);

/**
 * Runtime Cache Storage names that may hold navigations, RSC payloads, or API
 * responses. Cleared on sign-out. Precache buckets (serwist-precache-*) are kept.
 */
export const SERWIST_RUNTIME_CACHE_NAMES = [
  "pages",
  "pages-rsc",
  "pages-rsc-prefetch",
  "apis",
  "cross-origin",
  "others",
  "next-data",
  "static-data-assets",
] as const;

/**
 * Paths that render authenticated or personal data and must never be
 * NetworkFirst-cached by the service worker.
 */
export function isPrivateAppPath(pathname: string): boolean {
  const first = pathname.split("/").filter(Boolean)[0] ?? "";

  if (first === "admin" || first === "superadmin" || first === "auth" || first === "api") {
    return true;
  }

  // Tenant routes: `/{orgSlug}/...` — anything not reserved.
  if (first !== "" && !PUBLIC_FIRST_SEGMENTS.has(first)) {
    return true;
  }

  return false;
}

export function isHtmlOrRscRequest(
  request: Pick<Request, "destination" | "headers" | "mode">,
): boolean {
  if (request.mode === "navigate" || request.destination === "document") {
    return true;
  }

  if (request.headers.get("RSC") === "1") {
    return true;
  }

  const accept = request.headers.get("Accept") ?? "";
  if (accept.includes("text/html")) {
    return true;
  }

  return false;
}

/** Whether a Cache Storage key is a Serwist runtime (non-precache) bucket. */
export function isSerwistRuntimeCacheName(cacheName: string): boolean {
  if (cacheName.includes("precache")) {
    return false;
  }

  return (SERWIST_RUNTIME_CACHE_NAMES as readonly string[]).some(
    (name) => cacheName === name || cacheName.startsWith(`${name}-`),
  );
}
