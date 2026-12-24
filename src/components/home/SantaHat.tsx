/**
 * SantaHat — the hat on the photo's ring for the season (owner, 2026-12-24),
 * until 7 January (constants/festive).
 *
 * TWO HATS, one per half of the photo, so it turns with it square by square:
 * on the line half it is drawn — flat red, inked round, a few hatching
 * strokes; on the paint half it is painted — soft, shaded, no line. PortraitOrb
 * puts one inside each half, under that half's clip, in the same place.
 *
 * Worn on the ring's upper left, tipped over that way: the frame is empty
 * there on both halves (the paint is all to the right), and the hat stands
 * clear of the name above it. Its brim is an arc of the ring's own circle.
 * Drawn in the frame's own units (1200 × 606), so it goes where the ring goes
 * at every size.
 */

/** The frame, and the ring in it (PortraitOrb's DISC_CX, RING_*). */
const FRAME_W = 1200;
const FRAME_H = 606;
const CX = 561;
const CY = 288;
const R = 226;
/** How far round the ring from its top it sits, degrees (left is minus), and
 *  its size. */
const TILT = -35;
const SCALE = 0.95;

/** The brim's tufts: angle round the ring from its middle (degrees), radius. */
const TUFTS: [number, number][] = [
  [-24.5, 17], [-19, 21], [-13, 20], [-7, 22], [-1, 20.5], [5, 22], [11, 20], [17, 21.5], [23, 18],
];
const rad = (d: number) => (d * Math.PI) / 180;
/** A point of the ring's circle, the ring's top at 0,0. */
const onRing = (deg: number, out = 0): [number, number] => [
  +((R + out) * Math.sin(rad(deg))).toFixed(1),
  +(R - (R + out) * Math.cos(rad(deg))).toFixed(1),
];
const [LX, LY] = onRing(-21);
const [RX, RY] = onRing(21);
/** The cap: up from the brim, over, and down to its tip on the left. */
const CAP = `M${RX} ${RY}C80 -48 48 -102 0 -119C-46 -134 -98 -110 -114 -54C-98 -78 -78 -88 -60 -76C-64 -42 -73 -12 ${LX} ${LY}Z`;
/** Where the tip hangs: the bobble. */
const BOB: [number, number] = [-114, -44];
const BOB_TUFTS: [number, number, number][] = [
  [0, 0, 20], [-11, -7, 11], [9, -10, 11], [12, 6, 11], [-1, 13, 11], [-13, 6, 10.5],
];

export function SantaHat({ half }: { half: "line" | "paint" }) {
  const [x, y] = [CX + R * Math.sin(rad(TILT)), CY - R * Math.cos(rad(TILT))];
  const brim = TUFTS.map(([a, r]) => [...onRing(a, 2), r] as [number, number, number]);
  const bob = BOB_TUFTS.map(([dx, dy, r]) => [BOB[0] + dx, BOB[1] + dy, r] as [number, number, number]);
  const dots = (list: [number, number, number][], grow = 0, dx = 0, dy = 0) =>
    list.map(([cx, cy, r], i) => <circle key={i} cx={cx + dx} cy={cy + dy} r={Math.max(1, r + grow)} />);
  const line = half === "line";
  return (
    <svg
      aria-hidden
      data-santa-hat={half}
      viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${TILT}) scale(${SCALE})`}>
        {line ? (
          <>
            <path d={CAP} fill="#d8232a" stroke="#141414" strokeWidth={5} strokeLinejoin="round" />
            {/* The fold, and the hatching down the shaded side. */}
            <path d="M-60 -76C-48 -88 -30 -95 -10 -93" fill="none" stroke="#141414" strokeWidth={4} strokeLinecap="round" />
            <path
              d="M66 -8L50 -26M58 -34L40 -54M46 -58L30 -74M-36 -14L-46 -26M-22 -20L-38 -40"
              fill="none"
              stroke="#141414"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <g fill="#141414">
              {dots(brim, 2.5)}
              {dots(bob, 2.5)}
            </g>
            <g fill="#ffffff">
              {dots(brim, -2)}
              {dots(bob, -2)}
            </g>
          </>
        ) : (
          <>
            <defs>
              <linearGradient id="hat-cap" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ff5a4e" />
                <stop offset="0.45" stopColor="#e01f2d" />
                <stop offset="1" stopColor="#97091c" />
              </linearGradient>
              <linearGradient id="hat-fold" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7d0516" stopOpacity="0" />
                <stop offset="1" stopColor="#7d0516" stopOpacity="0.75" />
              </linearGradient>
            </defs>
            <path d={CAP} fill="url(#hat-cap)" />
            {/* The shade under the fold, and the light along its top. */}
            <path d={`M-60 -76C-48 -90 -24 -98 2 -94C-18 -66 -32 -32 -40 ${LY - 6}L${LX} ${LY}C-73 -12 -64 -42 -60 -76Z`} fill="url(#hat-fold)" />
            <path d="M-94 -86C-74 -112 -38 -117 -6 -107" fill="none" stroke="#ff9b8c" strokeOpacity="0.7" strokeWidth={6} strokeLinecap="round" />
            {/* The fur: its shade, then itself, then the light on it. */}
            <g fill="#b9c8da">
              {dots(brim, 1, 1.5, 3.5)}
              {dots(bob, 0.5, 1.5, 3)}
            </g>
            <g fill="#eef3f9">
              {dots(brim)}
              {dots(bob)}
            </g>
            <g fill="#ffffff">
              {dots(brim, -7, -2, -4)}
              {dots(bob, -5, -2, -3)}
            </g>
          </>
        )}
      </g>
    </svg>
  );
}
