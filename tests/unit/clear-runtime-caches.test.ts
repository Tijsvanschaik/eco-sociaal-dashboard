import { afterEach, describe, expect, it, vi } from "vitest";

import { clearSerwistRuntimeCaches } from "@/lib/pwa/clear-runtime-caches";

describe("clearSerwistRuntimeCaches", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("deletes runtime Cache Storage keys and keeps precache", async () => {
    const deleted: string[] = [];
    vi.stubGlobal("caches", {
      keys: async () => [
        "pages",
        "pages-rsc",
        "cross-origin",
        "apis",
        "serwist-precache-v2-https://example.com/",
      ],
      delete: async (name: string) => {
        deleted.push(name);
        return true;
      },
    });

    await clearSerwistRuntimeCaches();

    expect(deleted.sort()).toEqual(["apis", "cross-origin", "pages", "pages-rsc"].sort());
  });
});
