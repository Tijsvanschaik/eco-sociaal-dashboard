"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { getTenantCriticalRoutes, isPrefetchableAppPath } from "@/lib/navigation/critical-routes";

type CriticalRoutePrefetcherProps = {
  orgSlug: string;
  /** Extra paths to warm (e.g. current team detail). */
  extraHrefs?: readonly string[];
};

/**
 * After the authenticated shell mounts, prefetch dashboard + new activity
 * (and optional extras) during idle time so the next click is warm.
 */
export function CriticalRoutePrefetcher({
  orgSlug,
  extraHrefs = [],
}: CriticalRoutePrefetcherProps) {
  const router = useRouter();

  useEffect(() => {
    const hrefs = [
      ...getTenantCriticalRoutes(orgSlug),
      ...extraHrefs.filter((href) => isPrefetchableAppPath(href)),
    ];
    if (hrefs.length === 0) return;

    const unique = Array.from(new Set(hrefs));

    const prefetchAll = () => {
      for (const href of unique) {
        void router.prefetch(href);
      }
    };

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(prefetchAll, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(prefetchAll, 200);
    return () => window.clearTimeout(timeoutId);
  }, [extraHrefs, orgSlug, router]);

  return null;
}
