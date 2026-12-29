"use client";

/**
 * TataTurn — the student turning to face the camera, scrubbed by the
 * pointer, for the Tata slide.
 *
 * Since 2026-12-29 the owner's own film of it, whole ("replace tata slide
 * interaction with this video, end to end no cutting, start frame at leftmost
 * side, and end frame at right most side of mouse position"): he turns, a
 * white helmet comes down on him, and he folds his arms, the CNC and the 3D
 * printer in his shirt (scripts/prepare-tata-helmet.mjs). In the film he also
 * walks from the right of the frame to its middle, where the slide's words
 * are; his side of the picture slides with him (PAN), so he turns where he stands,
 * and the words and the grid behind them stay as they are.
 *
 * Until then it was the first second of an earlier film (owner, 2026-10-16: "use the zero to this point
 * footage to replace the background and image of student … and the movement
 * of mouse in the right half of screen horizontally to correspond to the cut
 * video, with initial frame linked to left most position (in right half of
 * the slide) and final to right most").
 *
 * The film's frames are stills, scrubbed by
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
 * Since 2026-12-29, on a wide screen, the slide's left quarter holds the first
 * frame and the film runs over the rest (owner: "in left 25 % screen width the
 * animation will stick to first frame and no movement") — REST.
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

import { FilmScrub, type ClearOf, type FilmCut } from "@/components/home/FilmScrub";

/** How far he has walked left, measured frame by frame off his right edge:
 *  0.93 of the frame's width on the first, 0.72 on the last. */
const PAN: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.16, 0.008],
  [0.26, 0.022],
  [0.37, 0.039],
  [0.47, 0.067],
  [0.58, 0.112],
  [0.68, 0.162],
  [0.76, 0.202],
  [0.84, 0.228],
  [0.92, 0.235],
  [1, 0.235],
];
/** The film's own small words, top right — PEOPLE SKILLS INDUSTRY INDIA. They
 *  slid out of the slide with his side of the picture, cut; they stand still
 *  now, whole or not at all (2026-12-29). */
const WORDS = { x: 0.898, y: 0.262, words: [0.9135, 0.139, 0.9915, 0.24], ground: "252,251,252" } as const;
/** The furthest left he comes at each height, slid, over all the frames, in
 *  twenty bands from the top (measured off his outline): his hair, his face,
 *  then his folded arms. */
const REACH = [0.63, 0.592, 0.557, 0.554, 0.562, 0.578, 0.562, 0.566, 0.571, 0.573, 0.578, 0.581, 0.546, 0.545, 0.532, 0.506, 0.485, 0.475, 0.472, 0.472] as const;
/** The left share of a wide slide where the pointer holds the first frame. */
const REST = 0.25;
/** The whole film: 4 s, every second frame and the last. */
const TURN: FilmCut = { dir: "/content/clients/tata-iis/hero/helmet", frames: 49, w: 1920, h: 1080, big: 1600, small: 960, pan: { path: PAN, right: 0.73, left: 0.46, reach: REACH, corner: WORDS } };
/** Touch screens: the film at about its own speed. */
const PASS_MS = 3600;
/** The share of the frame the student mode keeps, from its right edge. */
const STUDENT_FROM = 0.4;
/** How much of that part, from its left, may be cut away so the student fills
 *  a narrow box's height — his face starts at about 0.28 of it, his
 *  folded arms at the end at about 0.17. */
const STUDENT_KEEP = 0.14;
/** The film's ground is 243–253; on the white of a tall screen it showed as a
 *  grey box round him. */
const STUDENT_LIFT = 11;

export function TataTurn({
  live,
  reduceMotion,
  fit,
  clear,
  className = "",
}: {
  live: boolean;
  reduceMotion: boolean;
  fit: "cover" | "student";
  /** The words he keeps clear of (fit "cover"). */
  clear?: ClearOf | null;
  className?: string;
}) {
  return (
    <FilmScrub
      cut={TURN}
      live={live}
      reduceMotion={reduceMotion}
      fit={fit === "cover" ? "cover" : "right"}
      span="full"
      rest={fit === "cover" ? REST : 0}
      clear={clear}
      passMs={PASS_MS}
      rightFrom={STUDENT_FROM}
      rightKeep={fit === "student" ? STUDENT_KEEP : undefined}
      lift={fit === "student" ? STUDENT_LIFT : undefined}
      className={className}
    />
  );
}
