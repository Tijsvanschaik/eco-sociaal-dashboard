import { isSerwistRuntimeCacheName } from "@/lib/pwa/cache-policy";

/**
 * Delete Serwist runtime Cache Storage buckets (pages / RSC / APIs / cross-origin).
 * Precache entries are left intact so the next visit can still boot offline shell assets.
 */
export async function clearSerwistRuntimeCaches(): Promise<void> {
  if (typeof caches === "undefined") {
    return;
  }

  const keys = await caches.keys();
  await Promise.all(
    keys.filter((name) => isSerwistRuntimeCacheName(name)).map((name) => caches.delete(name)),
  );
}
