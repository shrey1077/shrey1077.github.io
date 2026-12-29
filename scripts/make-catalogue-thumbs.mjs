/**
 * make-catalogue-thumbs — the small copies the site's grids show (owner,
 * 2026-12-29: "i need the best result for all views. fast loading"). A
 * catalogue tile is about 300 px wide and was loading the full file, up to
 * 2000 px and 700 KB. The full files stay as they are and the viewer still
 * opens them; the tiles take these.
 *
 *   node scripts/make-catalogue-thumbs.mjs
 *
 * Re-run when a picture is added or replaced. It writes, beside the files:
 *
 *   clients/<slug>/catalogue/<Category>/_thumbs/<name>.webp   the category
 *     pages' tiles, and Zabraku's deck opened on its page (CatalogueGallery)
 *   clients/abs/work/<brand>/_thumbs/<name>.webp              the ABS page's
 *     cards (CoverflowGallery)
 *   art/<collection>/_cover/<name>.webp                       a collection's
 *     tile on /arts-and-crafts, only where the slide's copy (make-art-slides)
 *     is missing, too small for it, or much heavier than it needs
 *
 * TATA IIS IS NOT HERE: every one of its catalogue pictures already has a
 * 640 px copy in clients/tata-iis/thumbs (prepare-tata-thumbs.mjs), and the
 * category pages use those. This only says so if one is missing.
 *
 * ⚠ The readers in src/content/catalogue.ts skip `_` folders, so a copy never
 * shows up as a picture or a category of its own. They also find the copies
 * by name — two pictures in a folder may not share one, and this stops if
 * they do.
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const CONTENT = path.resolve("public/content");
const CLIENTS = path.join(CONTENT, "clients");
const ART = path.join(CONTENT, "art");
const IMG = /\.(webp|jpe?g|png|avif)$/i;
const FILM = /\.(mp4|webm|mov)$/i;
const QUALITY = 78;
/** Not worth a copy below this. */
const MIN_KB = 60;
/** The box each copy fits in, px: twice the largest the page draws it. A
 *  catalogue tile's picture is at most 302 × 222 CSS px (on a wide window
 *  the tiles grow, and there a high-density screen gets the full file — see
 *  CatalogueGallery); an ABS card at most 420 × 420. */
const TILE = 640;
const CARD = 900;
/** An art tile is FILLED by its picture, so its copy covers a box: the tile
 *  is up to 373 × 370 on a 1920 window. */
const COVER = 760;

const visible = (n) => !n.startsWith(".") && !n.startsWith("_");
const dirs = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory() && visible(e.name)).map((e) => e.name).sort() : []);
const pictures = (d) => fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isFile() && visible(e.name) && IMG.test(e.name)).map((e) => e.name).sort();
const stem = (f) => path.parse(f).name;
/** catalogue.ts's folderToId. */
const idOf = (n) => n.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/** A picture's size as it is shown (EXIF orientations 5–8 swap the axes). */
async function sizeOf(file) {
  const m = await sharp(file).metadata();
  return (m.orientation ?? 1) >= 5 ? { w: m.height, h: m.width } : { w: m.width, h: m.height };
}

const totals = {};
function count(group, from, to) {
  const t = (totals[group] ??= { files: 0, from: 0, to: 0 });
  t.files++;
  t.from += from;
  t.to += to;
}

/** One copy per picture in `dir` that is larger than `box` and over MIN_KB —
 *  kept only where it is at least a fifth lighter than the file. */
async function copies(dir, box, group) {
  const files = pictures(dir);
  const twice = files.find((f, i) => files.findIndex((g) => stem(g).toLowerCase() === stem(f).toLowerCase()) !== i);
  if (twice) throw new Error(`two pictures named "${stem(twice)}" in ${dir} — rename one`);
  const films = new Set(fs.readdirSync(dir).filter((f) => FILM.test(f)).map(stem));
  for (const file of files) {
    if (films.has(stem(file))) continue; // a film's poster: no tile shows it
    const src = path.join(dir, file);
    const bytes = fs.statSync(src).size;
    const { w, h } = await sizeOf(src);
    if (bytes <= MIN_KB * 1024 || Math.max(w, h) <= box) continue;
    const small = await sharp(src).rotate().resize(box, box, { fit: "inside", withoutEnlargement: true }).webp({ quality: QUALITY }).toBuffer();
    if (small.length > bytes * 0.8) continue;
    const out = path.join(dir, "_thumbs");
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, `${stem(file)}.webp`), small);
    count(group, bytes, small.length);
  }
}

for (const slug of dirs(CLIENTS)) {
  for (const category of dirs(path.join(CLIENTS, slug, "catalogue"))) {
    const dir = path.join(CLIENTS, slug, "catalogue", category);
    if (slug === "tata-iis") {
      const missing = pictures(dir).filter((f) => !fs.existsSync(path.join(CLIENTS, slug, "thumbs", idOf(category), `${stem(f)}.webp`)));
      if (missing.length) console.warn(`tata-iis/${category}: no copy of ${missing.join(", ")} — run scripts/prepare-tata-thumbs.mjs`);
    } else {
      await copies(dir, TILE, `${slug} catalogue`);
    }
  }
}
for (const brand of dirs(path.join(CLIENTS, "abs", "work"))) await copies(path.join(CLIENTS, "abs", "work", brand), CARD, "abs cards");

for (const collection of dirs(ART)) {
  const [first] = pictures(path.join(ART, collection));
  if (!first) continue;
  const src = path.join(ART, collection, first);
  const slide = path.join(ART, collection, "_slide", `${stem(first)}.webp`);
  // What the tile has without a cover: the slide's copy if that fills the box
  // (or is as large as the piece itself), else the piece.
  const s = fs.existsSync(slide) ? await sizeOf(slide) : null;
  const has = fs.statSync(s && (Math.min(s.w, s.h) >= COVER || s.w >= (await sizeOf(src)).w) ? slide : src).size;
  const small = await sharp(src).rotate().resize(COVER, COVER, { fit: "outside", withoutEnlargement: true }).webp({ quality: QUALITY }).toBuffer();
  if (small.length > has * 0.8) continue;
  const out = path.join(ART, collection, "_cover");
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, `${stem(first)}.webp`), small);
  count("art covers", fs.statSync(src).size, small.length);
}

const kb = (n) => `${Math.round(n / 1024)} KB`;
let files = 0;
let added = 0;
for (const [group, t] of Object.entries(totals)) {
  files += t.files;
  added += t.to;
  console.log(`${group}: ${t.files} copies, ${kb(t.from)} → ${kb(t.to)}`);
}
console.log(`${files} copies, ${kb(added)} in all`);
