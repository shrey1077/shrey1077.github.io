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
 * FilmScrub across the WHOLE slide, left to right (owner, 2026-12-05: "the
 * boy artwork animation should be linked to mouse movement from left most
 * (original frame) to right most position of mouse on screen horizontally"):
 * the slide's left edge the first frame, its right edge the last. From
 * 2026-12-02 it ran out and back (the left edge the first frame, the middle
 * the last, the right edge the first again); before that, over the right half
 * only. On a touch screen the turn plays by itself, there and back, and a
 * finger dragged across the slide turns it as the mouse does.
 * (The scrubbing lived here until 2026-10-18, when the Extincts slide took a
 * cut of its own.)
 *
 * `fit`: "cover" fills the box with the whole frame (the slide's ground on a
 * wide screen); "student" shows the frame's right part — the student — as
 * tall as the box, against its right edge (a tall screen's middle; owner,
 * 2026-12-05, of a phone: "bigger artwork … just under this logo, till the
 * start of the text"). Where the box is too narrow for that, the part's empty
 * left is cut away, down to STUDENT_KEEP — a little short of his face. Until
 * then it stood whole in the box, which on a narrow phone left white above
 * and below him.
 */

import { FilmScrub, type FilmCut } from "@/components/home/FilmScrub";

/** Frames 0 … 29 of the film (the owner's cut; scripts/prepare-tata-turn.mjs). */
const TURN: FilmCut = { dir: "/content/clients/tata-iis/hero/turn", frames: 30, w: 1920, h: 1080, big: 1600, small: 960 };
/** The share of the frame the student mode keeps, from its right edge. */
const STUDENT_FROM = 0.4;
/** How much of that part, from its left, may be cut away so the student fills
 *  a narrow box's height — his face starts at about 0.28 of it. */
const STUDENT_KEEP = 0.2;

export function TataTurn({ live, reduceMotion, fit, className = "" }: { live: boolean; reduceMotion: boolean; fit: "cover" | "student"; className?: string }) {
  return (
    <FilmScrub
      cut={TURN}
      live={live}
      reduceMotion={reduceMotion}
      fit={fit === "cover" ? "cover" : "right"}
      span="full"
      rightFrom={STUDENT_FROM}
      rightKeep={fit === "student" ? STUDENT_KEEP : undefined}
      className={className}
    />
  );
}
