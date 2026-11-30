/**
 * prepare-lean-pngs.mjs — a WebP copy of every PNG the home page shows, at the
 * size it is shown (owner, 2026-12-01: "do 3 and 4" — the third speed step).
 *
 * The home page drew 48 PNGs, 3 MB, most of them logos many times the size of
 * their box: tsus.png 411 KB at 732 × 732 for a 74 px box, leder.png 323 KB,
 * maxbox.png 263 KB, the chess icon 42 KB for 15 px. Each gets a WebP beside
 * it (same name, .webp), no larger than it is ever drawn on the home page:
 *
 *     3 × its box on a phone (390 wide), 2.25 × on a laptop (1440 — a retina
 *     laptop, and a phone held sideways, which gets a laptop's width at
 *     ~1.8 device px each), 1.25 × at 2560 — never enlarged, never under
 *     128 px on its long side.
 *
 * The boxes were measured on the built page after a tour of every room, at
 * each width (.perf-tools/pngboxes.mjs, 2026-12-01) and are listed below, as
 * the largest DRAWN size (object-fit applied) of any copy, in CSS px.
 * Lossless or lossy, whichever is smaller — lossless kept unless it is over a
 * quarter larger (flat logos stay exact).
 *
 * ⚠ ONLY THE HOME PAGE SWAPS. RoomImage (nearness) — the home page's picture —
 * reads the list this writes (src/constants/leanPngs.ts) and draws the WebP;
 * the client pages, which show some of these logos far larger, keep the PNG.
 * The PNGs stay where they are. A PNG the home page starts to show at a
 * larger size: re-measure, update BOXES, re-run.
 *
 * Output: public/<same path>.webp, src/constants/leanPngs.ts
 * Idempotent. Node ≥ 18, sharp.
 */

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { PUBLIC, ROOT } from "./sources.mjs";

