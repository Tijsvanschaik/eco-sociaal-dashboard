/** Feed / grid cards: ~1–4 columns depending on viewport. */
export const REGISTRATION_CARD_PHOTO_SIZES =
  "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw";

/** Featured / TV hero: half width on desktop, full on mobile. */
export const REGISTRATION_FEATURED_PHOTO_SIZES = "(min-width: 1024px) 50vw, 100vw";

/** Compact story rotator thumb. */
export const REGISTRATION_STORY_PHOTO_SIZES = "(min-width: 640px) 9.5rem, 100vw";

/**
 * Signed storage URLs expire; keep them out of the Next image optimizer cache
 * (keyed by full URL including token). Local + public bucket URLs stay optimized.
 */
export function shouldUnoptimizeMediaUrl(src: string): boolean {
  const value = src.trim();
  if (!value) return true;
  if (value.startsWith("blob:") || value.startsWith("data:")) return true;
  if (value.includes("/object/sign/")) return true;
  if (/[?&]token=/.test(value)) return true;
  return false;
}
