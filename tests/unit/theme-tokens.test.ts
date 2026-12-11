import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Snapshot-achtige safety-net: voorkomt dat kritieke brand-tokens per ongeluk
 * verdwijnen uit globals.css. Asserts LEVgroep greens/purples for Package A.
 */

describe("brand tokens in app/globals.css", () => {
  const cssPromise = readFile(resolve(__dirname, "../../app/globals.css"), "utf8");

  it.each([
    "--background:",
    "--foreground:",
    "--primary:",
    "--primary-foreground:",
    "--primary-dim:",
    "--primary-container:",
    "--tertiary:",
    "--tertiary-container:",
    "--muted:",
    "--muted-foreground:",
    "--border:",
    "--input:",
    "--ring:",
    "--chart-1:",
    "--chart-2:",
    "--chart-3:",
    "--radius:",
    "--radius-lg:",
    "--radius-xl:",
  ])("defines %s in :root", async (token) => {
    const css = await cssPromise;
    const rootBlock = css.slice(css.indexOf(":root"), css.indexOf(".dark"));
    expect(rootBlock).toContain(token);
  });

  it("maps LEVgroep greens to primary and purple to tertiary", async () => {
    const css = await cssPromise;
    const rootBlock = css.slice(css.indexOf(":root"), css.indexOf(".dark"));
    expect(rootBlock).toMatch(/--primary:\s*#5b7711/i);
    expect(rootBlock).toMatch(/--primary-dim:\s*#485f09/i);
    expect(rootBlock).toMatch(/--primary-container:\s*#edf7d9/i);
    expect(rootBlock).toMatch(/--tertiary:\s*#4c1365/i);
    expect(rootBlock).toMatch(/--tertiary-container:\s*#f3eafa/i);
    expect(rootBlock).toMatch(/--background:\s*#ffffff/i);
    expect(rootBlock).toMatch(/--foreground:\s*#1f1a24/i);
    expect(rootBlock).toMatch(/--surface-container-low:\s*#e8f0d8/i);
    expect(rootBlock).toMatch(/--category-afval:\s*#764505/i);
    expect(rootBlock).toMatch(/--category-mobiliteit:\s*#4c1365/i);
    expect(rootBlock).toMatch(/--category-energie:\s*#782402/i);
    expect(rootBlock).toMatch(/--category-gezond:\s*#485f09/i);
    expect(rootBlock).toMatch(/--category-klimaat:\s*#d5e6a5/i);
    expect(rootBlock).toMatch(/--category-klimaat-foreground:\s*#1f1a24/i);
    expect(rootBlock).toMatch(/--category-kennis:\s*#e3d4ee/i);
    expect(rootBlock).toMatch(/--category-kennis-foreground:\s*#1f1a24/i);
    expect(rootBlock).not.toMatch(/--surface-container-low:\s*#edf7d9/i);
    expect(rootBlock).not.toMatch(/--primary:\s*#af1e7b/i);
  });

  it("exposes Tailwind font + color aliases in @theme", async () => {
    const css = await cssPromise;
    expect(css).toContain("--font-sans:");
    expect(css).toContain("--font-google-sans");
    expect(css).toContain("--color-primary-dim: var(--primary-dim)");
    expect(css).toContain("--color-tertiary: var(--tertiary)");
    expect(css).toContain("--color-chart-1: var(--chart-1)");
  });

  it("keeps a .dark override block with an inverted primary", async () => {
    const css = await cssPromise;
    const darkBlock = css.slice(css.indexOf(".dark"));
    expect(darkBlock).toMatch(/--background:\s*#1[0-9a-f]{5}/i);
    expect(darkBlock).toContain("--primary:");
  });
});
