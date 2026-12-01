/**
 * Guard for post-login `router.prefetch(redirectTo)`.
 * Only warm same-origin app paths — never login/auth or protocol-relative URLs.
 */
export function isPrefetchableAppPath(path: string | null | undefined): boolean {
  if (!path?.trim()) return false;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;
  if (trimmed.startsWith("/login") || trimmed.startsWith("/auth")) return false;
  return true;
}
