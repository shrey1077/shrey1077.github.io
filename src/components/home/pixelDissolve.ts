/**
 * pixelDissolve — the half-inch squares every move of the Flythrough turns
 * over on (2026-10-10, owner: "the pixel effect between transitions is very
 * quick, and i need it across the width of the screen … dont remove the fly
 * through effect, just the dissolve should be done in pixel effects").
 *
 * The screen is one grid of CELL px squares, and each square has its own
 * moment in a move. Two things read that one timing, so they always agree:
 *   · the rooms' CLIP (Flythrough's Slide): on a step between two rooms the
 *     one flying past shrinks away square by square while the one arriving
 *     grows in, square by square, behind it — the fly-through's dissolve,
 *     done in pixels instead of a fade;
 *   · the VEIL (PixelVeil): a glass tile that lights over each square at the
 *     moment it turns, so the wave reads across the whole screen — over the
 *     white ground too, where a room has nothing to dissolve.
 *
 * The order the squares go in is fixed per screen size: from the middle
 * outward on a fly-through (it opens like a tunnel), from the side the new
 * view comes in on a move across the plane — each blended with a slow noise,
 * so neighbours turn in drifting clusters rather than in rings or rows, and
 * ranked so the squares turn at an even rate from the first to the last.
 *
 * Timing is in TIME, not distance: the flights ease (FLY_EASE), and squares
 * spread evenly over the eased camera would all turn in its fast middle.
 * `easeTime` takes the camera's progress back to the share of the flight's
 * time gone, so the squares turn at a steady pace from take-off to landing.
 */

/** The square, CSS px — the steps between slides. HALVED on 2026-10-14 (owner:
 *  "half the size of pixels in slide transitions effects"): 24, a quarter
 *  inch at 96 dpi; it was 48, half an inch. PAN_CELL follows it by φ. */
export const CELL = 24;
/** The golden ratio. */
export const PHI = (1 + Math.sqrt(5)) / 2;
/** The squares of a move ACROSS — the pan between the two tracks, left to
 *  right (owner, 2026-10-14: "smaller pixels, follow golden ratio to
 *  determine size as compared to size of slide transition"): CELL ÷ φ —
 *  14.8, to the whole pixel (15) so neighbouring squares meet without a
 *  seam. (29.7 → 30 while CELL was 48.) */
export const PAN_CELL = Math.round(CELL / PHI);
/** The foot band's square, CSS px (FootBand), and the half-width of its
 *  pixelated edge, in squares — where its black and its paint mix. */
export const BAND_CELL = 7;
export const BAND_EDGE = 3.5;
/** The squares of a STEP between slides. DOUBLED to 48 on 2026-12-08 (owner:
 *  "the pixel transition is a bit random between slides, lets convert it to
 *  double sized pixels (than current, during transitions between slides) and
 *  do in a flythrough motion from top to bottom"); ⚠ since 2026-12-10 THE
 *  FOOT BAND'S OWN, 7 (owner: "the pixel size during transition needs to be
 *  smaller, same as the section above footer"). At that size a square no
 *  longer shrinks away: it FLIPS, from the slide going to the slide coming,
 *  as the band's squares do — see `sweepClip`. CELL stays for the orb to the
 *  brain and Tata's tabs, and PAN_CELL off it. */
export const STEP_CELL = BAND_CELL;
/** The step's front, the rows where the two slides' squares mix, as a
 *  half-width in squares — the foot band's edge, a little wider, laid
 *  across the screen and running down it. */
export const STEP_EDGE = BAND_EDGE * 2;
/** Of a move, the share one square takes to turn over. The last starts at
 *  1 − WINDOW, so it has just turned as the move lands. */
export const WINDOW = 0.36;
/** The flights' ease, as a CSS cubic-bezier — Flythrough's flights and pans. */
// ⚠ A GENTLE START since 2026-10-15 (owner: "it feels like it stops for a
// while just after beginning of transition and then continues. make it a
// smooth and continuous movement"): it was (0.65, 0, 0.35, 1), which covers
// barely 7% of the way in the first quarter of the time — a hold, then a
// lunge. This one is under way at once and settles long and soft.
export const FLY_EASE = [0.33, 0, 0.22, 1] as const;

