"use client";

/**
 * TataTurn — the student turning to face the camera, scrubbed by the
 * pointer, for the Tata slide (owner, 2026-10-16: "use the zero to this point
 * footage to replace the background and image of student … and the movement
 * of mouse in the right half of screen horizontally to correspond to the cut
 * video, with initial frame linked to left most position (in right half of
 * the slide) and final to right most").
 *
 * The cut's frames are stills (scripts/prepare-tata-turn.mjs), scrubbed by
 * FilmScrub across the WHOLE slide, out and back (owner, 2026-12-02: "when we
 * hover from leftmost part of the slide to center, the boy will be in its
 * final position when we hover over center, and then moves back to original
 * position if we reach the rightmost side"): the slide's left edge the first
 * frame, its middle the last, its right edge the first again. Until then it
 * was the right half only, its left edge the first frame and the slide's
 * right edge the last. On a touch screen the turn plays by itself, there and
 * back, and a finger dragged across the slide turns it as the mouse does.
 * (The scrubbing lived here until 2026-10-18, when the Extincts slide took a
 * cut of its own.)
 *
 * `fit`: "cover" fills the box with the whole frame (the slide's ground on a
 * wide screen); "student" shows the frame's right part — the student — whole
 * in the box, against its right edge (a tall screen's middle).
 */

import { FilmScrub, type FilmCut } from "@/components/home/FilmScrub";

/** Frames 0 … 29 of the film (the owner's cut; scripts/prepare-tata-turn.mjs). */
const TURN: FilmCut = { dir: "/content/clients/tata-iis/hero/turn", frames: 30, w: 1920, h: 1080, big: 1600, small: 960 };
/** The share of the frame the student mode keeps, from its right edge. */
const STUDENT_FROM = 0.4;

export function TataTurn({ live, reduceMotion, fit, className = "" }: { live: boolean; reduceMotion: boolean; fit: "cover" | "student"; className?: string }) {
  return (
    <FilmScrub
      cut={TURN}
      live={live}
      reduceMotion={reduceMotion}
      fit={fit === "cover" ? "cover" : "right"}
      span="out-and-back"
      rightFrom={STUDENT_FROM}
      className={className}
    />
  );
}
