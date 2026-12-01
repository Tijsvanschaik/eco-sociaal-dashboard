/**
 * Hot paths workers hit right after login / while using the tenant shell.
 * Prefetch these so dashboard ↔ new-activity navigations feel instant.
 */
export function getTenantCriticalRoutes(orgSlug: string): readonly string[] {
  const slug = orgSlug.trim();
  if (!slug) return [];
  return [`/${slug}/dashboard`, `/${slug}/activiteit/nieuw`] as const;
}

/** True when a post-login redirect should be warmed while the user enters OTP. */
export function isPrefetchableAppPath(path: string | null | undefined): boolean {
  if (!path?.trim()) return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;
  if (trimmed.startsWith("/login") || trimmed.startsWith("/auth")) return false;
  return true;
}