/** Where a move's wave comes from: the middle, or a side — or, for a
 *  fly-through since 2026-10-17, the RIM, the slide's edges and corners
 *  (owner: "i can see borders of outgoing and incoming slides … the corners
 *  of outgoing slide will start disappearing first while moving, and for
 *  incoming slides, their corners will animate in last"): the slide going
 *  dissolves "rim-first", from its border inward, so its edges are gone at
 *  the start; the one coming builds "rim-last", its border the last squares
 *  in, as it lands. The rim is the box's own (the nearer of the side and the
 *  top or bottom), so all four edges keep the rule, not only the corners. */
export type WaveFrom = "centre" | "corners" | "rim-first" | "rim-last" | "below" | "below-left" | "below-right" | "left" | "right" | "top-down" | "bottom-up";

/** THE STEP'S SWEEP (owner, 2026-12-08 — see STEP_CELL): every step between
 *  slides turns its squares from the top of the screen to the foot, in rows,
 *  the slide going and the slide coming in the one wave — no corners-or-
 *  middle by turns, and only a breath of the drifting noise, so it reads as
 *  one front travelling down. "top-down" is the step played forwards;
 *  "bottom-up" is the same order the other way round, for a step back, which
 *  plays its move backwards — so on the screen it too runs top to bottom. */
export const stepWave = (forward: boolean): WaveFrom => (forward ? "top-down" : "bottom-up");

/** THE TWO DISSOLVES, TAKING TURNS (owner, 2026-12-02: "For pixel dissolve
 *  effect we will have two behaviours that will alternate, 1. corner pixel
 *  dissolve first and center pixels at the end, 2. vice versa of 1"):
 *  "corners" — the squares furthest from the middle turn first, the middle
 *  last; "centre" — the middle first, the corners last. Every dissolve that
 *  changes what is on screen (the slides from the brain on, Tata's tabs)
 *  plays the other one from the last it played (`alternator`). */
export type Turn = "corners" | "centre";
export const otherTurn = (t: Turn): Turn => (t === "corners" ? "centre" : "corners");
/** Hands out the two dissolves in turn, the corners first. */
export function alternator() {
  let n = 0;
  return (): Turn => (n++ % 2 === 0 ? "corners" : "centre");
}

/** A fly-through's two halves, staggered (2026-10-17): the room going is in
 *  front, so were it to keep its middle to the end (rim-first) the room
 *  coming would show only as a ring round it. So the one going runs its
 *  squares over the first OUT_SPAN of the move and the one coming over the
 *  last stretch from IN_FROM — as the old middle leaves, the new middle is
 *  already there, and the new border is still the last in. Each maps the
 *  move's time-share to its own. */
const OUT_SPAN = 0.62;
const IN_FROM = 0.34;
export const flyOutTime = (g: number) => Math.min(1, g / OUT_SPAN);
export const flyInTime = (g: number) => Math.max(0, (g - IN_FROM) / (1 - IN_FROM));

