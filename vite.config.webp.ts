import { createHash } from "crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "fs";
import { basename, dirname, extname, relative, resolve } from "path";

import sharp from "sharp";

// Encoding settings. Bump CACHE_VERSION when the way images are encoded
// changes, so that the cached files are made again.
const QUALITY = 90;
const EFFORT = 5;
// Small images (thumbnails, icons) show the losses most and weigh little:
// under this size, in bytes, they are encoded without any loss.
const LOSSLESS_UNDER = 40_000;
const CACHE_VERSION = 2;
// Under this size, in bytes, an encoded image is embedded in the bundle: HACS
// downloads the files one by one, a single failure fails the installation.
const EMBED_UNDER = 12_000;
const CACHE_DIR = resolve(import.meta.dirname, "node_modules/.cache/reef-webp");

// new URL("../img/xxx.png", import.meta.url), on one line or several
const IMAGE_URL =
  /(new URL\(\s*)(["'])([^"'\n]+\.(?:png|jpe?g|webp))\2(\s*,\s*import\.meta\.url)/g;

/**
 * Encode an image to WebP and return the path of the cached result.
 *
 * Small images are lossless. For the others lossy and lossless are both tried
 * and the smaller one is kept: flat drawings are often smaller without any
 * loss. The transparency is always lossless.
 * Returns the source itself when WebP does not make it smaller, or when it is
 * already a WebP.
 */
async function toWebp(source: string): Promise<string> {
  if (source.endsWith(".webp")) return source;

  const input = readFileSync(source);
  const key = createHash("sha256")
    .update(`${CACHE_VERSION}:${QUALITY}:${EFFORT}:${LOSSLESS_UNDER}:`)
    .update(input)
    .digest("hex")
    .slice(0, 20);
  const cached = resolve(CACHE_DIR, `${key}.webp`);
  if (existsSync(cached)) return cached;

  const [lossy, lossless] = await Promise.all([
    sharp(input)
      .webp({
        quality: QUALITY,
        alphaQuality: 100,
        smartSubsample: true,
        effort: EFFORT,
      })
      .toBuffer(),
    sharp(input).webp({ lossless: true, effort: EFFORT }).toBuffer(),
  ]);
  const best =
    input.length < LOSSLESS_UNDER || lossless.length <= lossy.length
      ? lossless
      : lossy;
  if (best.length >= input.length) return source;

  // Written aside then renamed: a stopped build leaves no truncated image
  mkdirSync(CACHE_DIR, { recursive: true });
  const partial = `${cached}.${process.pid}.${Math.random().toString(36).slice(2)}`;
  writeFileSync(partial, best);
  renameSync(partial, cached);
  return cached;
}

/**
 * Name of an image next to the bundle, e.g. "rsmat-100-base-1a2b3c4d.webp".
 *
 * Flat, as HACS installs the assets of a release in one folder; plain
 * characters only, as GitHub renames the assets which have others ("RSATO+").
 * The hash makes the browser load the new image when it changes.
 */
function assetName(source: string, encoded: string, data: Buffer): string {
  const name = basename(source, extname(source))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 8);
  return `${name}-${hash}${extname(encoded)}`;
}

/**
 * Vite plugin: the images of the card as WebP, next to the bundle.
 *
 * Vite embeds every image in the bundle in library mode. Here the larger ones
 * are written in dist/ and found from the address of the bundle itself, so the
 * browser only loads those which are displayed. The small ones stay embedded.
 *
 * The images of src/img do not change (sources, documentation, tests).
 */
export function imagesPlugin() {
  // Kept between the builds of the watch mode, which only transforms again
  // the modules that changed
  const assets = new Map<string, Buffer>();

  return {
    name: "card-images",
    apply: "build" as const,
    enforce: "pre" as const,

    async transform(code: string, id: string) {
      const file = id.split("?")[0];
      if (!file.endsWith(".ts") || file.includes("/node_modules/")) return null;

      let out = "";
      let last = 0;
      for (const match of code.matchAll(IMAGE_URL)) {
        const [whole, before, quote, path, after] = match;
        const source = resolve(dirname(file), path);
        if (!existsSync(source)) this.error(`image not found: ${path}`);
        // Rebuild in watch mode when the original image changes
        this.addWatchFile(source);

        const encoded = await toWebp(source);
        const data = readFileSync(encoded);
        let target: string;
        if (data.length < EMBED_UNDER) {
          // Left to Vite, which embeds it
          target = quote + relative(dirname(file), encoded) + quote;
        } else {
          const name = assetName(source, encoded, data);
          assets.set(name, data);
          // Vite must leave this address alone: it is the one of dist/
          target = `/* @vite-ignore */ ${quote}${name}${quote}`;
        }
        out += code.slice(last, match.index) + before;
        out += target.replaceAll("\\", "/") + after;
        last = match.index + whole.length;
      }
      // Lines are untouched, so the source map stays right
      return last ? { code: out + code.slice(last), map: null } : null;
    },

    generateBundle(_options, bundle) {
      const code = bundle["ha-reef-card.js"].code;
      for (const [fileName, source] of assets) {
        // Not those of a former build of the watch mode
        if (code.includes(fileName))
          this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
