"use client";

/**
 * FilmScrub — a short cut of film, scrubbed by the pointer across the slide:
 * its frames stills (written by a prepare script), drawn to a canvas — a
 * video seeks too slowly to follow a mouse. The pointer's place across the
 * slide's `span` picks the frame — the span's left edge the first, its right
 * edge the last — and the shown frame eases toward it, so a quick flick still
 * reads as motion. Where there is no mouse (a touch screen) the cut plays by
 * itself, there and back, with a rest at each end, and a finger dragged across
 * the span scrubs it as the mouse does, the cut playing on by itself a few
 * seconds after the finger stops. Reduced motion: the first frame, still.
 *
 * Made from the Tata slide's student turn (TataTurn, 2026-10-16) when the
 * Extincts slide took a cut of its own (2026-10-18).
 *
 * `fit`: "cover" fills the box with the whole frame, cropped about `focus`
 * (x, y: 0 … 1 — where the crop keeps); "right" shows the frame's right part,
 * from `rightFrom` of its width, whole in the box, against its right edge —
 * or, given `rightKeep`, as tall as the box, from its top, its left cut away
 * where the box is too narrow for it, but never past `rightKeep` of its
 * width (where its ink starts); narrower than that, it shrinks to fit.
 * The first frame waits for the slide to be near, the rest for the visitor to
 * come within a step of it (ReachContext).
 *
 * `cut.pan`: for a film whose figure walks across the frame, the picture
 * slides along with him so he keeps his place on the slide, clear of the
 * words (TataTurn, 2026-12-29). Only his side of it: the ground beyond, under
 * the words, is the first frame's and stands still. On a slide wider than the
 * film his side is drawn whole, top to foot, against the right edge — filling
 * the width would cut his head or his arms.
 */

import { useContext, useEffect, useLayoutEffect, useRef } from "react";
import { NearContext, ReachContext } from "@/components/home/nearness";

/** How quickly the shown frame closes on the pointer's, per second. */
const FOLLOW = 7;
/** Touch screens: a pass, there or back, and the rest at each end (ms). */
const PASS_MS = 1700;
const REST_MS = 1600;
/** Touch screens: a finger's drag holds the cut this long after it stops. */
const DRAG_REST_MS = 3500;

export interface FilmCut {
  /** The frames' folder: `${dir}/${width}/NN.webp`. */
  dir: string;
  frames: number;
  /** The film's own size. */
  w: number;
  h: number;
  /** The two widths written: the big one where the canvas is wider than
   *  1100 device px, else the small. */
  big: number;
  small: number;
  /** A figure who walks across the frame, kept in place — in shares of the
   *  frame's width:
   *  `path`, how far the picture slides right as the cut runs: [how far
   *  through the cut, how far slid], in order;
   *  `right`, his right edge on the last frame (on a narrow slide the picture
   *  slides only until this meets the slide's edge);
   *  `left`, the furthest left he reaches on the slide, slid. */
  pan?: {
    path: readonly (readonly [number, number])[];
    right: number;
    left: number;
    /** A corner of the ground with words in it, top right, that he never
     *  comes to: it stands still, so they do not slide out of the slide. Its
     *  left edge and its foot; the words' box on the first frame (left, top,
     *  right, foot); the ground's colour under them. The words are left out
     *  where they would be cut, or too small to read (WORDS_FROM). */
    corner?: { x: number; y: number; words: readonly [number, number, number, number]; ground: string };
  };
}

/** The slid picture's soft left edge, a share of its width. */
const PAN_FADE = 0.05;
/** How much of the first frame, from its left, is empty of the figure. */
const PAN_GROUND = 0.5;

/** The still corner's soft edge, a share of the picture's width; and the
 *  least width, px, that its words are drawn at. */
const CORNER_FADE = 0.01;
const WORDS_FROM = 1100;

/** A rectangle whose edges fade out over `s`, on whole pixels: its middle, its
 *  four sides, its four corners. */