const FROM: Record<Exclude<WaveFrom, "centre" | "corners" | "rim-first" | "rim-last">, { x: number; y: number }> = {
  "top-down": { x: 0, y: -1 },
  "bottom-up": { x: 0, y: 1 },
  below: { x: 0, y: 1 },
  "below-left": { x: -1, y: 1 },
  "below-right": { x: 1, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** A fixed pseudo-random number in [0, 1) per lattice point. */
export function hash(i: number, j: number) {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Smooth value noise in [0, 1): `scale` cells to a lattice step. */
export function noise(i: number, j: number, scale: number) {
  const x = i / scale;
  const y = j / scale;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const a = hash(x0 + 17, y0 + 5);
  const b = hash(x0 + 18, y0 + 5);
  const c = hash(x0 + 17, y0 + 6);
  const d = hash(x0 + 18, y0 + 6);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Cubic bezier coordinate for control values a, b (ends at 0 and 1). */
function bez(t: number, a: number, b: number) {
  const u = 1 - t;
  return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
}

/** The share of a flight's TIME gone when the camera is `f` of the way. */
export function easeTime(f: number) {
  if (f <= 0) return 0;
  if (f >= 1) return 1;
  const [x1, y1, x2, y2] = FLY_EASE;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (bez(m, y1, y2) < f) lo = m;
    else hi = m;
  }
  return bez((lo + hi) / 2, x1, x2);
}

export interface Grid {
  w: number;
  h: number;
  /** The square's side, px. */
  cell: number;
  /** Columns and rows; square k is column ⌊k / rows⌋, row k mod rows. */
  cols: number;
  rows: number;
  n: number;
  /** Each square's top-left corner. */
  x: Float32Array;
  y: Float32Array;
  /** A fixed random number per square — the veil's accents. */
  seed: Float32Array;
  /** When each square starts to turn, in [0, 1 − WINDOW], per wave. */
  start: (from: WaveFrom) => Float32Array;
}

const cached = new Map<string, Grid>();
/** Grids kept: the stage's two square sizes, a tab panel's (TataTabs). */
const CACHE_MAX = 6;

/** The grid for a box and square, laid out from the middle so the squares
 *  sit symmetrically. Kept per box size and square (since 2026-12-02, when a
 *  tab panel the size of no stage began dissolving too; one per square size
 *  until then — there was one stage). */
export function gridFor(w: number, h: number, cell: number = CELL): Grid {
  const id = `${cell}|${w}x${h}`;
  const hit = cached.get(id);
  if (hit) return hit;
  const CELL = cell;
  const cols = Math.ceil(w / CELL) + 1;
  const rows = Math.ceil(h / CELL) + 1;
  const ox = (w - cols * CELL) / 2;
  const oy = (h - rows * CELL) / 2;
  const n = cols * rows;
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const seed = new Float32Array(n);
  const drift = new Float32Array(n);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const k = i * rows + j;
      x[k] = ox + i * CELL;
      y[k] = oy + j * CELL;
      seed[k] = hash(i + 101, j + 37);
      drift[k] = noise(i, j, 5);
    }
  }

  const waves = new Map<WaveFrom, Float32Array>();
  const start = (from: WaveFrom) => {
    const hit = waves.get(from);
    if (hit) return hit;
    // How far along the wave each square is, 0 where it starts … 1.
    const along = new Float32Array(n);
    const half = Math.hypot(w, h) / 2;
    for (let k = 0; k < n; k++) {
      const cx = x[k] + CELL / 2 - w / 2;
      const cy = y[k] + CELL / 2 - h / 2;
      if (from === "centre" || from === "corners") {
        // By straight distance from the middle, so the four corners are the
        // furthest of all — the first to go on "corners", the last on "centre".
        const r = Math.min(1, Math.hypot(cx, cy) / half);
        along[k] = from === "centre" ? r : 1 - r;
      } else if (from === "rim-first" || from === "rim-last") {
        // 1 on the border, 0 at the middle: how near the nearer edge is.
        const rim = Math.min(1, Math.max(Math.abs(cx) / (w / 2), Math.abs(cy) / (h / 2)));
        along[k] = from === "rim-last" ? rim : 1 - rim;
      } else {
        const d = FROM[from];
        const len = Math.hypot(d.x, d.y);
        const reach = (Math.abs(d.x) * w + Math.abs(d.y) * h) / len;
        along[k] = clamp01(0.5 - (cx * d.x + cy * d.y) / len / reach);
      }
    }
    // Blend with the drifting noise, then rank, so the squares turn at an
    // even rate however the blend is spread.
    // The rim waves keep their order close (less drift), so the border is
    // reliably the first squares out and the last in, still in squares.
    // The step's sweep keeps its rows nearly straight (2026-12-08).
    const mix =
      from === "centre" || from === "corners"
        ? 0.4
        : from === "rim-first" || from === "rim-last"
          ? 0.18
          : from === "top-down" || from === "bottom-up"
            ? 0.06
            : 0.32;
    const key = new Float32Array(n);
    for (let k = 0; k < n; k++) key[k] = (1 - mix) * along[k] + mix * drift[k] + (seed[k] - 0.5) * 0.05;
    const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => key[a] - key[b]);
    const s = new Float32Array(n);
    order.forEach((k, r) => {
      s[k] = (n > 1 ? r / (n - 1) : 0) * (1 - WINDOW);
    });
    waves.set(from, s);
    return s;
  };

  const grid: Grid = { w, h, cell, cols, rows, n, x, y, seed, start };
  if (cached.size >= CACHE_MAX) cached.delete(cached.keys().next().value as string);
  cached.set(id, grid);
  return grid;
}

