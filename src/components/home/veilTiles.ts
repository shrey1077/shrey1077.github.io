/**
 * veilTiles — the glass tiles that light over the squares as a dissolve turns
 * them, drawn on a canvas: the stage's (PixelVeil) and a tab panel's
 * (TataTabs) — one look for both (2026-12-02; until then PixelVeil drew them
 * itself).
 *
 * A tile: a pale glass face with a graphite hairline; a few carry a dark
 * "data" core and a few light solid — the site's own greys. On the creative
 * side those few dark ones are PAINT (owner, 2026-10-10: "the very few random
 * pixels that are black in color should be in rainbow colors"), each square
 * taking the colour of its place in a sweep across the screen.
 *
 * THE CHARGE (owner, 2026-12-02: "until the threshold for scrolling is
 * reached it should have the pixels in corners but only after a hard scroll
 * will it dissolve into the next side, if threshold is not reached, pixels
 * will disappear slowly and slide will stay"): `paintCharge` lights tiles in
 * the four corners, further in the harder the visitor has scrolled.
 */

import { RAINBOW } from "@/components/home/MoodField";
import { hash, turned, type Grid } from "@/components/home/pixelDissolve";

/** THE BAND'S SQUARES (2026-12-10 — a step's, and the charge's, are the foot
 *  band's 7px since then: pixelDissolve, STEP_CELL). A tile on every one of
 *  them read as a grey smear, and was thousands to draw a frame: below
 *  SMALL_CELL only BAND_SHARE of the squares light, each by its own fixed
 *  chance — a glitter, as the band's own squares blink. */
const SMALL_CELL = 12;
const BAND_SHARE = 0.32;

/** Shares of the squares that carry a dark core, and that light solid. */
const CORE_SHARE = 0.09;
const SOLID_SHARE = 0.035;
/** At a full charge, the share of the squares lit, from the corners in. */
const CHARGE_REACH = 0.22;
/** Of the charge's tiles, the share lit solid. */
const CHARGE_SOLID = 0.22;
/** …and how soft its inner edge is, as a share of that reach. */
const CHARGE_FEATHER = 0.4;

/** The rainbow as 0–255 RGB, and the colour at `u` turns round it. */
const PAINT = RAINBOW.map((hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
});
function paintAt(u: number): string {
  const t = (((u % 1) + 1) % 1) * PAINT.length;
  const i = Math.floor(t);
  const f = t - i;
  const a = PAINT[i];
  const b = PAINT[(i + 1) % PAINT.length];
  return `${Math.round(a[0] + (b[0] - a[0]) * f)}, ${Math.round(a[1] + (b[1] - a[1]) * f)}, ${Math.round(a[2] + (b[2] - a[2]) * f)}`;
}

/** Square k's tile, lit `a` (0 … 1). */
function tile(ctx: CanvasRenderingContext2D, grid: Grid, k: number, a: number, creative: boolean) {
  const side = grid.cell;
  // The tile swells a little as it lights.
  const e = side * (0.72 + 0.28 * a) - 2;
  const x = grid.x[k] + (side - e) / 2;
  const y = grid.y[k] + (side - e) / 2;
  const r = grid.seed[k];
  // The accent's colour: graphite, or the paint of this square's place.
  const ink =
    r < SOLID_SHARE + CORE_SHARE
      ? creative
        ? paintAt(((grid.x[k] + side / 2) / grid.w) * 0.9 + ((grid.y[k] + side / 2) / grid.h) * 0.3)
        : "24, 24, 27"
      : "";
  if (r < SOLID_SHARE) {
    ctx.fillStyle = `rgba(${ink}, ${(creative ? 0.88 : 0.78) * a})`;
    ctx.fillRect(x, y, e, e);
    return;
  }
  ctx.fillStyle = `rgba(244, 244, 245, ${0.86 * a})`;
  ctx.fillRect(x, y, e, e);
  ctx.strokeStyle = `rgba(24, 24, 27, ${0.32 * a})`;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, e - 1, e - 1);
  if (r < SOLID_SHARE + CORE_SHARE) {
    const c = e * 0.26;
    ctx.fillStyle = `rgba(${ink}, ${(creative ? 0.9 : 0.7) * a})`;
    ctx.fillRect(x + (e - c) / 2, y + (e - c) / 2, c, c);
  }
}