function softRect(ctx: CanvasRenderingContext2D, left: number, top: number, right: number, foot: number, soft: number, rgb: string) {
  const k = ctx.getTransform().a || 1;
  const px = (v: number) => Math.round(v * k) / k;
  const [l, t, r, b, s] = [left, top, right, foot, soft].map(px);
  const paint = (g: CanvasGradient, x: number, y: number, w: number, h: number) => {
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  };
  ctx.fillStyle = `rgb(${rgb})`;
  ctx.fillRect(l, t, r - l, b - t);
  if (s <= 0) return;
  paint(ctx.createLinearGradient(l, 0, l - s, 0), l - s, t, s, b - t);
  paint(ctx.createLinearGradient(r, 0, r + s, 0), r, t, s, b - t);
  paint(ctx.createLinearGradient(0, t, 0, t - s), l, t - s, r - l, s);
  paint(ctx.createLinearGradient(0, b, 0, b + s), l, b, r - l, s);
  for (const [cx, cy, x, y] of [[l, t, l - s, t - s], [r, t, r, t - s], [l, b, l - s, b], [r, b, r, b]]) paint(ctx.createRadialGradient(cx, cy, 0, cx, cy, s), x, y, s, s);
}

/** The slide at `u` (0 … 1) through the cut. */
function panAt(pan: readonly (readonly [number, number])[], u: number) {
  for (let i = 1; i < pan.length; i++) {
    const [b, y] = pan[i];
    const [a, x] = pan[i - 1];
    if (u <= b) return x + ((y - x) * (u - a)) / (b - a);
  }
  return pan[pan.length - 1][1];
}