/** [path, [w, h] at 390, at 1440, at 2560] — drawn CSS px (see the header). */
const BOXES = [
  ["/chess/images/logo.png", [44, 44], [127, 74], [231, 135]],
  ["/content/career/abs.png", [32, 27], [45, 38], [67, 57]],
  ["/content/career/newsmobile.png", [183, 42], [305, 70], [468, 135]],
  ["/content/clients/abs/abs-logo.png", [97, 83], [298, 254], [446, 380]],
  ["/content/clients/abs/brands/al-fakher.png", [21, 13], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/beamer.png", [30, 11], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/death-row-vapes.png", [11, 13], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/diamond-shruumz.png", [28, 13], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/elf-bar.png", [11, 13], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/puffco.png", [30, 8], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/stiiizy.png", [20, 13], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/stundenglass.png", [30, 6], [74, 32], [110, 48]],
  ["/content/clients/abs/brands/tyson-2.png", [30, 9], [74, 32], [110, 48]],
  ["/content/clients/abs/kartpipe-logo-black.png", [59, 27], [127, 59], [231, 135]],
  ["/content/clients/azoth-biotech/brand/brands/white/kavaka.png", [81, 13], [161, 26], [242, 39]],
  ["/content/clients/azoth-biotech/brand/brands/white/mushroomworks-gear.png", [31, 31], [62, 62], [93, 94]],
  ["/content/clients/azoth-biotech/brand/brands/white/mycoactive.png", [53, 25], [106, 50], [159, 75]],
  ["/content/clients/azoth-biotech/brand/brands/white/naturalist.png", [63, 20], [126, 40], [190, 59]],
  ["/content/clients/azoth-biotech/brand/logo-azoth.png", [59, 30], [138, 74], [231, 135]],
  ["/content/clients/freelance/logos/leder.png", [59, 12], [127, 74], [231, 135]],
  ["/content/clients/freelance/logos/maxbox.png", [56, 44], [127, 74], [231, 135]],
  ["/content/clients/freelance/logos/tsus.png", [44, 44], [74, 74], [231, 135]],
  ["/content/clients/tata-iis/brand/iisa.png", [45, 33], [89, 66], [87, 64]],
  ["/content/clients/tata-iis/brand/iism.png", [106, 106], [209, 209], [204, 204]],
  ["/content/clients/tata-iis/brand/wordmark-black.png", [288, 73], [384, 97], [576, 145]],
  ["/content/clients/uid/brand/uid-logo.png", [44, 44], [127, 74], [231, 135]],
  ["/content/clients/vivid/vivid-mark.png", [59, 7], [127, 74], [231, 135]],
  ["/content/clients/zabraku-media/clients/casa-playa-grey.png", [72, 67], [77, 72], [115, 108]],
  ["/content/clients/zabraku-media/clients/rkb-grey.png", [26, 68], [28, 72], [42, 108]],
  ["/content/clients/zabraku-media/zabraku-logo-dark.png", [226, 29], [416, 104], [624, 156]],
  ["/content/icons/chess.png", [15, 14], [15, 14], [22, 22]],
  ["/content/logofolio/betright365.png", [59, 33], [127, 72], [231, 135]],
  ["/content/logofolio/fabs.png", [59, 33], [127, 72], [231, 135]],
  ["/content/logofolio/first-divine.png", [59, 33], [127, 74], [231, 135]],
  ["/content/logofolio/iis-ahmedabad.png", [59, 33], [127, 74], [231, 135]],
  ["/content/logofolio/iis-mumbai.png", [59, 33], [127, 72], [231, 135]],
  ["/content/logofolio/kavaka.png", [59, 33], [127, 74], [231, 135]],
  ["/content/logofolio/komono.png", [59, 33], [127, 72], [231, 135]],
  ["/content/logofolio/luzid.png", [112, 63], [193, 109], [308, 174]],
  ["/content/logofolio/mushroomworks.png", [59, 33], [127, 74], [231, 135]],
  ["/content/logofolio/mycoactive.png", [59, 33], [127, 72], [231, 135]],
  ["/content/logofolio/mycoveda.png", [59, 33], [127, 72], [231, 135]],
  ["/content/logofolio/naturalist.png", [59, 33], [127, 74], [231, 135]],
  ["/content/logofolio/puran-studios.png", [59, 33], [127, 74], [231, 135]],
  ["/content/logofolio/tata-iis.png", [59, 33], [153, 87], [231, 135]],
  ["/content/tools/lemonpeel.png", [23, 24], [23, 24], [24, 24]],
  ["/content/tools/leonardo.png", [21, 24], [21, 24], [24, 24]],
  ["/content/tools/postshot.png", [28, 24], [28, 24], [28, 24]],
];
const FLOOR = 128;

const kb = (n) => `${Math.round(n / 1024)}`.padStart(4);
let before = 0;
let after = 0;
const done = [];
for (const [p, phone, laptop, wide] of BOXES) {
  const src = path.join(PUBLIC, p);
  const out = src.replace(/\.png$/i, ".webp");
  const { width: nw, height: nh } = await sharp(src).metadata();
  // The box it must fill, device px, then the picture fitted inside it.
  let bw = Math.max(phone[0] * 3, laptop[0] * 2.25, wide[0] * 1.25);
  let bh = Math.max(phone[1] * 3, laptop[1] * 2.25, wide[1] * 1.25);
  let s = Math.min(1, bw / nw, bh / nh);
  s = Math.min(1, Math.max(s, FLOOR / Math.max(nw, nh)));
  const w = Math.round(nw * s);
  const h = Math.round(nh * s);
  const base = () => sharp(src).resize(w, h, { kernel: "lanczos3" });
  const lossless = await base().webp({ lossless: true, effort: 6 }).toBuffer();
  const lossy = await base().webp({ quality: 88, alphaQuality: 100, effort: 6, smartSubsample: true }).toBuffer();
  const buf = lossless.length <= lossy.length * 1.25 ? lossless : lossy;
  const png = fs.statSync(src).size;
  // No smaller than the PNG (a small flat one already near its box): the PNG stays.
  if (buf.length >= png) {
    fs.rmSync(out, { force: true });
    console.log(`${kb(png)}   kept (the WebP was ${kb(buf.length).trim()} KB)  ${p}`);
    continue;
  }
  fs.writeFileSync(out, buf);
  before += png;
  after += buf.length;
  done.push(p);
  console.log(`${kb(png)} → ${kb(buf.length)} KB  ${nw}×${nh} → ${w}×${h}  ${buf === lossless ? "lossless" : "q88"}  ${p}`);
}
console.log(`${done.length} PNGs: ${(before / 1048576).toFixed(2)} MB → ${(after / 1048576).toFixed(2)} MB`);

fs.writeFileSync(
  path.join(ROOT, "src/constants/leanPngs.ts"),
  `/**
 * The home page's PNGs that have a WebP beside them, drawn at the size the home
 * page shows them — written by scripts/prepare-lean-pngs.mjs (do not edit;
 * re-run it). RoomImage draws the WebP for any PNG listed here; the client
 * pages keep the PNG.
 */
export const LEAN_PNGS: ReadonlySet<string> = new Set([
${done.map((p) => `  ${JSON.stringify(p)},`).join("\n")}
]);

/** The WebP for a PNG listed above; anything else, as it is. */
export function leanSrc<T>(src: T): T {
  return typeof src === "string" && LEAN_PNGS.has(src) ? (src.replace(/\\.png$/i, ".webp") as T) : src;
}
`,
);
