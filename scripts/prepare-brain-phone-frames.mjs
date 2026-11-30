/**
 * prepare-brain-phone-frames.mjs — the brain turntable's 48 frames, phone-sized
 * (owner, 2026-12-01: "do 1 and 2", the first of the speed steps — the brain
 * frames were 9.5 MB of a phone's first visit).
 *
 * Phones (BrainSequence's `onPhone`) draw these instead of the 1280 × 720 set:
 * the same 48 frames, so the turn is as smooth, at 720 × 405 and q62 — about
 * 2.9 MB in all instead of 9.5. Measured 2026-12-01 on frames 0/12/24/36/47:
 *
 *     1280 q70  9.1 MB · 960 q60  4.7 · 800 q60  3.4 · 720 q62  2.9 · 640 q70  2.5
 *
 * At a phone's size, 720 cannot be told from the full frame (compared at 1.5×
 * magnification, circuitry and spray); 640 starts to soften the circuitry.
 *
 * ⚠ MADE FROM THE SHIPPED FRAMES, not the master. The master
 * (_source/BWP/_masters/brain-alpha.webm, prepare-brain-frames.mjs) is not on
 * this machine. Shrinking to 0.5625× averages the q75 artifacts away, so the
 * second encode costs nothing visible. If the master comes back, re-run
 * prepare-brain-frames.mjs first, then this.
 *
 * ⚠ The export rule in the last rows of every frame (718–719, BrainSequence)
 * is cleared BEFORE the resize, so it cannot smear into the rows above.
 *
 * Source: public/brain/frames/NNN.webp
 * Output: public/brain/frames-phone/NNN.webp
 * Idempotent. Node ≥ 18, sharp.
 */

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { PUBLIC } from "./sources.mjs";

const SRC = path.join(PUBLIC, "brain/frames");
const DEST = path.join(PUBLIC, "brain/frames-phone");
const W = 720;
const H = 405;
/** Rows of the export rule cleared off the foot (BrainSequence's FRAME_EDGE_ROWS). */
const EDGE_ROWS = 3;

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(DEST, { recursive: true });
const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".webp")).sort();
let total = 0;
for (const f of files) {
  const { data, info } = await sharp(path.join(SRC, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = info.height - EDGE_ROWS; y < info.height; y++) data.fill(0, y * info.width * 4, (y + 1) * info.width * 4);
  const out = path.join(DEST, f);
  await sharp(data, { raw: info })
    .resize(W, H, { kernel: "lanczos3" })
    .webp({ quality: 62, alphaQuality: 50, effort: 6, smartSubsample: true })
    .toFile(out);
  total += fs.statSync(out).size;
}
console.log(`${files.length} frames → ${DEST}  (${(total / 1048576).toFixed(2)} MB, ${Math.round(total / files.length / 1024)} KB/frame)`);
