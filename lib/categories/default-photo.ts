export const CATEGORY_DEFAULTS_BUCKET = "category-defaults";

export const CATEGORY_DEFAULT_PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export const CATEGORY_DEFAULT_PHOTO_ACCEPTED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/** Brand mark used when neither registration nor category default photo exists. */
export const REGISTRATION_BRAND_FALLBACK_SRC = "/brand/beeldmerk-ecosociaal-groen.png";

export type CategoryDefaultPhotoValidationResult = { ok: true } | { ok: false; message: string };

export function validateCategoryDefaultPhotoFile(
  file: Pick<File, "size" | "type">,
): CategoryDefaultPhotoValidationResult {
  if (!CATEGORY_DEFAULT_PHOTO_ACCEPTED_MIMES.has(file.type)) {
    return {
      ok: false,
      message: "Gebruik een JPG, PNG of WEBP-afbeelding.",
    };
  }
  if (file.size > CATEGORY_DEFAULT_PHOTO_MAX_BYTES) {
    return {
      ok: false,
      message: `Deze foto is te groot (${Math.round(file.size / 1024 / 1024)} MB). Max 5 MB.`,
    };
  }
  return { ok: true };
}

function extensionFor(file: Pick<File, "name" | "type">): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{1,8}$/.test(fromName)) return fromName;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export function buildCategoryDefaultStoragePath(
  orgId: string,
  categoryId: string,
  file: Pick<File, "name" | "type">,
): string {
  const ext = extensionFor(file);
  const randomId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${orgId}/${categoryId}/${randomId}.${ext}`;
}

export function getCategoryDefaultPublicUrl(supabaseUrl: string, storagePath: string): string {
  const base = supabaseUrl.replace(/\/$/, "");
  return `${base}/storage/v1/object/public/${CATEGORY_DEFAULTS_BUCKET}/${storagePath}`;
}

export function isAppPublicCategoryDefaultPath(path: string): boolean {
  return path.startsWith("/assets/") || path.startsWith("/brand/");
}

export function isManagedCategoryDefaultStoragePath(
  path: string | null | undefined,
  orgId: string,
): boolean {
  if (!path?.trim() || isAppPublicCategoryDefaultPath(path) || path.includes("://")) {
    return false;
  }
  return path.startsWith(`${orgId}/`);
}

/**
 * Resolve a stored `categories.default_photo_path` to a browser URL.
 * Supports app-public paths, absolute URLs, and public-bucket storage paths.
 */
export function resolveCategoryDefaultPhotoUrl(
  path: string | null | undefined,
  supabaseUrl?: string | null,
): string | null {
  const trimmed = path?.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  if (isAppPublicCategoryDefaultPath(trimmed)) return trimmed;
  if (!supabaseUrl) return null;
  return getCategoryDefaultPublicUrl(supabaseUrl, trimmed);
}

/**
 * Display media for a registration card / TV / embed:
 * 1) uploaded registration photo URL
 * 2) category default photo
 * 3) null → caller shows brand fallback (no Picsum)
 */
export function resolveRegistrationDisplayPhotoUrl({
  categoryDefaultPhotoPath,
  registrationPhotoUrl,
  supabaseUrl,
}: {
  categoryDefaultPhotoPath?: string | null;
  registrationPhotoUrl?: string | null;
  supabaseUrl?: string | null;
}): string | null {
  if (registrationPhotoUrl?.trim()) return registrationPhotoUrl;
  return resolveCategoryDefaultPhotoUrl(categoryDefaultPhotoPath, supabaseUrl);
}
