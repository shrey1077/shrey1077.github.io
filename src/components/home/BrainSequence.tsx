"use client";

/**
 * BrainSequence — the brain turntable as a preloaded image sequence.
 *
 * Replaces the video scrub (which stuttered: every mouse frame set
 * `video.currentTime`, and seeking VP9-with-alpha is expensive). Here the small
 * scrub window is a set of still frames, preloaded once and drawn to a canvas —
 * so scrubbing is just picking an already-decoded frame. No seeking, no lag.
 *
 * ONLY THE POINTER TURNS IT (owner, 2026-10-19: "i want the brain video to
 * be linked to mouse horizontal movement … when hovered again it will first
 * play towards the mouse position and not abruptly jump to that frame", then
 * "switch off the auto movement, i want the brain artwork only to move with
 * mouse"): the pointer's place across the screen is the frame — left edge
 * the first, right edge the last — and the turn PLAYS there, through a
 * critically-damped spring at no more than FOLLOW_MAX frames a second, never
 * cutting to it. Still, it rests where it is. It opens on the middle frame,
 * the even split. A finger dragged on a touch screen moves it as the pointer
 * does (TouchFollow). For an hour that day it swept on by itself after a
 * second of stillness; from 2026-10-12 it swept on its own and the pointer
 * only held it (idleSweep); before that the pointer scrubbed it, as now.
 *
 * BETWEEN FRAMES, A BLEND (owner, the same day: "the brain animation is not
 * very smooth, can we add more frames to make it smooth?"). The master holds
 * only these 48 in the turn (1.6s at 30fps); more would have to be invented
 * by interpolation and would double the 9.4MB. Instead the turn is drawn where
 * it really is, between two frames: the one before at (1 − f), the one after
 * at f, added (so the alpha blends as truly as the colour) — the steps of a
 * whole frame at a time, which read as a stutter as it turned, become a
 * continuous turn, for nothing more to download. BLEND_STEPS sets how finely.
 * Reduced motion parks on the middle frame.
 *
 * The canvas is tagged `data-brain`, with `data-frame` carrying the frame on
 * screen. From 2026-10-03 to 2026-10-10 BrainDock read it — the brain docked
 * beside every room was a live copy of this canvas; the rooms' circles hold
 * stills of the first and last frames now (BrainDock).
 *
 * MODES. On the landing the pointer turns it ("sweep", the name it has kept
 * from when it swept on its own). The others are unused
 * since 2026-10-10 (HeroStage passes none — "sweep" is the default): they rocked
 * the brain for the rooms' live dock through the end of the turn that faced
 * the dock's side: frames
 * 0–20, the grey half turned to the viewer, beside the logic rooms ("left");
 * 27–47, the colour half, beside the creative ones ("right"). The same
 * spring carries every change, so a switch of mode turns the brain rather
 * than cutting it.
 *
 * ⚠ THE ALPHA DOES MATTER TO ONE THING, offline. BrainTraces ends the logic
 * pins' runs inside a band of these frames that was measured to be opaque in
 * ALL 48 of them, so the line ends stay hidden wherever the pointer scrubs.
 * Re-encoding changes nothing, but REPLACING the artwork means re-measuring that
 * band (the numbers and how they were taken are in BrainTraces).
 *
 * ⚠ THE FRAMES LOAD AFTER THE FIRST SCREEN (speed fix 2, 2026-10-13). They
 * are 9.4MB — most of the homepage's weight — and until then all 48 were
 * requested on mount, alongside the photo the first screen is waiting for,
 * though the brain is only on screen 2. Now nothing is requested until the
 * first screen is up (the page loaded and the photo showing — nearness), or
 * the visitor starts for the brain's screen, whichever is first; then the frame the turn is on comes first, alone, and the rest
 * follow a few at a time in the order the sweep will reach them. Nothing on
 * screen changes: the brain is drawn exactly as before, frame by frame.
 *
 * ⚠ A PHONE GETS ITS OWN SET (owner, 2026-12-01: "do 1 and 2" — the first
 * speed step). The same 48 frames at 720 × 405 (frames-phone, made by
 * scripts/prepare-brain-phone-frames.mjs): 2.9 MB instead of 9.5, and at a
 * phone's size the two cannot be told apart. All 48, so the turn is as smooth.
 * They are drawn onto the same 1280 × 720 canvas, scaled up, so nothing that
 * measures in FRAME pixels (BrainTraces) changes; the alpha was checked to
 * match (the drop points opaque in every frame, the lowest row the same).
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { watchPointer } from "@/components/home/idleSweep";
import { useFlight } from "@/components/home/flight";
import { markBrainFramesIn, onPhone, whenFirstScreenUp } from "@/components/home/nearness";

const FRAME_COUNT = 48;
/** The frames, and a phone's set (see the header). BrainDock uses both. */
export const BRAIN_FRAMES = "/brain/frames";
export const BRAIN_FRAMES_PHONE = "/brain/frames-phone";
/** The frames' own pixel size. Exported because BrainTraces maps points given
 *  in FRAME pixels onto the stage, and has to agree with the canvas about it. */
