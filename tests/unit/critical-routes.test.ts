import { describe, expect, it } from "vitest";

import { isPrefetchableAppPath } from "@/lib/navigation/critical-routes";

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