/** How far square `k` has turned, 0 … 1, at time-share `g` of the move. */
export function turned(start: Float32Array, k: number, g: number) {
  return clamp01((g - start[k]) / WINDOW);
}

/**
 * The clip for a view on a move, at time-share `g`: "out" for the one going
 * (each square shrinks away over the first half of its turn), "in" for the
 * one arriving (each grows in over the second half). The veil's tile is
 * brightest at the half, over the hand-over. `from` is the wave's origin (a
 * fly-through's middle by default); `dx`, `dy` shift the squares into the
 * view's own coordinates when the view itself is moving, and `scale` undoes
 * a camera that has lifted (scaled about the screen's middle), so the
 * squares stay put on the SCREEN, under the veil's tiles, while the view
 * slides and shrinks beneath them.
 * Returns "none" when nothing is clipped yet, "" when nothing is left.
 */
export function clipFor(
  grid: Grid,
  g: number,
  role: "out" | "in",
  from: WaveFrom = "centre",
  dx = 0,
  dy = 0,
  scale = 1,
): string {
  const s = grid.start(from);
  const CELL = grid.cell / scale;
  const mx = grid.w / 2;
  const my = grid.h / 2;
  const X = (x: number) => (x - mx) / scale + mx + dx;
  const Y = (y: number) => (y - my) / scale + my + dy;
  let path = "";
  let whole = 0;
  const f = (v: number) => v.toFixed(1);
  // Row by row, so a run of whole squares goes down as ONE strip — far fewer
  // shapes for the browser to cut with now the squares are small (24px, and
  // 15 on a pan; 2026-10-14).
  for (let j = 0; j < grid.rows; j++) {
    let run = -1; // the first column of a run of whole squares
    for (let i = 0; i <= grid.cols; i++) {
      const k = i * grid.rows + j;
      let size = 0;
      if (i < grid.cols) {
        const t = turned(s, k, g);
        size = role === "out" ? 1 - smooth(clamp01(t * 2)) : smooth(clamp01(t * 2 - 1));
      }
      if (size >= 0.998) {
        whole++;
        if (run < 0) run = i;
        continue;
      }
      if (run >= 0) {
        // A hair over the strip, so it meets its neighbours without a seam.
        const k0 = run * grid.rows + j;
        const len = (i - run) * CELL;
        path += `M${f(X(grid.x[k0]) - 0.5)} ${f(Y(grid.y[k0]) - 0.5)}h${f(len + 1)}v${f(CELL + 1)}h-${f(len + 1)}z`;
        run = -1;
      }
      if (size <= 0.002 || i === grid.cols) continue;
      const e = CELL * size;
      const ix = X(grid.x[k]) + (CELL - e) / 2;
      const iy = Y(grid.y[k]) + (CELL - e) / 2;
      path += `M${f(ix)} ${f(iy)}h${f(e)}v${f(e)}h-${f(e)}z`;
    }
  }
  if (whole === grid.n) return "none";
  return path ? `path("${path}")` : "";
}

/**
 * THE STEP'S SWEEP IN THE BAND'S SQUARES (2026-12-10 — see STEP_CELL). A
 * front runs down the screen at an even pace over the move; above it, every
 * square has flipped to the slide coming, below it none has, and across it —
 * STEP_EDGE squares either side — they mix as the foot band's black and
 * paint do: the nearer the front's top, the likelier a square has flipped,
 * each by its own fixed chance. Nothing shrinks, so the two slides share the
 * squares with no gap between them, and a clip is a handful of strips: the
 * rows wholly flipped as one block, the rows untouched as another, and the
 * mixed rows run by run — a few hundred shapes where shrinking squares this
 * small took tens of thousands (measured: ~5 fps on a slowed laptop).
 *
 * `g` is the move's time-share, 0 … 1; "top-down" moves the front down as it
 * grows, "bottom-up" as it shrinks (a step back plays its move backwards), so
 * on the screen it always runs from the top — and on a step back the squares
 * BELOW the front are the flipped ones: the slide it goes back to (the one
 * "going", in the move's own terms) comes in above the front. Square k's
 * place across the front, −1 (above) … 1 (below): `sweepAt`.
 */
