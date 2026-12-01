import { describe, expect, it } from "vitest";

import {
  isHtmlOrRscRequest,
  isPrivateAppPath,
  isSerwistRuntimeCacheName,
} from "@/lib/pwa/cache-policy";

describe("isPrivateAppPath", () => {
  it("treats tenant org routes as private", () => {
    expect(isPrivateAppPath("/acme/dashboard")).toBe(true);
    expect(isPrivateAppPath("/acme/activiteit/nieuw")).toBe(true);
  });

  it("treats admin, superadmin, auth and api as private", () => {
    expect(isPrivateAppPath("/admin")).toBe(true);
    expect(isPrivateAppPath("/superadmin/orgs")).toBe(true);
    expect(isPrivateAppPath("/auth/signout")).toBe(true);
    expect(isPrivateAppPath("/api/health")).toBe(true);
  });

  it("keeps public marketing / kiosk / offline paths public", () => {
    expect(isPrivateAppPath("/")).toBe(false);
    expect(isPrivateAppPath("/login")).toBe(false);
    expect(isPrivateAppPath("/p/share-token")).toBe(false);
    expect(isPrivateAppPath("/tv/acme")).toBe(false);
    expect(isPrivateAppPath("/embed/acme")).toBe(false);
    expect(isPrivateAppPath("/~offline")).toBe(false);
  });
});

describe("isHtmlOrRscRequest", () => {
  it("detects navigations and RSC fetches", () => {
    expect(
      isHtmlOrRscRequest({
        mode: "navigate",
        destination: "document",
        headers: new Headers(),
      }),
    ).toBe(true);

    expect(
      isHtmlOrRscRequest({
        mode: "cors",
        destination: "",
        headers: new Headers({ RSC: "1" }),
      }),
    ).toBe(true);

    expect(
      isHtmlOrRscRequest({
        mode: "cors",
        destination: "script",
        headers: new Headers({ Accept: "application/javascript" }),
      }),
    ).toBe(false);
  });
});

describe("isSerwistRuntimeCacheName", () => {
  it("flags runtime buckets and skips precache", () => {
    expect(isSerwistRuntimeCacheName("pages")).toBe(true);
    expect(isSerwistRuntimeCacheName("pages-rsc")).toBe(true);
    expect(isSerwistRuntimeCacheName("cross-origin")).toBe(true);
    expect(isSerwistRuntimeCacheName("apis")).toBe(true);
    expect(isSerwistRuntimeCacheName("serwist-precache-v2-https://example.com/")).toBe(false);
  });
});
