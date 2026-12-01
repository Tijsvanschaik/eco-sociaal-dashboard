import { describe, expect, it } from "vitest";

import { getTenantCriticalRoutes, isPrefetchableAppPath } from "@/lib/navigation/critical-routes";

describe("getTenantCriticalRoutes", () => {
  it("returns dashboard and new-activity paths for an org slug", () => {
    expect(getTenantCriticalRoutes("lev-groep")).toEqual([
      "/lev-groep/dashboard",
      "/lev-groep/activiteit/nieuw",
    ]);
  });

  it("trims slug whitespace and ignores empty slug", () => {
    expect(getTenantCriticalRoutes("  wijzer  ")).toEqual([
      "/wijzer/dashboard",
      "/wijzer/activiteit/nieuw",
    ]);
    expect(getTenantCriticalRoutes("")).toEqual([]);
    expect(getTenantCriticalRoutes("   ")).toEqual([]);
  });
});

describe("isPrefetchableAppPath", () => {
  it("accepts internal app paths", () => {
    expect(isPrefetchableAppPath("/lev-groep/dashboard")).toBe(true);
    expect(isPrefetchableAppPath("/superadmin")).toBe(true);
  });

  it("rejects empty, external, login and auth paths", () => {
    expect(isPrefetchableAppPath(null)).toBe(false);
    expect(isPrefetchableAppPath("")).toBe(false);
    expect(isPrefetchableAppPath("//evil.example")).toBe(false);
    expect(isPrefetchableAppPath("https://evil.example")).toBe(false);
    expect(isPrefetchableAppPath("/login")).toBe(false);
    expect(isPrefetchableAppPath("/auth/callback")).toBe(false);
  });
});