/** The tiles of a dissolve at time-share `g`: each lights as its square
 *  turns, brightest at the half of the turn — the moment the view going has
 *  left that square and the one coming has not yet arrived. `under`, when
 *  given, is how lit a square already is (the charge), so the two never stack. */
export function paintTurn(ctx: CanvasRenderingContext2D, grid: Grid, start: Float32Array, g: number, creative: boolean, under?: Float32Array) {
  for (let k = 0; k < grid.n; k++) {
    const t = turned(start, k, g);
    const lit = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
    const a = under ? Math.max(lit, under[k]) : lit;
    if (a > 0.004) tile(ctx, grid, k, a, creative);
  }
}

/** A step's tiles in the band's squares (pixelDissolve, sweepClip): along the
 *  front only, each lit by how near the middle of the front it stands
 *  (`at`, its place across it, −1 … 1), and only BAND_SHARE of them. */
export function paintSweep(ctx: CanvasRenderingContext2D, grid: Grid, at: (k: number) => number, creative: boolean) {
  for (let j = 0; j < grid.rows; j++) {
    const d = at(j); // column 0 of row j: the row's place
    if (d <= -1 || d >= 1) continue;
    const a = Math.sin(Math.PI * ((d + 1) / 2));
    if (a <= 0.004) continue;
    for (let i = 0; i < grid.cols; i++) {
      const k = i * grid.rows + j;
      if (hash(k, 29) < BAND_SHARE) tile(ctx, grid, k, a, creative);
    }
  }
}

/** How lit each square is by a charge of `charge` (0 … 1): the squares
 *  nearest the corners first, in the order of the corners' dissolve (`order`,
 *  its starts), with a soft inner edge. Null when nothing is lit. */
export function chargeLight(grid: Grid, order: Float32Array, charge: number): Float32Array | null {
  if (charge <= 0.002) return null;
  const reach = charge * CHARGE_REACH;
  const feather = CHARGE_REACH * CHARGE_FEATHER;
  const last = order.reduce((m, v) => Math.max(m, v), 0) || 1;
  const out = new Float32Array(grid.n);
  for (let k = 0; k < grid.n; k++) {
    const d = reach - order[k] / last;
    if (d > 0) out[k] = Math.min(1, d / feather) * (0.7 + 0.3 * charge);
  }
  return out;
}

/** The charge's tiles alone — darker than a dissolve's glass, which on a
 *  still white slide would hardly show: a grey face with a graphite edge, and
 *  some lit solid (graphite, or paint on the creative side). */
export function paintCharge(ctx: CanvasRenderingContext2D, grid: Grid, light: Float32Array, creative: boolean) {
  const side = grid.cell;
  // In the band's small squares, only some light (BAND_SHARE).
  const share = side < SMALL_CELL ? BAND_SHARE : 1;
  for (let k = 0; k < grid.n; k++) {
    const a = light[k];
    if (a <= 0.004) continue;
    if (share < 1 && hash(k, 53) >= share) continue;
    const e = side * (0.7 + 0.3 * a) - 2;
    const x = grid.x[k] + (side - e) / 2;
    const y = grid.y[k] + (side - e) / 2;
    if (grid.seed[k] < CHARGE_SOLID) {
      const ink = creative ? paintAt(((grid.x[k] + side / 2) / grid.w) * 0.9 + ((grid.y[k] + side / 2) / grid.h) * 0.3) : "24, 24, 27";
      ctx.fillStyle = `rgba(${ink}, ${0.82 * a})`;
      ctx.fillRect(x, y, e, e);
      continue;
    }
    ctx.fillStyle = `rgba(212, 212, 216, ${0.92 * a})`;
    ctx.fillRect(x, y, e, e);
    ctx.strokeStyle = `rgba(24, 24, 27, ${0.55 * a})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, e - 1, e - 1);
  }
}
