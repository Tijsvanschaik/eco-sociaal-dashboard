import { describe, expect, it } from "vitest";

import {
  buildCategoryDefaultStoragePath,
  getCategoryDefaultPublicUrl,
  isManagedCategoryDefaultStoragePath,
  resolveCategoryDefaultPhotoUrl,
  resolveRegistrationDisplayPhotoUrl,
  validateCategoryDefaultPhotoFile,
} from "@/lib/categories/default-photo";

describe("category default photo helpers", () => {
  it("validates mime type and size", () => {
    expect(validateCategoryDefaultPhotoFile({ type: "image/jpeg", size: 1024 })).toEqual({
      ok: true,
    });
    expect(validateCategoryDefaultPhotoFile({ type: "image/gif", size: 1024 }).ok).toBe(false);
    expect(
      validateCategoryDefaultPhotoFile({
        type: "image/jpeg",
        size: 6 * 1024 * 1024,
      }).ok,
    ).toBe(false);
  });

  it("resolves app-public paths and storage paths", () => {
    expect(resolveCategoryDefaultPhotoUrl("/assets/category-defaults/energie.jpg")).toBe(
      "/assets/category-defaults/energie.jpg",
    );
    expect(
      resolveCategoryDefaultPhotoUrl("org-1/cat-1/photo.jpg", "https://example.supabase.co"),
    ).toBe(
      "https://example.supabase.co/storage/v1/object/public/category-defaults/org-1/cat-1/photo.jpg",
    );
    expect(resolveCategoryDefaultPhotoUrl(null)).toBeNull();
  });

  it("prefers registration photo over category default", () => {
    expect(
      resolveRegistrationDisplayPhotoUrl({
        registrationPhotoUrl: "https://signed.example/reg.jpg",
        categoryDefaultPhotoPath: "/assets/category-defaults/energie.jpg",
      }),
    ).toBe("https://signed.example/reg.jpg");

    expect(
      resolveRegistrationDisplayPhotoUrl({
        registrationPhotoUrl: null,
        categoryDefaultPhotoPath: "/assets/category-defaults/energie.jpg",
      }),
    ).toBe("/assets/category-defaults/energie.jpg");

    expect(
      resolveRegistrationDisplayPhotoUrl({
        registrationPhotoUrl: null,
        categoryDefaultPhotoPath: null,
      }),
    ).toBeNull();
  });

  it("builds managed storage paths under org/category", () => {
    const path = buildCategoryDefaultStoragePath("org-uuid", "cat-uuid", {
      name: "theme.jpg",
      type: "image/jpeg",
    });
    expect(path.startsWith("org-uuid/cat-uuid/")).toBe(true);
    expect(path.endsWith(".jpg")).toBe(true);
    expect(isManagedCategoryDefaultStoragePath(path, "org-uuid")).toBe(true);
    expect(
      isManagedCategoryDefaultStoragePath("/assets/category-defaults/energie.jpg", "org-uuid"),
    ).toBe(false);
  });

  it("builds public storage URLs", () => {
    expect(getCategoryDefaultPublicUrl("https://example.supabase.co/", "a/b.jpg")).toBe(
      "https://example.supabase.co/storage/v1/object/public/category-defaults/a/b.jpg",
    );
  });
});