export const BRAIN_FRAME_W = 1280;
export const BRAIN_FRAME_H = 720;
const W = BRAIN_FRAME_W;
const H = BRAIN_FRAME_H;
/** Rows cleared off the foot of every frame — see `draw`. */
const FRAME_EDGE_ROWS = 3;
/** Frames downloading at once once the first has landed — few enough that
 *  they arrive in the sweep's order, not all together. */
const IN_FLIGHT = 4;

/** Critically-damped spring for the scrub follow (the old video's feel). */
const STIFFNESS = 26;
const DAMPING = 2 * Math.sqrt(STIFFNESS);
/** Frames a second the turn may play at, heading for the pointer — a quick
 *  play, not a cut. */
const FOLLOW_MAX = 40;
/** How many blends between two frames are drawn — finer than the eye can
 *  tell, coarse enough that a turn at rest draws nothing. */
const BLEND_STEPS = 12;

/** Opaque until the far right, then a short fade — see the note on the canvas. */
const FEATHER = "linear-gradient(to right, #000 0%, #000 88%, transparent 100%)";

export type BrainMode = "sweep" | "left" | "right";

/** Seconds for one rock there and back, in the rooms. */
const ROCK_PERIOD = 7;
/** The frames each room side rocks through (see MODES). */
const ROCK: Record<Exclude<BrainMode, "sweep">, [number, number]> = {
  left: [0, 20],
  right: [47, 27],
};

