"use client";

/**
 * PixelVeil — the tiles that light over the squares as a move turns them
 * (2026-10-10, owner: "add like a half inch square pixels effect in
 * flythrough, very smooth and high tech"; then, the same day: "very quick,
 * and i need it across the width of the screen").
 *
 * One canvas over the whole stage, drawn only while a move is under way (or
 * the charge is up, below). Each square of the grid (pixelDissolve) lights as
 * a glass tile at its own moment and goes out again — brightest at the half
 * of its turn, which is exactly when the slide going has left that square and
 * the next has not yet arrived in it, so the tile covers the hand-over. The
 * wave covers the WHOLE screen, ground included:
 *   · from the orb to the brain (since 2026-10-14, owner: "need the pixel
 *     transition effect in between slide 1 and 2"), from below, where the
 *     brain rises from — unchanged since;
 *   · every move from the brain on — a step, a jump, the switch between the
 *     sides — IN PLACE since 2026-12-02 (owner: "instead of moving up and
 *     down it should dissolve in over the second slide"), its squares in the
 *     order the Flythrough chose for that move: the corners first or the
 *     middle first, in turn (`waves`) — a step, since 2026-12-08, from the
 *     top of the screen down (owner: "… from top to bottom"), and since
 *     2026-12-10 in the foot band's 7px squares (STEP_CELL; owner: "same as
 *     the section above footer"), its tiles lit along the front only, and
 *     only some of them (paintSweep); the charge's tiles are that size too,
 *     as sparse. The switch between the sides keeps its
 *     smaller squares, CELL ÷ φ (PAN_CELL; owner, 2026-10-14). Until then the
 *     slides flew — through the depth from the middle out, across the plane
 *     from the side or corner the new view came in from.
 *
 * THE CHARGE (2026-12-02): while a scroll is building towards the next slide
 * and has not yet reached it, tiles light in the corners (`charge`, 0 … 1),
 * and go out slowly if it stops short (Flythrough).
 *
 * The tiles themselves are drawn by veilTiles (shared with Tata's tabs).
 * Driven straight from the camera's motion values — it scrubs with the
 * scroll, backward as well as forward, and never re-renders React. Reduced
 * motion: nothing.
 */

import { useEffect, useRef } from "react";
import { useMotionValueEvent, type MotionValue } from "framer-motion";
import { CELL, PAN_CELL, STEP_CELL, easeTime, gridFor, sweepAt, type WaveFrom } from "@/components/home/pixelDissolve";
import { chargeLight, paintCharge, paintSweep, paintTurn } from "@/components/home/veilTiles";

/** The orders the current moves play their squares in: a step's (in the
 *  camera's own direction — see Flythrough) and a switch of side's. */
export interface Waves {
  step: WaveFrom;
  pan: WaveFrom;
}

export function PixelVeil({
  p,
  trackX,
  track,
  firstRoom,
  waves,
  charge,
  reduceMotion,
}: {
  /** The camera, in slides. */
  p: MotionValue<number>;
  /** The pan between the tracks, 0 (logic) … 1 (creative). */
  trackX: MotionValue<number>;
  /** The track the pan is heading for. */
  track: "logic" | "creative";
  /** The first room's slide: every move from the slide before it (the brain)
   *  on dissolves in place. */
  firstRoom: number;
  waves: React.RefObject<Waves>;
  /** How far a scroll has built towards the next slide, 0 … 1. */
  charge: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const raf = useRef(0);
  const trackRef = useRef(track);
  useEffect(() => {
    trackRef.current = track;
  }, [track]);

  const draw = () => {
    raf.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (reduceMotion || !w || !h) return;

    // Which move is under way, how far through it (in time), and the order
    // its squares turn in.
    const tx = trackX.get();
    const v = p.get();
    let f = 0;
    let from: WaveFrom | null = null;
    let cell = CELL;
    let sweep = false;
    if (tx > 0.002 && tx < 0.998) {
      const toCreative = trackRef.current === "creative";
      f = toCreative ? tx : 1 - tx;
      from = waves.current.pan;
      cell = PAN_CELL;
    } else {
      const base = Math.floor(v);
      f = v - base;
      // A step, down the screen (2026-12-08), in the foot band's squares,
      // lit along its front (2026-12-10).
      if (base >= firstRoom - 1) {
        from = waves.current.step;
        cell = STEP_CELL;
        sweep = true;
      }
      // The orb to the brain: the brain rises from below, in the old squares.
      else if (base === firstRoom - 2) from = "below";
    }
    const moving = !!from && f > 0.002 && f < 0.998;
    const c = charge.get();
    if (!moving && c <= 0.002) {
      canvas.style.visibility = "hidden";
      return;
    }
    canvas.style.visibility = "visible";

    // A move on the creative side lights its accents in paint, not graphite:
    // a pan by where it is heading, a step by the track it is on.
    const creative = tx > 0.002 && tx < 0.998 ? trackRef.current === "creative" : tx > 0.5;

    // The charge, in the step's squares (so the move it leads into takes over
    // in the same tiles), from the corners in.
    const base = gridFor(w, h, STEP_CELL);
    // (The corners' order is worked out only once a charge is up: in the
    // band's small squares it is a sort of some 27,000.)
    const light = c > 0.002 ? chargeLight(base, base.start("corners"), c) : null;
    if (moving && from) {
      const grid = gridFor(w, h, cell);
      // A move under way, and the charge fading out over it as the move
      // takes over from it.
      if (sweep) paintSweep(ctx, grid, sweepAt(grid, easeTime(f), from), creative);
      else paintTurn(ctx, grid, grid.start(from), easeTime(f), creative);
      if (light) paintCharge(ctx, base, light, creative);
    } else if (light) paintCharge(ctx, base, light, creative);
  };

  const schedule = () => {
    if (!raf.current) raf.current = requestAnimationFrame(draw);
  };
  useMotionValueEvent(p, "change", schedule);
  useMotionValueEvent(trackX, "change", schedule);
  useMotionValueEvent(charge, "change", schedule);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      size.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      schedule();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[125] h-full w-full"
      style={{ visibility: "hidden" }}
    />
  );
}
