/**
 * prepare-tata-helmet — the student turning to face the camera, the white
 * helmet coming down on him and his arms folding, as stills, for the home
 * page's Tata slide (owner, 2026-12-29: "replace tata slide interaction with
 * this video, end to end no cutting"). It took the place of the first second
 * of an earlier film (prepare-tata-turn.mjs; its frames are kept, unlinked).
 *
 * The whole film, first frame to last: 4 s at 24 fps, every second frame and
 * the last one — 49 stills — in two widths (the big one for a laptop, the
 * small one for a phone):
 *
 *   public/content/clients/tata-iis/hero/helmet/1600/NN.webp
 *   public/content/clients/tata-iis/hero/helmet/960/NN.webp
 *
 *   node scripts/prepare-tata-helmet.mjs "<film.mp4>"
 *
 * Needs ffmpeg.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) throw new Error('usage: node scripts/prepare-tata-helmet.mjs "<film.mp4>"');
const OUT = path.resolve("public/content/clients/tata-iis/hero/helmet");
const SIZES = { 1600: 64, 960: 68 }; // width: webp quality

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tata-helmet-"));
execFileSync("ffmpeg", ["-v", "error", "-i", SRC, "-an", path.join(tmp, "%03d.png")]);
const all = fs.readdirSync(tmp).sort();
const last = all.length - 1;
const picked = [...new Set([...all.keys()].filter((k) => k % 2 === 0).concat(last))];
for (const [w, quality] of Object.entries(SIZES)) {
  const dir = path.join(OUT, w);
  fs.mkdirSync(dir, { recursive: true });
  let bytes = 0;
  await Promise.all(
    picked.map(async (k, i) => {
      const { size } = await sharp(path.join(tmp, all[k])).resize({ width: +w }).webp({ quality }).toFile(path.join(dir, `${String(i).padStart(2, "0")}.webp`));
      bytes += size;
    }),
  );
  console.log(`${w}px: ${picked.length} of ${all.length} frames, ${Math.round(bytes / 1024)} KB`);
}
fs.rmSync(tmp, { recursive: true, force: true });
