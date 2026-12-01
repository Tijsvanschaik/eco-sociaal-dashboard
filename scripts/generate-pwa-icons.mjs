import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

/** Official EcoSociaal beeldmerk (heart + leaf). */
const sourceSvgPath = resolve(root, "public/brand/svg/ecosociaal_beeldmerk_groen.svg");
const plateColor = "#EDF7D9";

const officialSvg = await readFile(sourceSvgPath, "utf8");
// Keep top-level children of the official mark (heart path + leaf <g>), not nested paths twice.
const innerMatch = officialSvg.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
if (!innerMatch) {
  throw new Error(`Could not parse SVG mark at ${sourceSvgPath}`);
}
const markInner = innerMatch[1].trim();

/**
 * Build a 512 favicon/any SVG: mint plate + official mark scaled into ~80% safe zone.
 * Rounded corners are OK for purpose "any"; maskable PNGs stay full-bleed squares.
 */
function buildIconSvg({ size = 512, rounded = true, safeRatio = 0.8 } = {}) {
  const markBox = 256;
  const content = Math.round(size * safeRatio);
  const scale = Number((content / markBox).toFixed(4));
  const translate = Math.round((size - content) / 2);
  const rect = rounded
    ? `<rect width="${size}" height="${size}" rx="${Math.round(size * 0.1875)}" fill="${plateColor}"/>`
    : `<rect width="${size}" height="${size}" fill="${plateColor}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="EcoSociaal">
  ${rect}
  <g transform="translate(${translate} ${translate}) scale(${scale})">
    ${markInner}
  </g>
</svg>
`;
}

const anyIconSvg = buildIconSvg({ size: 512, rounded: true, safeRatio: 0.78 });
const maskableSourceSvg = buildIconSvg({ size: 512, rounded: false, safeRatio: 0.8 });

await writeFile(resolve(root, "public/icons/icon.svg"), anyIconSvg);
await writeFile(resolve(root, "app/icon.svg"), anyIconSvg);

async function writePngFromSvg(svgString, outPath, size) {
  await sharp(Buffer.from(svgString)).resize(size, size).png().toFile(outPath);
  console.log(`Wrote ${outPath.replace(`${root}/`, "")}`);
}

async function writeMaskablePng(outPath, size = 512) {
  // Full-bleed square: OS applies the mask. Do not bake rounded corners or
  // extend() beyond `size` (that previously produced 640×640 vs manifest 512).
  await sharp(Buffer.from(maskableSourceSvg)).resize(size, size).png().toFile(outPath);

  const meta = await sharp(outPath).metadata();
  if (meta.width !== size || meta.height !== size) {
    throw new Error(
      `Maskable icon must be ${size}x${size}, got ${meta.width}x${meta.height} (${outPath})`,
    );
  }

  console.log(`Wrote ${outPath.replace(`${root}/`, "")} (${meta.width}x${meta.height})`);
}

await writePngFromSvg(anyIconSvg, resolve(root, "public/icons/icon-192.png"), 192);
await writePngFromSvg(anyIconSvg, resolve(root, "public/icons/icon-512.png"), 512);
await writeMaskablePng(resolve(root, "public/icons/icon-512-maskable.png"), 512);
await writePngFromSvg(anyIconSvg, resolve(root, "app/icon.png"), 32);
await writePngFromSvg(anyIconSvg, resolve(root, "app/apple-icon.png"), 180);
