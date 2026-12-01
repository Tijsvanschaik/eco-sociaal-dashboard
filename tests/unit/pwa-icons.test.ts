import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

function pngSize(path: string): { width: number; height: number } {
  const buffer = readFileSync(path);
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

describe("PWA icon assets", () => {
  it("ships a true 512×512 maskable icon", () => {
    const { width, height } = pngSize(
      resolve(process.cwd(), "public/icons/icon-512-maskable.png"),
    );
    expect(width).toBe(512);
    expect(height).toBe(512);
  });

  it("keeps any-purpose icons at declared pixel sizes", () => {
    expect(pngSize(resolve(process.cwd(), "public/icons/icon-192.png"))).toEqual({
      width: 192,
      height: 192,
    });
    expect(pngSize(resolve(process.cwd(), "public/icons/icon-512.png"))).toEqual({
      width: 512,
      height: 512,
    });
  });

  it("derives icon.svg from the official EcoSociaal beeldmerk geometry", () => {
    const iconSvg = readFileSync(resolve(process.cwd(), "public/icons/icon.svg"), "utf8");
    const official = readFileSync(
      resolve(process.cwd(), "public/brand/svg/ecosociaal_beeldmerk_groen.svg"),
      "utf8",
    );
    // Heart path from the official mark must be present (not the old hand-tuned leaf).
    expect(iconSvg).toContain('d="M128,222 C88,208 22,164 22,94');
    expect(official).toContain('d="M128,222 C88,208 22,164 22,94');
    expect(iconSvg).toContain('fill="#EDF7D9"');
  });
});
