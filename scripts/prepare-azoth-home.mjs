/**
 * prepare-azoth-home.mjs — the four mushrooms of the home page's Azoth slide,
 * at the size it draws them (owner, 2026-12-29: "fast loading"). They are a
 * sixth of the slide wide (AzothSlide) — 230 px on a 1440 laptop, 410 at 2560
 * — and came at up to 900. Azoth's own page, which shows them larger, keeps
 * the full files.
 *
 * Output: clients/azoth-biotech/hero/mushrooms/home/<name>.webp. Re-run when a
 * file in mushrooms/solid changes.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PUBLIC } from "./sources.mjs";

const DIR = path.join(PUBLIC, "content/clients/azoth-biotech/hero/mushrooms");
const WIDTH = 540;

fs.mkdirSync(path.join(DIR, "home"), { recursive: true });
let before = 0;
let after = 0;
for (const f of fs.readdirSync(path.join(DIR, "solid")).filter((n) => n.endsWith(".webp"))) {
  const src = path.join(DIR, "solid", f);
  const out = path.join(DIR, "home", f);
  await sharp(src).resize(WIDTH, null, { withoutEnlargement: true, kernel: "lanczos3" }).webp({ quality: 84, alphaQuality: 90, effort: 6, smartSubsample: true }).toFile(out);
  before += fs.statSync(src).size;
  after += fs.statSync(out).size;
  console.log(`${f}  ${Math.round(fs.statSync(src).size / 1024)} → ${Math.round(fs.statSync(out).size / 1024)} KB`);
}
console.log(`${Math.round(before / 1024)} → ${Math.round(after / 1024)} KB`);
