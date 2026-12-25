/**
 * Renders every raster icon from the vector mark in src/components/brand/mark.ts.
 * Run `npm run icons` after changing the logo, and commit the results.
 *
 * The files have a "v2" name because /icons/* is cached as immutable for a year:
 * a changed icon needs a new URL, or returning visitors keep the old one.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const source = await readFile(new URL("src/components/brand/mark.ts", root), "utf8");
const globe = [...source.matchAll(/"([MVHAZ0-9 .]+)"/g)].map((m) => m[1]).join("");
if (!globe.startsWith("M27 2.42")) throw new Error("Could not read the mark geometry");

const OBSIDIAN = "#12100E";
const BONE = "#F1EBE0";
const NEEDLE = "#F0562E";

const needle = (fill) => `<rect x="29.6" y="0" width="4.8" height="64" fill="${fill}"/>`;

/** Mark centred on a tile. `scale` is the share of the tile the mark fills. */
function tile({ scale, radius = 0, background = OBSIDIAN }) {
  const size = 64 * scale;
  const offset = (64 - size) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="${radius}" fill="${background}"/>
<g transform="translate(${offset} ${offset}) scale(${scale})"><path fill="${BONE}" d="${globe}"/>${needle(NEEDLE)}</g></svg>`;
}

/** Follows the browser theme, for the tab icon. */
const adaptive = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<style>path{fill:#1B1814}@media(prefers-color-scheme:dark){path{fill:${BONE}}}</style>
<path d="${globe}"/>${needle("#E8502A")}</svg>
`;

const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 64 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** Packs PNG images into an .ico container. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size === 256 ? 0 : size, at);
    header.writeUInt8(size === 256 ? 0 : size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

await mkdir(new URL("public/icons/", root), { recursive: true });
const out = (path, data) => writeFile(new URL(path, root), data);

const rounded = tile({ scale: 0.72, radius: 14 });
await out("src/app/icon.svg", adaptive);
await out("src/app/favicon.ico", ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(tile({ scale: 0.86, radius: 10 }), size) })))));
await out("public/icons/v2-apple-touch-icon.png", await png(tile({ scale: 0.66 }), 180));
await out("public/icons/v2-icon-192.png", await png(rounded, 192));
await out("public/icons/v2-icon-512.png", await png(rounded, 512));
await out("public/icons/v2-icon-maskable-512.png", await png(tile({ scale: 0.52 }), 512));
await out("public/logo.svg", tile({ scale: 0.72, radius: 14 }) + "\n");
console.log("Icons written");