export function BrainSequence({ active = true, mode = "sweep" }: { active?: boolean; mode?: BrainMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const modeRef = useRef(mode);
  useLayoutEffect(() => {
    activeRef.current = active;
    modeRef.current = mode;
  }, [active, mode]);
  const reduceMotion = useReducedMotion();
  // The camera: the frames start loading the moment it leaves the orb slide.
  const p = useFlight()?.p;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rest = (FRAME_COUNT - 1) / 2;
    const frames: HTMLImageElement[] = [];
    const base = onPhone() ? BRAIN_FRAMES_PHONE : BRAIN_FRAMES;

    /** `img`, and over it `next` at `f` (0 … 1) — a true blend of the two:
     *  each drawn at its share and added. */
    const draw = (img: HTMLImageElement, next?: HTMLImageElement, f = 0) => {
      ctx.clearRect(0, 0, W, H);
      if (next && f > 0) {
        ctx.globalAlpha = 1 - f;
        ctx.drawImage(img, 0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = f;
        ctx.drawImage(next, 0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      } else {
        ctx.drawImage(img, 0, 0, W, H);
      }
      // ⚠ Every frame carries a full-width grey rule in its last two rows (718
      //   and 719 — an export edge, measured 2026-10-02), which read on the
      //   landing as a hairline under the brain. The owner asked for it gone;
      //   nothing of the brain reaches those rows (it ends by ~620).
      ctx.clearRect(0, H - FRAME_EDGE_ROWS, W, FRAME_EDGE_ROWS);
    };

    let target = rest,
      pos = rest,
      vel = 0,
      last = 0,
      raf = 0,
      cur = -1;

    // Where the pointer is across the screen — the turn's one driver.
    const pointer = reduceMotion ? null : watchPointer();

    // ── The frames, loaded once the first screen no longer needs the line.
    // The first to land is painted the instant it arrives, as the resting
    // frame always was.
    let painted = false;
    let queue: number[] = [];
    let inFlight = 0;
    let landed = 0;
    let disposed = false;
    // ⚠ A frame is drawn only once it is UNPACKED (speed fix 8, 2026-10-13):
    // `decode()` does that off the main thread as each lands, so the sweep
    // never stops to unpack a frame mid-turn — on a phone, that was a hitch
    // at every new frame.
    const ready: boolean[] = [];
    const settle = () => {
      landed++;
      // All in: the rooms' pictures may come down now (nearness).
      if (landed === FRAME_COUNT) markBrainFramesIn();
      pump();
    };
    const pump = () => {
      while (!disposed && queue.length && inFlight < (landed ? IN_FLIGHT : 1)) {
        const i = queue.shift()!;
        const img = new Image();
        img.decoding = "async";
        inFlight++;
        img.onload = () => {
          inFlight--;
          pump();
          const unpacked = () => {
            if (disposed) return;
            ready[i] = true;
            if (!painted) {
              draw(img);
              painted = true;
            }
            settle();
          };
          img.decode().then(unpacked, unpacked);
        };
        img.onerror = () => {
          inFlight--;
          settle();
        };
        img.src = `${base}/${String(i).padStart(3, "0")}.webp`;
        frames[i] = img;
      }
    };
    let started = false;
    const startLoading = () => {
      if (started || disposed) return;
      started = true;
      // From the frame the turn is on outwards, a step either way at a time
      // — the pointer may take it either way.
      const k = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(pos)));
      queue = [k];
      for (let d = 1; d < FRAME_COUNT; d++) {
        if (k + d < FRAME_COUNT) queue.push(k + d);
        if (k - d >= 0) queue.push(k - d);
      }
      pump();
    };
    // When the first screen is up (the page loaded and the photo showing)…
    const stopWait = whenFirstScreenUp(startLoading);
    // …or the moment the visitor starts for the brain's screen.
    const stopWatch = p?.on("change", (v) => {
      if (v > 0) startLoading();
    });
    if (p && p.get() > 0) startLoading();

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - last) / 1000) || 0.016;
      last = t;
      if (!activeRef.current) return;

      const m = modeRef.current;
      if (m === "sweep") {
        // The pointer's place across the screen is the frame; until it has
        // moved, the middle.
        const at = pointer?.at();
        target = at == null ? rest : at * (FRAME_COUNT - 1);
      } else {
        // Rocking in a room: from the end that shows the most of this side,
        // eased there and back (cosine), the spring smoothing any switch.
        const [a, b] = ROCK[m];
        const u = reduceMotion ? 0 : (1 - Math.cos(((t / 1000) % ROCK_PERIOD) / ROCK_PERIOD * Math.PI * 2)) / 2;
        target = a + (b - a) * u;
      }

      if (reduceMotion && m === "sweep") {
        pos = rest;
      } else if (reduceMotion) {
        pos = target;
      } else {
        // Critically-damped spring — smooth ease-in and ease-out, no overshoot
        // — playing no faster than FOLLOW_MAX while it heads for the pointer.
        const accel = STIFFNESS * (target - pos) - DAMPING * vel;
        vel += accel * dt;
        if (m === "sweep") vel = Math.max(-FOLLOW_MAX, Math.min(FOLLOW_MAX, vel));
        pos += vel * dt;
      }

      // The frame before and the share of the way to the next, in steps.
      const at = Math.max(0, Math.min(FRAME_COUNT - 1, pos));
      let k = Math.floor(at);
      let step = Math.round((at - k) * BLEND_STEPS);
      if (step === BLEND_STEPS) {
        k++;
        step = 0;
      }
      const key = k * BLEND_STEPS + step;
      if (key !== cur && frames[k] && ready[k]) {
        // The next frame only once it is in; until then the one before alone.
        const next = step > 0 && k + 1 < FRAME_COUNT && ready[k + 1] ? frames[k + 1] : undefined;
        draw(frames[k], next, next ? step / BLEND_STEPS : 0);
        painted = true;
        cur = key;
        canvas.dataset.frame = String(Math.round(at));
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      stopWait();
      stopWatch?.();
      cancelAnimationFrame(raf);
      pointer?.stop();
    };
  }, [reduceMotion, p]);

  return (
    <canvas
      ref={canvasRef}
      data-brain
      width={W}
      height={H}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      style={{
        // The alpha matte leaves a pale fringe at the spray's outer edge. It
        // never showed against the old near-white ground; against the paint
        // film it reads as a white halo. Feathering only the last 12% lets the
        // fringe dissolve without touching the brain or most of the spray.
        maskImage: FEATHER,
        WebkitMaskImage: FEATHER,
      }}
    />
  );
}