export function FilmScrub({
  cut,
  live,
  reduceMotion,
  fit,
  span = "full",
  focus = { x: 0.5, y: 0.5 },
  rightFrom = 0.4,
  rightKeep,
  passMs = PASS_MS,
  lift,
  className = "",
}: {
  cut: FilmCut;
  live: boolean;
  reduceMotion: boolean;
  fit: "cover" | "right";
  /** Where across the slide the pointer scrubs: all of it (the left edge the
   *  first frame, the right edge the last); its right half (left of that,
   *  the first frame); or out and back — the left edge the first frame, the
   *  middle the last, the right edge the first again (TataTurn from
   *  2026-12-02 to 2026-12-05; unused since). */
  span?: "full" | "right-half" | "out-and-back";
  focus?: { x: number; y: number };
  rightFrom?: number;
  /** With fit "right": fill the box's height, cutting the part's left as far
   *  as this share of its width before shrinking (TataTurn on a phone). */
  rightKeep?: number;
  /** Touch screens: one pass by itself, there or back (ms). */
  passMs?: number;
  /** Lightens the picture until its near-white ground is white (color-dodge,
   *  0 … 255), so no box shows round the figure on a white slide. */
  lift?: number;
  className?: string;
}) {
  const { dir, frames: FRAMES, w: SRC_W, h: SRC_H } = cut;
  const near = useContext(NearContext);
  const reached = useContext(ReachContext);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>(Array.from({ length: FRAMES }, () => null));
  const shown = useRef(0); // the frame on the canvas, as a float
  const drawn = useRef(-1);
  const size = useRef({ w: 0, h: 0, dpr: 1 });

  const draw = (force = false) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || !size.current.w || !size.current.h) return;
    let k = Math.round(shown.current);
    // The nearest frame that has arrived.
    if (!imgs.current[k]) {
      let best = -1;
      for (let d = 1; d < FRAMES && best < 0; d++) {
        if (imgs.current[k - d]) best = k - d;
        else if (imgs.current[k + d]) best = k + d;
      }
      if (best < 0) return;
      k = best;
    }
    if (k === drawn.current && !force) return;
    const img = imgs.current[k]!;
    const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // Where the whole frame stands: its left edge, its top, its width.
    let x0: number;
    let y: number;
    let dw: number;
    if (fit === "cover") {
      dw = SRC_W * Math.max(w / SRC_W, h / SRC_H);
      x0 = (w - dw) * focus.x;
      y = (h - (dw * SRC_H) / SRC_W) * focus.y;
    } else {
      // Against the right edge. Filling, a part wider than the box loses its
      // left (the canvas clips it), and it stands at the box's top.
      const sw = SRC_W * (1 - rightFrom);
      const fill = rightKeep !== undefined;
      const s = fill ? Math.min(h / SRC_H, w / (sw * (1 - rightKeep))) : Math.min(w / sw, h / SRC_H);
      dw = SRC_W * s;
      x0 = w - dw;
      y = fill ? 0 : (h - SRC_H * s) / 2;
    }
    const dh = (dw * SRC_H) / SRC_W;
    ctx.save();
    if (fit === "right") {
      ctx.beginPath();
      ctx.rect(Math.max(0, x0 + rightFrom * dw), 0, w, h);
      ctx.clip();
    }
    const pan = cut.pan;
    const full = pan ? panAt(pan.path, 1) : 0;
    if (!pan || !full) ctx.drawImage(img, x0, y, dw, dh);
    else {
      // The figure's side of the frame, slid; the rest of the slide's ground
      // is the first frame's, standing still under it.
      const wide = fit === "cover" && w / h > SRC_W / SRC_H;
      const fw = wide ? (h * SRC_W) / SRC_H : dw;
      const fx = wide ? w - fw : x0;
      const most = Math.min(full, Math.max(0, (w - fx) / fw - pan.right));
      const slid = (panAt(pan.path, k / (FRAMES - 1)) / full) * most;
      const fy = wide ? 0 : y;
      const fh = (fw * SRC_H) / SRC_W;
      ctx.drawImage(img, fx + slid * fw, fy, fw, fh);
      const first = imgs.current[0];
      if (first) {
        const edge = fx + (pan.left - (full - most) * (most ? slid / most : 0)) * fw;
        const fade = ctx.createLinearGradient(edge - PAN_FADE * fw, 0, edge, 0);
        fade.addColorStop(0, "rgba(0,0,0,0)");
        fade.addColorStop(1, "#000");
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, w, h);
        const corner = pan.corner;
        const soft = CORNER_FADE * fw;
        if (corner) {
          // The still corner: out of the slid picture, and the first frame's
          // in its place (the ground under it brings it, but on a wide
          // window, whose ground is stretched).
          const cx = fx + corner.x * fw;
          const cy = fy + corner.y * fh;
          ctx.globalCompositeOperation = "destination-out";
          softRect(ctx, cx, fy - 2 * soft, Math.max(w, cx) + 2 * soft, cy, soft, "0,0,0");
          ctx.globalCompositeOperation = "destination-over";
          if (wide) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(cx - soft, 0, w, cy + soft);
            ctx.clip();
            ctx.drawImage(first, fx, fy, fw, fh);
            ctx.restore();
          }
        }
        ctx.globalCompositeOperation = "destination-over";
        if (wide) {
          // Its empty part alone, filling the room beside him.
          const gw = Math.max(fw, edge / PAN_GROUND);
          const gh = (gw * SRC_H) / SRC_W;
          ctx.drawImage(first, 0, (h - gh) / 2, gw, gh);
        } else ctx.drawImage(first, x0, y, dw, dh);
        if (corner) {
          const [l, t, r, b] = corner.words;
          if (fw < WORDS_FROM || fx + r * fw > w - 4) {
            ctx.globalCompositeOperation = "source-over";
            softRect(ctx, fx + l * fw, fy + t * fh, fx + r * fw, fy + b * fh, soft * 0.6, corner.ground);
          }
        }
      }
    }
    if (lift) {
      ctx.globalCompositeOperation = "color-dodge";
      ctx.fillStyle = `rgb(${lift},${lift},${lift})`;
      ctx.fillRect(Math.max(0, x0), y, w, dh);
    }
    ctx.restore();
    drawn.current = k;
  };

  // The canvas's size, kept.
  useLayoutEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const fitSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth;
      const h = c.clientHeight;
      size.current = { w, h, dpr };
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      draw(true);
    };
    fitSize();
    const ro = new ResizeObserver(fitSize);
    ro.observe(c);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw reads refs
  }, [fit, focus.x, focus.y, rightKeep]);

  // The frames: when near, the first; a step away, the rest in order.
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    const width = (canvasRef.current?.clientWidth ?? 0) * Math.min(2, window.devicePixelRatio || 1) > 1100 ? cut.big : cut.small;
    const load = (k: number) =>
      new Promise<void>((ok) => {
        if (imgs.current[k]) return ok();
        const im = new Image();
        im.decoding = "async";
        // The first is the slide's picture: ahead of whatever else is loading.
        if (k === 0) im.fetchPriority = "high";
        im.src = `${dir}/${width}/${String(k).padStart(2, "0")}.webp`;
        im.onload = () => {
          if (!cancelled) {
            imgs.current[k] = im;
            draw(Math.round(shown.current) === k || drawn.current < 0);
          }
          ok();
        };
        im.onerror = () => ok();
      });
    (async () => {
      await load(0);
      if (!reached) return;
      for (let k = 1; k < FRAMES && !cancelled; k += 4) await Promise.all([k, k + 1, k + 2, k + 3].filter((j) => j < FRAMES).map(load));
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw reads refs
  }, [near, reached]);

  // The scrub: the pointer's place across the span, or by itself.
  useEffect(() => {
    if (!live || reduceMotion) {
      shown.current = 0;
      draw();
      return;
    }
    const c = canvasRef.current;
    if (!c) return;
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let target = 0;
    let raf = 0;
    let last = performance.now();
    let t0 = performance.now();
    /** A finger's drag: when it last moved (touch screens; owner, 2026-10-17:
     *  "allow user to drag on the screens"). While it is recent the cut
     *  follows the finger; DRAG_REST_MS after, it plays by itself again. */
    let dragAt = -Infinity;
    const frameAt = (x: number) => {
      // The slide is the canvas's section.
      const box = (c.closest("section") ?? c).getBoundingClientRect();
      if (span === "out-and-back") {
        const u = Math.max(0, Math.min(1, (x - box.left) / box.width));
        return (1 - Math.abs(2 * u - 1)) * (FRAMES - 1);
      }
      const from = span === "right-half" ? box.left + box.width / 2 : box.left;
      const f = (x - from) / (box.right - from);
      return Math.max(0, Math.min(1, f)) * (FRAMES - 1);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target = frameAt(e.clientX);
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || e.touches.length !== 1) return;
      const box = (c.closest("section") ?? c).getBoundingClientRect();
      if (t.clientY < box.top || t.clientY > box.bottom) return;
      target = frameAt(t.clientX);
      dragAt = performance.now();
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!mouse && now - dragAt > DRAG_REST_MS) {
        // There and back, by itself — from where the finger left it.
        if (dragAt > 0 && now - dragAt - DRAG_REST_MS < dt * 1000 + 1) t0 = now - (shown.current / (FRAMES - 1)) * passMs;
        const cycle = 2 * (passMs + REST_MS);
        const t = (now - t0) % cycle;
        const ease = (u: number) => u * u * (3 - 2 * u);
        target =
          t < passMs ? ease(t / passMs) : t < passMs + REST_MS ? 1 : t < 2 * passMs + REST_MS ? 1 - ease((t - passMs - REST_MS) / passMs) : 0;
        target *= FRAMES - 1;
      }
      shown.current += (target - shown.current) * (1 - Math.exp(-dt * FOLLOW));
      draw();
    };
    if (mouse) window.addEventListener("pointermove", onMove, { passive: true });
    else {
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
    }
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw reads refs
  }, [live, reduceMotion, span, passMs]);

  return <canvas ref={canvasRef} aria-hidden className={`block h-full w-full ${className}`} />;
}
