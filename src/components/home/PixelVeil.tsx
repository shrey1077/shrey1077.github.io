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
 * ⚠ EVERY MOVE IS THE ORB'S TO THE BRAIN since 2026-12-23 (owner: "same
 * movement throughout the website up and down, just like we have between main
 * page and brain page"): the first of the two above, from below, in CELL's
 * squares, for them all — the steps' 7px sweep and the switch of side's
 * squares are gone from here (paintSweep and PAN_CELL are kept, unused by it).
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
import { STEP_CELL, easeTime, gridFor } from "@/components/home/pixelDissolve";
import { chargeLight, paintCharge, paintTurn } from "@/components/home/veilTiles";

export function PixelVeil({
  p,
  trackX,
  charge,
  reduceMotion,
}: {
  /** The camera, in slides. */
  p: MotionValue<number>;
  /** The side the camera is on, 0 (logic) … 1 (creative), part-way between. */
  trackX: MotionValue<number>;
  /** How far a scroll has built towards the next slide, 0 … 1. */
  charge: MotionValue<number>;
  reduceMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const raf = useRef(0);

  const draw = () => {
    raf.current = 0;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (reduceMotion || !w || !h) return;

    // How far through a move the camera is.
    const v = p.get();
    const f = v - Math.floor(v);
    const moving = f > 0.002 && f < 0.998;
    const c = charge.get();
    if (!moving && c <= 0.002) {
      canvas.style.visibility = "hidden";
      return;
    }
    canvas.style.visibility = "visible";

    // A move with a creative slide at either end lights its accents in paint,
    // not graphite; the charge by the slide it is on.
    const creative = trackX.get() > 0.002;

    // The move's tiles, from below, where the next slide rises from; back up
    // they play backwards, from the top.
    if (moving) {
      const grid = gridFor(w, h);
      paintTurn(ctx, grid, grid.start("below"), easeTime(f), creative);
    }
    // The charge, from the corners in — fading out over the move as it takes
    // over. (The corners' order is worked out only once a charge is up: in the
    // band's small squares it is a sort of some 27,000.)
    if (c > 0.002) {
      const base = gridFor(w, h, STEP_CELL);
      const light = chargeLight(base, base.start("corners"), c);
      if (light) paintCharge(ctx, base, light, creative);
    }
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
