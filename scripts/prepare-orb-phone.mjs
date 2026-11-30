/**
 * prepare-orb-phone.mjs — the portrait orb's two halves for phones (owner,
 * 2026-12-01: "do 3 and 4" — the fourth speed step).
 *
 * The orb is the first screen's picture, and the largest: orb-paint.webp
 * 305 KB and orb-line.webp 80 KB, both 1200 × 606. A phone draws the orb about
 * 1100 device px wide on a 3× screen (367 CSS px; held sideways, 594 CSS px at
 * 0.61 × 3), 680 on a 2× one (measured 2026-12-01, .perf-tools/orbsize.mjs),
 * so its copy is 1000 × 505 — under 10% short of the widest, which the face
 * does not show — at q74: 98 KB and 30 KB, 128 KB for the pair instead of 385.
 * 900 (84 + 26 KB) was as good to the eye; 800 began to soften the glasses.
 *
 * ⚠ BOTH HALVES ARE RESIZED ALIKE, so they stay registered to each other
 * (PortraitOrb: they are pre-aligned onto one canvas). Checked: the paint
 * half's opaque box and centroid are the same as the full one's to 0.5 px.
 *
 * Made from the shipped files (the build step that aligned them is not in the
 * repo); shrinking to 0.83× costs nothing visible.
 *
 * Source: public/content/portrait/orb-{line,paint}.webp
 * Output: public/content/portrait/orb-{line,paint}-phone.webp
 * Idempotent. Node ≥ 18, sharp.
 */

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { PUBLIC } from "./sources.mjs";

const DIR = path.join(PUBLIC, "content/portrait");
for (const half of ["line", "paint"]) {
  const src = path.join(DIR, `orb-${half}.webp`);
  const out = path.join(DIR, `orb-${half}-phone.webp`);
  await sharp(src)
    .resize(1000, 505, { kernel: "lanczos3", fit: "fill" })
    .webp({ quality: 74, alphaQuality: 70, effort: 6, smartSubsample: true })
    .toFile(out);
  console.log(`orb-${half}: ${Math.round(fs.statSync(src).size / 1024)} KB → ${Math.round(fs.statSync(out).size / 1024)} KB`);
}