function sweepFront(grid: Grid, g: number, from: WaveFrom) {
  const e = STEP_EDGE * grid.cell;
  // From just over the grid's first row to just past its last (the grid
  // runs a little past the screen at both ends).
  const top = grid.y[0];
  const reach = grid.rows * grid.cell + 2 * e;
  const p = from === "bottom-up" ? 1 - g : g;
  return { front: top - e + p * reach, e, back: from === "bottom-up" };
}
/** Row j's place across the front: −1 or less, all flipped; 1 or more, none. */
function rowAt(grid: Grid, j: number, s: { front: number; e: number }) {
  const cy = grid.y[j] + grid.cell / 2;
  return (cy - s.front) / s.e;
}
/** Has square k (in row place `d`) flipped to the slide coming? */
function flipped(grid: Grid, k: number, d: number) {
  return d <= -1 ? true : d >= 1 ? false : grid.seed[k] > (d + 1) / 2;
}
/** Square k's place across the front, −1 … 1 (beyond: out of it). */
export function sweepAt(grid: Grid, g: number, from: WaveFrom) {
  const s = sweepFront(grid, g, from);
  return (k: number) => rowAt(grid, k % grid.rows, s);
}
/** Is square k showing the slide coming? (A step back: the slide it goes
 *  back to is the one "going", in the move's own terms — see `sweepClip`.) */
export function sweepFlipped(grid: Grid, g: number, from: WaveFrom) {
  const s = sweepFront(grid, g, from);
  return (k: number) => {
    const d = rowAt(grid, k % grid.rows, s);
    return s.back ? !flipped(grid, k, d) : flipped(grid, k, d);
  };
}
/**
 * The clip of a step's view at time-share `g`, in the band's squares: "in"
 * shows the squares flipped, "out" the rest. Same returns as `clipFor`:
 * "none" when the view shows whole, "" when nothing of it is left.
 */
export function sweepClip(grid: Grid, g: number, role: "out" | "in", from: WaveFrom): string {
  const s = sweepFront(grid, g, from);
  const C = grid.cell;
  const f = (v: number) => v.toFixed(1);
  const left = grid.x[0] - 0.5;
  const width = grid.cols * C + 1;
  // A step back turns the rule over: the front still comes down, and the
  // view "going" in the move's own terms is the one above it.
  const shows = (k: number, d: number) => {
    const on = s.back ? !flipped(grid, k, d) : flipped(grid, k, d);
    return role === "in" ? on : !on;
  };
  let path = "";
  let shown = 0;
  let block = -1; // the first row of a run of rows shown whole
  const closeBlock = (j: number) => {
    if (block < 0) return;
    path += `M${f(left)} ${f(grid.y[block] - 0.5)}h${f(width)}v${f((j - block) * C + 1)}h-${f(width)}z`;
    block = -1;
  };
  for (let j = 0; j < grid.rows; j++) {
    const d = rowAt(grid, j, s);
    // Wholly one way or the other: no square of it to look at.
    if (d <= -1 || d >= 1) {
      const whole = shows(j, d); // any square of the row answers for all
      if (whole) {
        shown += grid.cols;
        if (block < 0) block = j;
      } else closeBlock(j);
      continue;
    }
    closeBlock(j);
    let run = -1;
    for (let i = 0; i <= grid.cols; i++) {
      const k = i * grid.rows + j;
      if (i < grid.cols && shows(k, d)) {
        shown++;
        if (run < 0) run = i;
        continue;
      }
      if (run >= 0) {
        const k0 = run * grid.rows + j;
        path += `M${f(grid.x[k0] - 0.5)} ${f(grid.y[k0] - 0.5)}h${f((i - run) * C + 1)}v${f(C + 1)}h-${f((i - run) * C + 1)}z`;
        run = -1;
      }
    }
  }
  closeBlock(grid.rows);
  if (shown === grid.n) return "none";
  return path ? `path("${path}")` : "";
}
