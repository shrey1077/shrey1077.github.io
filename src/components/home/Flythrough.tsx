"use client";

/**
 * Flythrough — the landing and every room as one flight (2026-10-02, owner:
 * "vertical slides flythrough… travel in z axis to the clients page, then the
 * next scroll to projects, and so on").
 *
 * THE MOVES (2026-10-10, owner — first "an effect as if we have moved down
 * and left (when scrolled from 2 to 3) in the plane of the brain slide
 * (similarly for right side)", then "dont remove the fly through effect, just
 * the dissolve should be done in pixel effects"):
 *
 *                 [ orb ]
 *                    ↓          the page scrolls (HeroStage)
 *                [ brain ]
 *              ↙           ↘    across the brain slide's plane — the side
 *       [ Tata IIS ]     [ Arts & Crafts ]   the pointer is on picks the column
 *            ⊙                 ⊙
 *       [ Azoth ]        [ AI Projects ]       ⊙ = a fly-through, in depth,
 *            ⊙                 ⊙                   dissolving in squares
 *           …                 …
 *       [ Vivid ]        [ The Extincts Project ]
 *
 *   · from the brain into a column the camera moves DOWN AND TO THE SIDE on
 *     the brain slide's own plane: the landing slides off up and away while
 *     the first room comes in from the lower corner, the view lifting a
 *     little through the move (CAMERA_DIP). Which side is the visitor's: a
 *     scroll with the pointer over the Left brain goes left, over the Right
 *     brain right (a touch: where the finger lands);
 *   · every step down a column is the FLY-THROUGH: the next room waits back
 *     in the depth (AHEAD_Z) and flies forward to fill the screen while the
 *     current one rushes past the camera (PASS_Z), the two handing over in
 *     squares (pixelDissolve, clipping each room);
 *   · every move, the pan across between the columns included, lights a wave
 *     of glass tiles over the squares as they turn, across the whole screen
 *     (PixelVeil).
 *
 * THE ROOMS (owner, 2026-10-15). One slide per project on the left — the
 * nine of constants/showcase.ts, in the owner's order — and one per body of
 * work on the right (four), each in four quadrants (ShowcaseRoom). Until then
 * each side had three section rooms of cards (Clients · Projects · My Stack;
 * AI Videos · Arts & Crafts · The Extincts Project). Along the top of each
 * side runs its strip (ShowcaseStrip): it comes in with the side's first
 * room — from the foot of the brain slide, where the Projects pin stands —
 * and then holds still while the rooms fly through beneath it.
 *
 * ONE STEP, HOWEVER FAR — THE WARP (owner, 2026-10-15: "we can access them
 * through logos on top, at that time, there should be a single slide
 * transition and not go through multiple slides quickly"). A choice in the
 * strip, the sections menu (SectionMenu) or a pin flies straight there: for
 * the length of the flight the two ends of the jump stand in as neighbours
 * (`slotOf`), every slide between is hidden, and the camera the slides and
 * the veil read (`cam`) runs one slide's step while the page scrolls the
 * whole way underneath. Onto the other side it pans across first, the room
 * arriving the one chosen, and lands the page on it after.
 *
 * THE RUN. A tall block, one screen of scroll per slide, holding a sticky
 * full-screen stage. Scroll position through the block is the camera:
 *   · the landing is slides 0 and 1: the portrait orb, then the brain with
 *     its pins (HeroStage); the next scroll takes it off across the plane;
 *   · then the rooms — as long as the side the camera is on (`runLast`: the
 *     two columns are no longer the same length), held long enough for both
 *     ends while a jump crosses sides;
 *   · past the last slide the block simply scrolls away into the footer.
 * The camera is a real translateZ under perspective, and every position and
 * clip is written through motion values — no React work per frame.
 *
 * ONE PATH (owner, 2026-11-17: "for portfolio i want one navigation direction
 * only … on scrolling from 2nd page we go to > tata will be first then instead
 * of going down move right and show Ai videos section … then move diagonally
 * down to Azoth, then right again to Ai Agents and apps … then diagonally
 * down to zabraku, then right again to extincts project > diagonally down to
 * ABS, the right to Arts and Crafts … then diagonally down to newsmobile and
 * on further scroll one common section will appear saying all works. below
 * which will be the footer"). The two columns stand level with each other,
 * and a scroll walks them in one zigzag: from the brain to the left's first;
 * from a left room ACROSS to the right one level with it (the pan); from a
 * right room DOWN AND ACROSS to the next left one (the pan, the arriving room
 * rising in from below as the going one rises away — `diag`); NewsMobile and
 * All Works, the left's last two, straight down. Back up retraces it. The
 * pointer no longer picks a side on the brain slide (its "Scroll Left" and
 * "Scroll Right" are gone), and All Works is both sides' end — the band
 * splits evenly there, as on the brain slide.
 * ⚠ IN A LINE since 2026-12-02 (owner: "begin with tata>azoth>zabraku>ABS>
 * newsmobile>AI videos>Ai agents> My art> Extincts project"; All Works last,
 * asked): no zigzag — down the left to NewsMobile, across to the right's
 * first, down the right, then All Works (PATH). The two sides stand as
 * before; only the walk through them changed.
 *
 * SWITCHING SIDE is sideways: a pan — this room slides off one way, the other
 * side's slides in from the other. The sections menu and the arrow keys ← →
 * do it; the keys to the room level with this one, or the other side's last
 * where it is shorter. (The brain's circle in each column's outer foot,
 * BrainDock, did it until 2026-10-15, and so does the band along the foot
 * now, FootBand.) Back up on the orb the track resets to logic.
 *
 * ONE SCROLL, ONE SLIDE. Inside the run a wheel gesture is taken over and flies
 * exactly one slide, with a lock that outlasts a trackpad's inertia tail so one
 * swipe can't skip three slides. Anything inside a slide that scrolls on its
 * own gets the wheel first until it hits its end. Keys step the same way.
 * Touch, the scrollbar and anything else scroll natively and are eased onto
 * the nearest slide when they come to rest.
 *
 * Reduced motion: no take-over, no movement, no depth, no squares — slides
 * crossfade with the scroll, and a switch of side cuts rather than pans.
 *
 * ⚠ NOTHING MOVES NOW — EVERY STEP DISSOLVES IN PLACE (owner, 2026-12-02:
 * "the navigation of the whole website, instead of moving up and down it
 * should dissolve in over the second slide of brain artwork. animation
 * between first two slides(my pic and brain artwork) will remain
 * untouched"). From the brain slide on, a move — a step, a jump, the switch
 * between the sides — no longer travels: the slide coming turns in over the
 * one going, square by square where it stands (the two clipped to the same
 * squares, the veil's tile over each as it turns), and the two grounds trade
 * the same way. THE MOVES, THE PAN and the depth described above are how it
 * was until then: the path, the warp and the one-scroll-one-slide rules all
 * hold; only the travelling is gone. The orb to the brain is untouched.
 * The squares go in one of two orders, in turn, move after move — the
 * corners first and the middle last, then the middle first and the corners
 * last (pixelDissolve, `alternator`). ⚠ A STEP SWEEPS DOWN since 2026-12-08
 * (owner: "the pixel transition is a bit random between slides, lets
 * convert it to double sized pixels … and do in a flythrough motion from top
 * to bottom, both at same time"): a step's squares turn in rows from the
 * top of the screen to the foot, the slide going and the slide coming in the
 * one wave (stepWave). ⚠ Since 2026-12-10 they are the foot band's own 7px
 * squares, FLIPPING behind a front that runs down the screen (owner: "the
 * pixel size during transition needs to be smaller, same as the section
 * above footer" — STEP_CELL, sweepClip); they were 48 for two days. The
 * switch of side keeps the two orders in turn.
 *
 * ⚠ A FIRM SCROLL (owner, the same day: "it should be 3x less sensitive, so
 * on mouse you have to scroll harder ie 3times more to go to the next slide
 * … until the threshold for scrolling is reached it should have the pixels
 * in corners but only after a hard scroll will it dissolve into the next
 * side, if threshold is not reached, pixels will disappear slowly and slide
 * will stay"; then "for mobile as well drag should be larger for switching
 * between 2nd slide onwards"). From the brain slide on, a wheel builds a
 * CHARGE — three notches' worth (WHEEL_FIRM_PX) — and a finger has to drag
 * three times as far as before (FIRM). While it builds, tiles light in the
 * four corners (PixelVeil); short of it, they fade slowly away and the slide
 * stays. Between the orb and the brain a scroll still moves at once.
 */

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { FlightContext, HERO_SLIDES, PERSPECTIVE } from "@/components/home/flight";
import { PixelVeil, type Waves } from "@/components/home/PixelVeil";
import { FLY_EASE, PAN_CELL, STEP_CELL, alternator, clipFor, easeTime, gridFor, stepWave, sweepClip } from "@/components/home/pixelDissolve";
import { FootBand, RIGHTS_H, type BandPart } from "@/components/home/FootBand";
import { PIN_OPEN_EVENT } from "@/components/home/BrainPins";
import { SectionParticles } from "@/components/home/SectionParticles";
import { CircuitBackdrop } from "@/components/home/CircuitBackdrop";
import { MOOD_BG, MoodField } from "@/components/home/MoodField";
import { Corner3DGrid } from "@/components/home/Corner3DGrid";
import { ProjectSlide } from "@/components/home/ProjectSlide";
import { TataSlide } from "@/components/home/TataSlide";
import type { TataSection } from "@/components/home/TataTabs";
import { AllProjectsSlide, type Wall } from "@/components/home/AllProjectsSlide";
import { AzothSlide } from "@/components/home/AzothSlide";
import { AbsSlide } from "@/components/home/AbsSlide";
import { ZabrakuSlide } from "@/components/home/ZabrakuSlide";
import { NewsMobileSlide } from "@/components/home/NewsMobileSlide";
import { ExtinctsSlide } from "@/components/home/ExtinctsSlide";
import { ArtSlide, type ArtThumb } from "@/components/home/ArtSlide";
import { ArtsCraftsSlide } from "@/components/home/ArtsCraftsSlide";
import { AgentsAppsSlide } from "@/components/home/AgentsAppsSlide";
import { AiSlide } from "@/components/home/AiSlide";
import { WritingsSlide, type WritingPage } from "@/components/home/WritingsSlide";
import { VideoLibrarySlide } from "@/components/home/VideoLibrarySlide";
import { AppsSlide } from "@/components/home/AppsSlide";
import { PersonalProjectsSlide } from "@/components/home/PersonalProjectsSlide";
import { ShowcaseStrip } from "@/components/home/ShowcaseStrip";
import { SectionMenu } from "@/components/home/SectionMenu";
import { EagerContext, NearContext, useFirstScreenUp, useOnPhone, usePageSettled } from "@/components/home/nearness";
import { ALL_PROJECTS_ID, CREATIVE_SHOWCASE, LOGIC_SHOWCASE, type Showcase } from "@/constants/showcase";
import { typeVoiceClass } from "@/constants/typography";

export type Track = "logic" | "creative";

/** The two columns, top room first. */
const LOGIC = LOGIC_SHOWCASE;
const CREATIVE = CREATIVE_SHOWCASE;
const roomsOf = (t: Track) => (t === "logic" ? LOGIC : CREATIVE);
/** The landing takes the first HERO_SLIDES (the orb, then the brain); the
 *  rooms start after it. */
const FIRST_ROOM = HERO_SLIDES;
const BRAIN = FIRST_ROOM - 1;
/** The last slide of a side's run. */
const lastFor = (t: Track) => FIRST_ROOM + roomsOf(t).length - 1;
/** All Works, both sides' end — the left's last. */
const ALL_WORKS_K = FIRST_ROOM + LOGIC.findIndex((it) => it.id === ALL_PROJECTS_ID);

interface Room {
  item: Showcase;
  level: number;
  track: Track;
  index: number;
}
const ROOMS: Room[] = [
  ...LOGIC.map((item, level) => ({ item, level, track: "logic" as const, index: FIRST_ROOM + level })),
  ...CREATIVE.map((item, level) => ({ item, level, track: "creative" as const, index: FIRST_ROOM + level })),
];
const roomAt = (index: number, t: Track) => ROOMS.find((r) => r.index === index && r.track === t);
/** THE PATH, IN A LINE (owner, 2026-12-02: "begin with tata>azoth>zabraku>
 *  ABS>newsmobile>AI videos>Ai agents> My art> Extincts project"; All Works
 *  last, asked): every room the left has down to NewsMobile, then the right's
 *  from the top, then All Works — both sides' end, and the last before the
 *  footer. A scroll walks it one room at a time, back up retraces it. */
const PATH: { k: number; t: Track }[] = [
  ...ROOMS.filter((r) => r.track === "logic" && r.item.id !== ALL_PROJECTS_ID),
  ...ROOMS.filter((r) => r.track === "creative"),
  ...ROOMS.filter((r) => r.track === "logic" && r.item.id === ALL_PROJECTS_ID),
].map((r) => ({ k: r.index, t: r.track }));

/** Seconds for one slide's flight on the landing (the orb to the brain); each
 *  further slide adds FLY_EXTRA, up to FLY_MAX_SLIDES' worth. */
const FLY_BASE = 0.95;
/** …and for one into or between the rooms, which turn over in squares —
 *  long enough to watch them go (owner, 2026-10-10: "very quick"). A warp,
 *  however far, is one of these. */
const FLY_ROOMS = 1.6;
const FLY_EXTRA = 0.3;
const FLY_MAX_SLIDES = 6;
/** Seconds for the switch between the two tracks (a pan until 2026-12-02; a
 *  dissolve in place since). */
const PAN = 1.4;
/** (CAMERA_DIP, AHEAD_Z and PASS_Z — the camera's lift across the plane and
 *  the depth the rooms flew through — went on 2026-12-02: nothing travels.) */
/** THE FIRM SCROLL (2026-12-02): from the brain slide on, it takes this many
 *  times what it took before to move — a wheel's three notches, a finger's
 *  three times the drag. */
const FIRM = 3;
/** One wheel notch, px (Chrome and Edge give 100; a line-mode wheel's notch,
 *  three lines, is made the same), and what a firm scroll adds up to. */
const WHEEL_NOTCH_PX = 100;
const WHEEL_LINE_PX = WHEEL_NOTCH_PX / 3;
const WHEEL_FIRM_PX = FIRM * WHEEL_NOTCH_PX;
/** After the last of a scroll that stopped short, ms before its corner
 *  tiles start to go, and seconds a full charge takes to go — slowly. */
const CHARGE_HOLD_MS = 160;
const CHARGE_FADE_S = 1.1;
/** A wheel event this soon after the last belongs to the same gesture. */
const GESTURE_GAP_MS = 220;
/** ⚠ THE LOCK HAS A CAP (speed fix 6, 2026-10-13, with the owner's OK). One
 *  push moves one slide, and the rest of that push's wheel events are
 *  swallowed — but until then they were swallowed for as long as they kept
 *  coming within GESTURE_GAP_MS, so a long trackpad glide, or a wheel kept
 *  turning because nothing seemed to happen, held the page still (6 s of
 *  steady scrolling moved ONE slide: the "freeze"). Now, once the flight has
 *  landed and this long has passed, a wheel still PUSHING is a new push and
 *  moves on; one dying away (momentum's tail) is still the old one. The
 *  flights themselves are untouched. */
const LOCK_CAP_MS = 450;
/** Pushing, not dying away, measured against the largest delta in the last
 *  PUSH_WINDOW_MS: either STEADY and strong — at least PUSH_STEADY_PX and not
 *  falling below PUSH_HOLD of that peak (a wheel kept turning) — or RISING
 *  past it by PUSH_RISE (fingers back on the pad). Momentum only ever falls,
 *  and its last crumbs, flat at a few px, are neither. */
const PUSH_WINDOW_MS = 300;
const PUSH_STEADY_PX = 15;
const PUSH_HOLD = 0.98;
const PUSH_RISE = 1.1;
/** How far a finger travels before a swipe counts: a LONG drag since
 *  2026-10-17 (owner: "use longer drag to change slides, and allow user to
 *  drag on the screens") — 12% of the screen's height, at least SWIPE_MIN_PX —
 *  so a short drag moves the slide's effects (TouchFollow) without leaving it.
 *  It was 24 px. */
const SWIPE_SHARE = 0.12;
const SWIPE_MIN_PX = 56;
const swipePx = () => Math.max(SWIPE_MIN_PX, window.innerHeight * SWIPE_SHARE);
/** Native scrolling that stops this long counts as at rest. */
const SETTLE_MS = 140;
/** Slide positions this close to a whole number count as on that slide. */
const EPS = 0.02;

/** In a room, the band's part for the side the camera is on — the part with
 *  the rooms' pills — as a share of the width; a phone's more. */
const BAND_ROOM = 0.75;
const BAND_ROOM_NARROW = 0.8;

/** Fired to fly somewhere: a slide by index (0 = the orb), optionally
 *  switching track, or a room by its showcase id. */
const GO_EVENT = "flythrough:go";
type GoDetail = number | { k: number; track?: Track } | { id: string };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A jump of more than one slide, or across the sides (see THE WARP). From
 *  slide `a` on track `ta` to `b` on `tb`; the two ends stand in as the
 *  neighbours A and B while it lasts. A `pan` holds the camera on A while the
 *  sides pan, then lands the page on b. */
interface Warp {
  a: number;
  b: number;
  ta: Track;
  tb: Track;
  pan: boolean;
  A: number;
  B: number;
}

/** Where a slide stands for the camera: its own index, or — in a warp — its
 *  stand-in; null for every slide the warp passes over. `track` is null for
 *  the landing. */
function slotOf(w: Warp | null, index: number, track: Track | null): number | null {
  if (!w) return index;
  const end = (k: number, t: Track) => index === k && (track === null ? k < FIRST_ROOM : k >= FIRST_ROOM && track === t);
  if (end(w.a, w.ta)) return w.A;
  if (end(w.b, w.tb)) return w.B;
  return null;
}

/** True when the wheel should scroll something inside the slide first. */
function canScrollInside(target: EventTarget | null, root: HTMLElement, dir: number): boolean {
  let el = target instanceof Element ? target : null;
  while (el && el !== root) {
    if (el instanceof HTMLElement && el.scrollHeight > el.clientHeight + 1) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === "auto" || oy === "scroll") {
        const room =
          dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0;
        if (room) return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * One slide, shown by the camera (`cam`, in slides) and the switch between
 * the columns (trackX, 0 logic … 1 creative). Since 2026-12-02 NONE OF IT
 * MOVES (see the file's head): every slide stands full-screen where it is,
 * and a move CLIPS the two it joins to the same squares (pixelDissolve) —
 * the one going shrinks away square by square while the one coming grows in,
 * in the order the move was given (`waves`):
 *   · the LANDING (the orb and the brain, one slide) dissolves away as the
 *     first room comes in over it;
 *   · a ROOM goes as the camera leaves it and comes as the camera arrives,
 *     a step at a time — or, on a switch of side, against the room level with
 *     it across, in the smaller squares.
 * Where it stands is its SLOT — its index, or its stand-in during a warp. A
 * slide wholly gone is hidden. Reduced motion: no squares — a crossfade, and
 * the switch of side cuts.
 */
function Slide({
  kind,
  index,
  track = null,
  warpRef,
  warpTick,
  cam,
  trackX,
  side = 0,
  pan,
  heading = "logic",
  waves,
  reduceMotion,
  current,
  className = "",
  children,
}: {
  kind: "landing" | "room";
  index: number;
  /** A room's track; null for the landing. */
  track?: Track | null;
  warpRef: React.RefObject<Warp | null>;
  /** Bumped whenever a warp starts or ends, so the poses are re-read. */
  warpTick: MotionValue<number>;
  cam: MotionValue<number>;
  trackX: MotionValue<number>;
  /** A room's column: −1 the logic one (left), 1 the creative one (right). */
  side?: -1 | 0 | 1;
  /** How far this room's side is from the one in view, in switches (−1 …
   *  1) — read for reduced motion's crossfade. The landing has none. */
  pan?: MotionValue<number>;
  /** The track a switch is heading for — so a room knows, mid-switch,
   *  whether it is the column going or the one arriving. */
  heading?: Track;
  /** The orders the moves under way play their squares in. */
  waves: React.RefObject<Waves>;
  reduceMotion: boolean;
  /** The slide the camera is on — the only one that takes the pointer. */
  current: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const box = useRef({ w: 0, h: 0 });
  const lastClip = useRef("none");
  const still = useMotionValue(0);
  const offset = pan ?? still;
  const room = kind === "room";
  const slot = () => slotOf(warpRef.current, index, track);
  const headingRef = useRef(heading);
  useEffect(() => {
    headingRef.current = heading;
  }, [heading]);

  // The one going over the one coming: they share the squares, so this only
  // matters to the whisker either side of a turn.
  const zIndex = useTransform([cam, warpTick], ([v]: number[]) => {
    const k = slot();
    return room ? (k === null ? 0 : 100 - Math.round((k - v) * 10)) : 20;
  });
  const opacity = useTransform([cam, offset, warpTick], ([v, o]: number[]) => {
    if (!reduceMotion) return 1;
    const k = slot() ?? index;
    if (!room) return clamp01(k + 1 - v);
    return Math.abs(o) > 0.5 ? 0 : clamp01(1 - Math.abs(k - v));
  });
  const visibility = useTransform([cam, trackX, opacity, warpTick], ([v, tx, op]: number[]) => {
    const k = slot();
    if (k === null || op < 0.01) return "hidden";
    if (reduceMotion) return "visible";
    // A room's side out of view (both are, while they switch).
    if (room && (side === -1 ? tx >= 0.999 : tx <= 0.001)) return "hidden";
    const d = k - v;
    // Gone by, or not yet begun.
    if (d <= -1 + 1e-3) return "hidden";
    if (room && d >= 1 - 1e-3) return "hidden";
    return "visible";
  });

  // ⚠ A slide out of sight is see-through as well as hidden: a 3D scene
  // inside one (the Zabraku robot, SplineScene) draws into a canvas that sets
  // its own visibility and showed through the slides around it. Opacity on an
  // ancestor is the one thing nothing inside can undo.
  const shown = useTransform(visibility, (v) => (v === "hidden" ? 0 : 1));

  // ⚠ A SLIDE MORE THAN A STEP AWAY IS NOT RENDERED AT ALL (owner,
  // 2026-12-01: "do 5" — less work for a phone). Hidden, a room was still
  // styled, laid out and walked for painting every frame, all fourteen of
  // them, on the page's first load and the whole time a visitor sat still:
  // with it, a phone sat ~85–100% busy in a room doing nothing (measured,
  // CPU ×4; a creative room 82% → 47% with this). `content-visibility:
  // hidden` takes a slide out of all of that and KEEPS its state — nothing
  // unmounts, and what it laid out is kept for when it comes back. The slides
  // a step either way, on both sides, stay rendered (hidden, as ever), so the
  // room a move or a pan brings in is laid out before it starts — no stall at
  // the start of a flight. A warp's far end is a step away while it runs
  // (slotOf). It is in the static HTML too, so the first load skips the far
  // rooms. Inside, what watches for being on screen (IntersectionObserver)
  // reads "off", and the pixel buttons and the orb stop there.
  const contentVisibility = useTransform([cam, warpTick], ([v]: number[]) => {
    const k = slot();
    return k === null || Math.abs(k - v) > 1 + 1e-3 ? "hidden" : "visible";
  });

  // The squares: written straight to the DOM, only on a fly-through step.
  useLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const read = () => {
      box.current = { w: el.offsetWidth, h: el.offsetHeight };
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const applyClip = () => {
    const el = outerRef.current;
    if (!el) return;
    const k = slot();
    const v = cam.get();
    const tx = trackX.get();
    const { w, h } = box.current;
    let clip = "none";
    if (k !== null && !reduceMotion && w && h) {
      const d = k - v;
      if (!room) {
        // The landing — the brain, by now — goes in squares as the first
        // room comes in over it. (Until 2026-12-02 it rode off across the
        // plane, its squares held on the screen as it slid; since 2026-10-15,
        // owner: "the outgoing slide 2 bottom corners are a bit of
        // hindrance, make them dissolve in pixel effect as well".)
        const f = -d;
        if (f > 0.004 && f < 0.999) clip = sweepClip(gridFor(w, h, STEP_CELL), easeTime(f), "out", waves.current.step) || "inset(50%)";
      } else if (tx > 0.001 && tx < 0.999 && Math.abs(d) < 0.5) {
        // A SWITCH OF SIDE: the column going dissolves out and the one
        // arriving grows in, where they stand, in the smaller squares
        // (PAN_CELL = CELL ÷ φ; owner, 2026-10-14: "the left to right
        // transition in our pixel transition effect, smaller pixels"). It
        // was a pan across the plane until 2026-12-02.
        const toCreative = headingRef.current === "creative";
        const arriving = (side === 1) === toCreative;
        clip =
          clipFor(gridFor(w, h, PAN_CELL), easeTime(toCreative ? tx : 1 - tx), arriving ? "in" : "out", waves.current.pan) ||
          "inset(50%)";
      } else {
        // A STEP: the room going, and the room coming — the first room too,
        // over the brain. A slide within a whisker of its place counts as
        // there: no squares.
        const role = d < -0.004 && d > -1 ? "out" : d > 0.004 && d < 1 ? "in" : null;
        if (role) clip = sweepClip(gridFor(w, h, STEP_CELL), easeTime(role === "out" ? -d : 1 - d), role, waves.current.step) || "inset(50%)";
      }
    }
    if (clip === lastClip.current) return;
    lastClip.current = clip;
    el.style.clipPath = clip;
  };
  useMotionValueEvent(cam, "change", applyClip);
  useMotionValueEvent(trackX, "change", applyClip);
  useMotionValueEvent(warpTick, "change", applyClip);

  return (
    <motion.div
      ref={outerRef}
      aria-hidden={!current}
      inert={!current}
      className="absolute inset-0"
      style={{
        zIndex,
        visibility,
        contentVisibility,
        opacity: shown,
        // ⚠ Kept though nothing flies now: a perspective makes this box the
        // one a `position: fixed` inside a room is fixed to (the Extincts
        // reader, ExtinctsRoom) — the slide, as it always was.
        perspective: PERSPECTIVE,
        pointerEvents: current ? "auto" : "none",
      }}
    >
      <motion.div className={`absolute inset-0 ${className}`} style={{ opacity }}>
        {children}
      </motion.div>
    </motion.div>
  );
}


/**
 * A room's own contents, MEMOISED (2026-10-15, owner: "it feels like it stops
 * for a while just after beginning of transition"). The Flythrough re-renders
 * as a flight starts, passes its middle and lands; re-rendering every room's
 * contents each time — the art rows' hundred pictures, the Azoth scene, the
 * Extincts' panels — was a stall in the move. Now a room renders again only
 * when its own props change: becoming the camera's or not (`live`), its
 * pictures coming within reach (`near`).
 */
const RoomBody = memo(function RoomBody({
  item,
  logic,
  live,
  soon,
  near,
  eager,
  moving,
  reduceMotion,
  artThumbs,
  covers,
  wall,
  tata,
}: {
  item: Showcase;
  logic: boolean;
  live: boolean;
  /** The camera is here or a step away (on this side). */
  soon: boolean;
  near: boolean;
  /** Its pictures come down in the background round (EagerContext). */
  eager: boolean;
  moving: MotionValue<number>;
  reduceMotion: boolean;
  artThumbs: ArtThumb[];
  covers: Record<string, WritingPage[]>;
  wall: Wall;
  tata?: TataTabsData;
}) {
  // A slide with a rights strip over the band ends at the strip's top, so
  // everything on it — its foot, its buttons, the boy on the band — stands
  // clear of it (FootBand, RIGHTS_H).
  const body = (
    <>
      {/* Left: the project's page, on the whole slide, or its own scene.
          Right: each room its own (owner, 2026-10-15). */}
      {logic ? (
        item.id === ALL_PROJECTS_ID ? (
          <AllProjectsSlide item={item} wall={wall} />
        ) : item.id === "tata-iis" ? (
          <TataSlide item={item} live={live} reduceMotion={reduceMotion} moving={moving} sections={tata?.sections} accent={tata?.accent} />
        ) : item.id === "azoth-biotech" ? (
          <AzothSlide item={item} live={live} />
        ) : item.id === "abs" ? (
          <AbsSlide item={item} active={live && !reduceMotion} live={live} soon={soon} reduceMotion={reduceMotion} />
        ) : item.id === "zabraku" ? (
          <ZabrakuSlide item={item} live={live} soon={soon} moving={moving} />
        ) : item.id === "newsmobile" ? (
          <NewsMobileSlide item={item} live={live} soon={soon} moving={moving} reduceMotion={reduceMotion} />
        ) : item.id === "vivid" ? (
          <ProjectSlide item={item} extra={VIVID_SITE} />
        ) : (
          <ProjectSlide item={item} />
        )
      ) : // The right side since 2026-11-17: the Video Library, the agents and
      // the apps as one, the Extincts Project, Arts & Crafts. (The apps and
      // the personal projects' tabs stood here from 2026-10-26; the AI
      // Projects and Writings slides before that; their files are kept.)
      item.id === "ai-video-library" ? (
        <VideoLibrarySlide />
      ) : item.id === "ai-agents" ? (
        <AgentsAppsSlide reduceMotion={reduceMotion} live={live} />
      ) : item.id === "ai-apps" ? (
        <AppsSlide reduceMotion={reduceMotion} live={live} />
      ) : item.id === "personal-projects" ? (
        <PersonalProjectsSlide thumbs={artThumbs} covers={covers} live={live} reduceMotion={reduceMotion} />
      ) : item.id === "the-extincts-project" ? (
        <ExtinctsSlide reduceMotion={reduceMotion} live={live} />
      ) : item.id === "arts-and-crafts" ? (
        <ArtsCraftsSlide item={item} thumbs={artThumbs} live={live} soon={soon} reduceMotion={reduceMotion} />
      ) : item.id === "arts-and-crafts-rows" ? (
        // The rows that played the art until 2026-11-17, kept.
        <ArtSlide thumbs={artThumbs} active={live && !reduceMotion} />
      ) : item.id === "ai-projects" ? (
        <AiSlide reduceMotion={reduceMotion} live={live} />
      ) : (
        <WritingsSlide covers={covers} />
      )}
    </>
  );
  return (
    <NearContext.Provider value={near}>
      <EagerContext.Provider value={eager}>
        {logic && item.rights ? (
          <div className="absolute inset-x-0 top-0" style={{ bottom: RIGHTS_H }}>
            {body}
          </div>
        ) : (
          body
        )}
      </EagerContext.Provider>
    </NearContext.Provider>
  );
});
const VIVID_SITE = { label: "Visit vividprotech.com", href: "https://vividprotech.com" };

/** The Tata slide's tabs: the Tata page's bands, rendered on the server
 *  (app/page.tsx), and its accent (TataTabs). */
export interface TataTabsData {
  sections: TataSection[];
  accent: string;
}

export function Flythrough({
  children,
  artThumbs,
  covers,
  wall,
  tata,
}: {
  /** The landing — slides 0 and 1. */
  children: React.ReactNode;
  /** Arts & Crafts' pieces, small (scripts/make-art-thumbs.mjs). */
  artThumbs: ArtThumb[];
  /** Each writing's first page, by slug — read at build time (app/page.tsx). */
  covers: Record<string, WritingPage[]>;
  /** The All Projects wall's commissions and marks (app/page.tsx). */
  wall: Wall;
  /** The Tata slide's tabs (app/page.tsx). */
  tata?: TataTabsData;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const runRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();

  // ── The track: which line of rooms the camera is on, and the pan between
  //    them (0 = logic, 1 = creative), which the slides, the grounds and the
  //    corner buttons all read.
  const [track, setTrack] = useState<Track>("logic");
  const trackRef = useRef<Track>("logic");
  const trackX = useMotionValue(0);
  const panAnim = useRef<{ stop: () => void } | null>(null);
  const [panning, setPanning] = useState(false);
  useMotionValueEvent(trackX, "change", (v) => setPanning(v > 0.001 && v < 0.999));

  // ── The order each move plays its squares in. A STEP sweeps from the top
  //    of the screen to the foot, in the foot band's squares (STEP_CELL,
  //    sweepClip; owner, 2026-12-08 and 2026-12-10 — it took the corners
  //    first, then the middle first, in turn, from 2026-12-02). It is kept in the CAMERA's direction: going
  //    back plays a move backwards, which turns its order round, so a move
  //    back is given the order from the foot (stepWave) and still runs down
  //    the screen. A switch of side keeps the corners and the middle by
  //    turns, and always plays forwards. The veil reads the same.
  const [nextTurn] = useState(alternator);
  const wavesRef = useRef<Waves>({ step: stepWave(true), pan: "corners" });
  const setStepTurn = useCallback((forward: boolean) => {
    wavesRef.current.step = stepWave(forward);
  }, []);

  const switchTrack = useCallback(
    (t: Track, instant = false, onDone?: () => void) => {
      if (trackRef.current === t) {
        onDone?.();
        return;
      }
      trackRef.current = t;
      setTrack(t);
      panAnim.current?.stop();
      const to = t === "creative" ? 1 : 0;
      if (instant || reduceMotion) {
        trackX.set(to);
        onDone?.();
      } else {
        wavesRef.current.pan = nextTurn();
        panAnim.current = animate(trackX, to, { duration: PAN, ease: FLY_EASE, onComplete: onDone });
      }
    },
    [reduceMotion, trackX, nextTurn],
  );
  const logicPan = useTransform(trackX, (v) => -v);
  const creativePan = useTransform(trackX, (v) => 1 - v);

  // How far a scroll has built towards the next slide (A FIRM SCROLL): the
  // veil lights the corners by it.
  const charge = useMotionValue(0);

  // ── The creative ground over the logic one, traded in the switch's own
  //    squares (2026-12-02; the two panned side by side until then).
  const creativeGroundRef = useRef<HTMLDivElement>(null);
  const groundClip = useRef("");
  const applyGround = useCallback(() => {
    const el = creativeGroundRef.current;
    if (!el) return;
    const tx = trackX.get();
    let clip = "none";
    if (tx <= 0.001) clip = "hidden";
    else if (tx < 0.999 && !reduceMotion) {
      const toCreative = trackRef.current === "creative";
      clip = clipFor(gridFor(el.offsetWidth, el.offsetHeight, PAN_CELL), easeTime(toCreative ? tx : 1 - tx), toCreative ? "in" : "out", wavesRef.current.pan) || "hidden";
    }
    if (clip === groundClip.current) return;
    groundClip.current = clip;
    el.style.visibility = clip === "hidden" ? "hidden" : "visible";
    el.style.clipPath = clip === "hidden" ? "" : clip;
  }, [reduceMotion, trackX]);
  useMotionValueEvent(trackX, "change", applyGround);
  useLayoutEffect(applyGround, [applyGround]);

  // ── The run's length: the side the camera is on, or — while a jump
  //    crosses between sides — long enough for both ends (`hold`).
  const [hold, setHold] = useState<number | null>(null);
  // The room a jump across sides is panning in — the band names it already.
  const [arriving, setArriving] = useState<Room | null>(null);
  const runLast = Math.max(lastFor(track), hold ?? 0);
  const runLastRef = useRef(runLast);
  /** Where the run starts on the page, and one slide's scroll (100svh). */
  const geomRef = useRef({ top: 0, step: 1 });
  const measure = useCallback(() => {
    const run = runRef.current;
    if (!run) return;
    geomRef.current = {
      top: run.getBoundingClientRect().top + window.scrollY,
      step: run.offsetHeight / (runLastRef.current + 1) || 1,
    };
  }, []);
  /** The camera's place on the page, in slides — unclamped. */
  const position = useCallback(() => (window.scrollY - geomRef.current.top) / geomRef.current.step, []);

  // ── The camera. `p` is the page's own place in the run, which the landing
  //    reads (FlightContext); `cam` is what the slides and the veil read — the
  //    same, except through a warp (see THE WARP).
  const p = useMotionValue(0);
  const cam = useMotionValue(0);
  const warpRef = useRef<Warp | null>(null);
  const warpTick = useMotionValue(0);

  // Set while a flight is under way, so the landing's track reset below
  // never undoes a pin's or the menu's own choice of track mid-flight.
  const flyingRef = useRef(false);
  // …and the same as a motion value, for the slides that start something
  // heavy (the robot, the globe) only once the camera has LANDED on them —
  // never mid-flight, where its setting-up would stall the move. ⚠ Not
  // state: a re-render as every flight began was itself a stall.
  const movingMV = useMotionValue(0);
  const setFlying = useCallback(
    (v: boolean) => {
      flyingRef.current = v;
      movingMV.set(v ? 1 : 0);
    },
    [movingMV],
  );

  // The slide the camera is nearest — only changes on a crossing.
  const [current, setCurrent] = useState(0);
  // Whether the camera has left the landing — the grounds are only worth
  // running from then on.
  const [roomsLive, setRoomsLive] = useState(false);
  // Whether the page has scrolled on past the rooms, into the footer — the
  // fixed band goes back to the name there.
  const [pastRun, setPastRun] = useState(false);

  // ── When each slide's pictures may download (speed fix 4, nearness): the
  //    brain slide's once the first screen is up or the camera leaves the orb;
  //    a room's once the camera is a step from it or flying to it — `reach`,
  //    the slides the camera has been on and the one either side of each —
  //    and, except on a phone, every room's once the page has settled.
  //    ⚠ ON A PHONE NOTHING COMES DOWN UNASKED (owner, 2026-12-01: "do 1 and
  //    2"): a room's pictures wait until the visitor heads for it. And a jump
  //    (THE WARP — every slide between is hidden) brings only the room it
  //    lands in; `reach` was the furthest slide reached until then, so a jump
  //    to the last room fetched every room on the way.
  const [leftOrb, setLeftOrb] = useState(false);
  const [reach, setReach] = useState<ReadonlySet<number>>(() => new Set());
  const extendReach = useCallback(
    (k: number) =>
      setReach((r) => {
        if (r.has(k - 1) && r.has(k) && r.has(k + 1)) return r;
        return new Set([...r, k - 1, k, k + 1]);
      }),
    [],
  );
  const firstScreenUp = useFirstScreenUp();
  const pageSettled = usePageSettled();
  const phone = useOnPhone();

  // ── The band's split (FootBand): its black part's share of the width —
  //    half on the landing and at the footer, three quarters in a logic room,
  //    a quarter in a creative one, travelling with the camera into the rooms
  //    and with the pan between them. The rooms' part carries their pills
  //    (ShowcaseStrip): on a phone it takes more of the width.
  const bandShare = useMotionValue(0.5);
  const pastRef = useRef(0);
  const narrowRef = useRef(false);
  const updateBand = useCallback(() => {
    const into = clamp01(cam.get() - BRAIN);
    const most = narrowRef.current ? BAND_ROOM_NARROW : BAND_ROOM;
    const room = most - (2 * most - 1) * clamp01(trackX.get());
    // At All Works, both sides' end, the split goes back to half — on the
    // step from NewsMobile, or (the PATH since 2026-12-02) through the switch
    // between it and the right's last.
    const w = warpRef.current;
    const atEnd = (k: number, t: Track) => k === ALL_WORKS_K && t === "logic";
    const common =
      w?.pan && (atEnd(w.a, w.ta) || atEnd(w.b, w.tb))
        ? 1 - clamp01(trackX.get())
        : trackX.get() < 0.5
          ? clamp01(cam.get() - (ALL_WORKS_K - 1))
          : 0;
    bandShare.set(0.5 + (room - 0.5) * into * (1 - pastRef.current) * (1 - common));
  }, [bandShare, cam, trackX]);
  useMotionValueEvent(trackX, "change", updateBand);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639.98px)");
    const read = () => {
      narrowRef.current = mq.matches;
      updateBand();
    };
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, [updateBand]);

  /** Read the page's place into the camera, and everything that follows it. */
  const sync = useCallback(() => {
    const raw = position();
    const last = runLastRef.current;
    const v = Math.max(0, Math.min(last, raw));
    p.set(v);
    const w = warpRef.current;
    let c: number;
    if (!w) {
      cam.set(v);
      c = Math.round(v);
    } else if (w.pan) {
      cam.set(w.A);
      c = w.a;
    } else {
      const f = clamp01((v - w.a) / (w.b - w.a));
      cam.set(w.A + (w.B - w.A) * f);
      c = f < 0.5 ? w.a : w.b;
    }
    if (v > 0) setLeftOrb(true);
    c = Math.min(last, Math.max(0, c));
    setCurrent(c);
    if (c >= BRAIN) extendReach(c);
    const camNow = cam.get();
    setRoomsLive(camNow > BRAIN + EPS);
    if (!w) {
      setPastRun(raw > last + 0.35);
      // The footer is short (a tenth of a screen): the split is back to half by
      // the time it is in.
      pastRef.current = clamp01((raw - last) / 0.08);
    }
    updateBand();
    // Back up on the orb, the track rests on logic again. (Not on the brain
    // slide: there the side the pointer is on has just chosen it.)
    if (v < BRAIN - EPS && trackRef.current !== "logic" && !flyingRef.current) switchTrack("logic", true);
  }, [cam, extendReach, p, position, switchTrack, updateBand]);
  useMotionValueEvent(scrollY, "change", sync);

  // The run's geometry: on mount, as anything resizes, and whenever its
  // length changes — then whatever was waiting for the length runs.
  const afterLength = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    runLastRef.current = runLast;
    measure();
    const fn = afterLength.current;
    afterLength.current = null;
    fn?.();
    sync();
  }, [runLast, measure, sync]);
  useEffect(() => {
    const run = runRef.current;
    if (!run) return;
    // ⚠ A resize changes one slide's scroll (100svh), so the same scroll
    // position lands between two slides — and a slide half-way through its
    // squares has holes in it (on Azoth's dark artwork they read as
    // see-through patches, owner 2026-10-15). At rest, the page is put back
    // on the slide it was on.
    const re = () => {
      const before = position();
      measure();
      const k = Math.round(before);
      if (!flyingRef.current && !warpRef.current && before > -EPS && before < runLastRef.current + 0.5) {
        const top = geomRef.current.top + Math.min(k, runLastRef.current) * geomRef.current.step;
        if (Math.abs(window.scrollY - top) > 0.5) window.scrollTo({ top, behavior: "instant" });
      }
      sync();
    };
    const ro = new ResizeObserver(re);
    ro.observe(run);
    window.addEventListener("resize", re);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", re);
    };
  }, [measure, sync, position]);

  // Each ground only runs while its track can be seen — a film decoding off
  // screen is a waste.
  const circuitLive = roomsLive && (track === "logic" || panning);
  const creativeLive = roomsLive && (track === "creative" || panning);
  // ⚠ The grounds are SET UP AHEAD of need (2026-10-15): they used to mount
  // the moment the camera left the landing or a pan began — a WebGL context,
  // its shaders, a film — and that froze the move just after it started.
  // Now they mount in a quiet moment once the visitor is past the orb (or
  // the page has settled), held still; the Live flags above only run them.
  const [groundsReady, setGroundsReady] = useState(false);
  useEffect(() => {
    if (groundsReady || !(leftOrb || pageSettled)) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setGroundsReady(true), { timeout: 2000 });
    return () => cancel(id);
  }, [groundsReady, leftOrb, pageSettled]);
  const zone = current < FIRST_ROOM ? "landing" : track;
  const here = arriving ?? (current >= FIRST_ROOM ? roomAt(current, track) : undefined);

  useEffect(() => {
    const run = runRef.current;
    if (!run) return;

    let anim: { stop: () => void } | null = null;
    let lastWheel = 0;
    let gestureSpent = false;
    // The cap (LOCK_CAP_MS): when the last flight landed, and the recent
    // deltas, [time, |deltaY|], over the last PUSH_WINDOW_MS.
    let landedAt = 0;
    let recent: [number, number][] = [];
    let touching = false;
    let settle: ReturnType<typeof setTimeout> | undefined;

    // ── THE CHARGE (A FIRM SCROLL): how much wheel has built towards the next
    //    slide (px, one way), and the corner tiles' motion value that shows it.
    let built = 0;
    let builtDir = 0;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let chargeAnim: { stop: () => void } | null = null;
    /** Holds the charge where it is (the scroll is still coming). */
    const holdCharge = () => {
      clearTimeout(fadeTimer);
      chargeAnim?.stop();
      chargeAnim = null;
    };
    /** Short of the mark: after a moment, the tiles go out — slowly — and
     *  what was built goes with them. */
    const fadeCharge = (after = CHARGE_HOLD_MS) => {
      holdCharge();
      fadeTimer = setTimeout(() => {
        const from = charge.get();
        if (from <= 0.002) {
          built = 0;
          return;
        }
        chargeAnim = animate(charge, 0, {
          duration: CHARGE_FADE_S * from,
          ease: "easeInOut",
          onUpdate: (v) => {
            built = v * WHEEL_FIRM_PX;
          },
          onComplete: () => {
            built = 0;
            builtDir = 0;
          },
        });
      }, after);
    };
    /** The mark is reached: the move takes over from the corner tiles. */
    const spendCharge = () => {
      holdCharge();
      built = 0;
      builtDir = 0;
      if (charge.get() > 0.002) chargeAnim = animate(charge, 0, { duration: 0.45, ease: "easeOut" });
    };
    /** A move that needs the firm scroll: any from the brain slide on —
     *  between the orb and the brain a scroll still moves at once. */
    const firm = (k: number) => k >= FIRST_ROOM || position() > BRAIN + EPS;

    const onLanding = () => position() < FIRST_ROOM - 0.5;

    // (On the brain slide the half the pointer was over picked the column
    // until 2026-11-17; the way down is the one path now — see nextStop.)

    const scrollTop = (k: number) => geomRef.current.top + k * geomRef.current.step;

    /** Fly the page to slide `k`. `single` times it as one slide's step
     *  however far it goes (a warp); `onLanded` runs as it lands. */
    const flyTo = (k: number, opts: { single?: boolean; keepWave?: boolean; onLanded?: () => void } = {}) => {
      measure();
      const to = Math.max(0, Math.min(runLastRef.current, k));
      const target = scrollTop(to);
      const from = window.scrollY;
      anim?.stop();
      if (reduceMotion) {
        window.scrollTo({ top: target, behavior: "instant" });
        opts.onLanded?.();
        return;
      }
      setFlying(true);
      // The rooms on the way, and the one it lands in, start their pictures now.
      if (to >= BRAIN) extendReach(to);
      const slides = opts.single ? 1 : Math.abs(target - from) / (geomRef.current.step || 1);
      // Into or between the rooms the squares need the longer flight.
      const rooms = Math.max(to, position()) > BRAIN + EPS;
      const base = rooms ? FLY_ROOMS : FLY_BASE;
      // A new move among the rooms sweeps down the screen whichever way it
      // goes; one finishing a move already part-way (a settle) keeps its own.
      if (rooms && !opts.keepWave && Math.abs(target - from) > 0.5) setStepTurn(target > from);
      anim = animate(from, target, {
        duration: base + FLY_EXTRA * Math.max(0, Math.min(FLY_MAX_SLIDES, slides) - 1),
        ease: FLY_EASE,
        onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
        onComplete: () => {
          setFlying(false);
          landedAt = performance.now();
          opts.onLanded?.();
        },
      });
    };

    const setWarp = (w: Warp | null) => {
      warpRef.current = w;
      warpTick.set(warpTick.get() + 1);
      sync();
    };

    /** Go to slide `b` on track `tb` in one move — see THE WARP. */
    const goTo = (b: number, tb: Track) => {
      if (flyingRef.current || (trackX.get() > 0.001 && trackX.get() < 0.999)) return;
      // From the footer (the band's halves): back up onto the brain slide at
      // once, the stage still out of sight, and fly in from there.
      if (position() > runLastRef.current + 0.3 && b >= FIRST_ROOM) {
        switchTrack(tb, true);
        window.scrollTo({ top: scrollTop(BRAIN), behavior: "instant" });
        sync();
      }
      const pos = position();
      const here = Math.round(pos);
      const ta = trackRef.current;
      // Within the landing, or down to the orb: the ordinary flight.
      if ((b < FIRST_ROOM && here < FIRST_ROOM) || b < BRAIN) {
        flyTo(b);
        return;
      }
      // From the orb, the landing stands in as the brain: the page runs the
      // orb up into the brain on its way (its own move), then the warp.
      const a = Math.max(here, BRAIN);
      extendReach(b);
      // Across sides from the landing: nothing of either column is on screen,
      // so the track is simply set.
      const crossing = tb !== ta && b >= FIRST_ROOM;
      if (crossing && a < FIRST_ROOM) switchTrack(tb, true);
      const sameTrack = !crossing || a < FIRST_ROOM;
      // The run long enough for both ends until it lands.
      const need = Math.max(lastFor(ta), lastFor(tb));
      const land = () => {
        setHold(null);
        setArriving(null);
      };
      const start = (fn: () => void) => {
        if (need > runLastRef.current) {
          afterLength.current = fn;
          setHold(need);
        } else {
          setHold(need);
          fn();
        }
      };

      if (reduceMotion) {
        start(() => {
          switchTrack(tb, true);
          flyTo(b, { onLanded: land });
        });
        return;
      }

      if (sameTrack) {
        // A neighbour, or the step between the brain and a first room: the
        // ordinary flight.
        if (Math.abs(b - a) <= 1 && Math.abs(pos - a) <= EPS) {
          start(() => flyTo(b, { onLanded: land }));
          return;
        }
        const s = Math.sign(b - a) || 1;
        const A = b < FIRST_ROOM ? FIRST_ROOM : a;
        const B = b < FIRST_ROOM ? b : a < FIRST_ROOM ? FIRST_ROOM : a + s;
        start(() => {
          // In flight BEFORE the warp is read in — or, from the orb, the
          // landing's track reset (sync) would undo the side just chosen.
          setFlying(true);
          setWarp({ a, b, ta: tb, tb, pan: false, A, B });
          flyTo(b, {
            single: true,
            onLanded: () => {
              setWarp(null);
              land();
            },
          });
        });
        return;
      }

      // Across: pan, the arriving side showing the room chosen, then land
      // the page on it.
      start(() => {
        setFlying(true);
        if (b !== a) setWarp({ a, b, ta, tb, pan: true, A: a, B: a });
        setArriving(roomAt(b, tb) ?? null);
        switchTrack(tb, false, () => {
          measure();
          window.scrollTo({ top: scrollTop(b), behavior: "instant" });
          setWarp(null);
          setFlying(false);
          landedAt = performance.now();
          land();
        });
      });
    };

    /** The next stop on the ONE PATH from where the page is, `dir` 1 on, −1
     *  back; null to let the page scroll natively. On the landing, or between
     *  two slides, the plain step (from the brain, onto the left); in a room,
     *  the next on PATH (the zigzag until 2026-12-02). */
    const nextStop = (dir: number): { k: number; t: Track } | null => {
      const pos = position();
      const t = trackRef.current;
      const n = Math.round(pos);
      if (n < FIRST_ROOM || Math.abs(pos - n) > EPS || pos > runLastRef.current + 0.6) {
        const k = stepFrom(pos, dir);
        if (k === null) return null;
        return { k, t: k >= FIRST_ROOM && n < FIRST_ROOM ? "logic" : t };
      }
      // In a room: the next or the last on the PATH; back from its first, the
      // brain; on from its last (All Works), the footer, natively.
      const i = PATH.findIndex((s) => s.k === n && s.t === t);
      if (i < 0) {
        const k = stepFrom(pos, dir);
        return k === null ? null : { k, t };
      }
      if (dir > 0) return PATH[i + 1] ?? null;
      return i === 0 ? { k: BRAIN, t } : PATH[i - 1];
    };
    /** Take a stop: down the side the camera is on, or across (goTo). */
    const take = (s: { k: number; t: Track }) => {
      if (s.k < FIRST_ROOM || s.t === trackRef.current) flyTo(s.k);
      else goTo(s.k, s.t);
    };

    const goToId = (id: string) => {
      const r = ROOMS.find((x) => x.item.id === id);
      if (r) goTo(r.index, r.track);
    };

    /** The slide one step from `pos` in `dir`, or null to let the page scroll
     *  natively (leaving the run at either end, or nowhere near it). */
    const stepFrom = (pos: number, dir: number): number | null => {
      const last = runLastRef.current;
      if (pos < -EPS || pos > last + 0.6) return null;
      if (dir > 0 && pos >= last - EPS) return null;
      if (dir < 0 && pos <= EPS) return null;
      const n = Math.round(pos);
      if (Math.abs(pos - n) <= EPS) return n + dir;
      // Between slides: settle onto the next one in the direction of travel.
      return dir > 0 ? Math.ceil(pos) : Math.floor(pos);
    };

    // A dialog (the sections list, the Stack and Tools pop-ups, the Extincts
    // reader) marks the root `data-modal` while open; the wheel and the keys
    // are its then.
    const modal = () => !!document.documentElement.dataset.modal;
    // A panel that scrolls itself (`data-own-scroll` — the Writings viewer,
    // 2026-10-16) keeps the wheel and the finger while they are over it; it
    // contains its own overscroll, so the page never moves under it.
    const ownScroll = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-own-scroll]");

    const onWheel = (e: WheelEvent) => {
      if (reduceMotion || e.ctrlKey || modal() || ownScroll(e.target)) return;
      const now = performance.now();
      const delta = Math.abs(e.deltaY);
      recent = recent.filter(([t]) => now - t <= PUSH_WINDOW_MS);
      const peak = recent.reduce((m, [, d]) => Math.max(m, d), 0);
      recent.push([now, delta]);
      if (now - lastWheel > GESTURE_GAP_MS && !flyingRef.current) gestureSpent = false;
      else if (
        gestureSpent &&
        !flyingRef.current &&
        now - landedAt > LOCK_CAP_MS &&
        ((delta >= PUSH_STEADY_PX && delta >= peak * PUSH_HOLD) || (delta >= 4 && delta > peak * PUSH_RISE))
      )
        gestureSpent = false;
      lastWheel = now;
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      const stop = nextStop(dir);
      if (stop === null) return;
      if (canScrollInside(e.target, run, dir)) return;
      e.preventDefault();
      if (flyingRef.current || gestureSpent) return;
      // Between the orb and the brain: at once, as ever.
      if (!firm(stop.k)) {
        gestureSpent = true;
        take(stop);
        return;
      }
      // From the brain on: build the charge — a line-mode wheel's lines and
      // a page-mode's pages made px — and move only once it is full.
      const px = delta * (e.deltaMode === 1 ? WHEEL_LINE_PX : e.deltaMode === 2 ? window.innerHeight : 1);
      if (dir !== builtDir) {
        built = 0;
        builtDir = dir;
      }
      built += px;
      if (built >= WHEEL_FIRM_PX) {
        gestureSpent = true;
        spendCharge();
        take(stop);
        return;
      }
      holdCharge();
      charge.set(built / WHEEL_FIRM_PX);
      fadeCharge();
    };

    const onKey = (e: KeyboardEvent) => {
      if (modal() || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      // ← → switch track, in the rooms only: to the room level with this
      // one, or the other side's last where it is shorter.
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !onLanding()) {
        const pos = position();
        if (pos > runLastRef.current + 0.6) return;
        e.preventDefault();
        const other: Track = e.key === "ArrowRight" ? "creative" : "logic";
        if (other === trackRef.current) return;
        goTo(Math.min(Math.round(pos), lastFor(other)), other);
        return;
      }
      if (reduceMotion) return;
      const dir =
        e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)
          ? 1
          : e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)
            ? -1
            : 0;
      if (!dir) return;
      const stop = nextStop(dir);
      if (stop === null) return;
      e.preventDefault();
      if (flyingRef.current) return;
      take(stop);
    };

    // Native scrolling that comes to rest between two slides is eased onto the
    // nearer one. Never mid-touch: a finger held still is not "at rest".
    const onScroll = () => {
      clearTimeout(settle);
      if (reduceMotion || flyingRef.current || warpRef.current) return;
      settle = setTimeout(() => {
        if (flyingRef.current || touching || warpRef.current) return;
        const pos = position();
        if (pos <= EPS || pos >= runLastRef.current - EPS) return;
        if (Math.abs(pos - Math.round(pos)) > EPS) flyTo(Math.round(pos), { keepWave: true });
        // A hair off (rounding, a zoom): set it exactly on the slide, or its
        // squares stay a hair from whole.
        else if (Math.abs(pos - Math.round(pos)) > 0.0005) window.scrollTo({ top: scrollTop(Math.round(pos)), behavior: "instant" });
      }, SETTLE_MS);
    };
    // ONE SWIPE, ONE SLIDE (owner, 2026-10-15: "one scroll moves you exactly
    // to the next slide, or back, no stoppage in between"). Inside the run a
    // swipe no longer scrolls the page natively — it used to, coming to rest
    // wherever the finger let go and easing on from there. Once a finger has
    // gone swipePx() up or down, the camera flies exactly one slide, and the
    // rest of that swipe is spent. A swipe that is mostly sideways is left
    // alone, as is everything past either end of the run (the footer) and
    // anything a dialog has (data-modal). A flight under way is never
    // stopped by a finger now: it lands.
    // ⚠ From the brain slide on, the drag is FIRM times as long (owner,
    // 2026-12-02: "for mobile as well drag should be larger for switching
    // between 2nd slide onwards"), and the corner tiles show it building, as
    // for a wheel. Something inside the slide that scrolls on its own (a Tata
    // tab's section) takes the finger first, until it reaches its end; the
    // drag counts from there.
    let swipe: { x: number; y: number; spent: boolean } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touching = true;
      const t = e.touches[0];
      swipe = t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, spent: false } : null;
      if (swipe) holdCharge();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!swipe || reduceMotion || modal() || ownScroll(e.target) || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dy = swipe.y - t.clientY;
      const dx = swipe.x - t.clientX;
      const dir = Math.sign(dy);
      if (!dir || (!swipe.spent && Math.abs(dx) > Math.abs(dy))) return;
      const stop = nextStop(dir);
      if (stop === null) return;
      if (!swipe.spent && canScrollInside(e.target, run, dir)) {
        swipe.x = t.clientX;
        swipe.y = t.clientY;
        return;
      }
      if (e.cancelable) e.preventDefault();
      if (swipe.spent || flyingRef.current) return;
      const isFirm = firm(stop.k);
      const need = isFirm ? FIRM * swipePx() : swipePx();
      if (Math.abs(dy) < need) {
        if (isFirm) charge.set(Math.abs(dy) / need);
        return;
      }
      swipe.spent = true;
      if (isFirm) spendCharge();
      take(stop);
    };
    const onTouchEnd = () => {
      touching = false;
      if (swipe && !swipe.spent && charge.get() > 0.002) fadeCharge(0);
      swipe = null;
      onScroll();
    };

    // Every pin flies to its room: Projects to the first project, each
    // creative pin to its own. Null (a pin closing) needs nothing.
    const onPin = (e: Event) => {
      const id = (e as CustomEvent<string | null>).detail;
      if (!id) return;
      const r =
        id === "projects"
          ? ROOMS.find((x) => x.track === "logic" && x.level === 0)
          : ROOMS.find((x) => x.item.sectionId === id);
      if (r) goTo(r.index, r.track);
    };
    const onGo = (e: Event) => {
      const d = (e as CustomEvent<GoDetail>).detail;
      if (typeof d === "number") goTo(d, trackRef.current);
      else if ("id" in d) goToId(d.id);
      else goTo(d.k, d.track ?? trackRef.current);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener(PIN_OPEN_EVENT, onPin);
    window.addEventListener(GO_EVENT, onGo);
    return () => {
      anim?.stop();
      clearTimeout(settle);
      holdCharge();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener(PIN_OPEN_EVENT, onPin);
      window.removeEventListener(GO_EVENT, onGo);
    };
  }, [reduceMotion, switchTrack, extendReach, measure, position, sync, trackX, warpTick, setFlying, charge, setStepTurn]);

  const goId = (id: string) => window.dispatchEvent(new CustomEvent<GoDetail>(GO_EVENT, { detail: { id } }));
  const goHome = () => window.dispatchEvent(new CustomEvent<GoDetail>(GO_EVENT, { detail: { k: BRAIN } }));

  // What the fixed band along the foot carries: the room the camera is in,
  // or — on the landing and past the rooms — the name.
  // The way across from here (the band's smaller part): the room level with this one on
  // the other side — the right side's last, where it is shorter.
  const level = here?.level ?? 0;
  const acrossFromLogic = CREATIVE[Math.min(level, CREATIVE.length - 1)];
  const acrossFromCreative = LOGIC[Math.min(level, LOGIC.length - 1)];
  // The band's words (FootBand): in a room, the room on its side and the
  // one level with it across; on the brain slide and at the footer, the way
  // into each side; on the first slide, none (owner, 2026-10-26: "Instead of
  // "Projects", use Brand Designs, and text in right side should be AI
  // Design, and this shud be on second slide only and below slides, on the
  // first slide i dont want any text on the lower pixelated band") — the
  // sides were "Projects" and "Creative" until then.
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const atAllWorks = here?.item.id === ALL_PROJECTS_ID;
  const band: { left: BandPart; right: BandPart; major: "left" | "right" | null } =
    here && !pastRun && !atAllWorks
      ? track === "logic"
        ? {
            left: {
              title: here.item.short,
              sub: `Brand Designs · ${pad2(here.level + 1)} / ${pad2(LOGIC.length)}`,
              strip: <ShowcaseStrip side="logic" items={LOGIC.filter((it) => it.id !== ALL_PROJECTS_ID)} activeId={here.item.id} onGo={goId} />,
            },
            right: { title: acrossFromLogic.short, sub: "AI Design →", onGo: () => goId(acrossFromLogic.id) },
            major: "left",
          }
        : {
            left: { title: acrossFromCreative.short, sub: "← Brand Designs", onGo: () => goId(acrossFromCreative.id) },
            right: {
              title: here.item.short,
              sub: `AI Design · ${pad2(here.level + 1)} / ${pad2(CREATIVE.length)}`,
              strip: <ShowcaseStrip side="creative" items={CREATIVE} activeId={here.item.id} onGo={goId} />,
            },
            major: "right",
          }
      : current === 0 && !pastRun
        ? { left: { title: "" }, right: { title: "" }, major: null }
        : {
            // The names alone — "Left brain · Logic" and "Right brain · Art"
            // stood over them until 2026-10-26 (owner: "remove the top line
            // from both sides").
            left: { title: "Brand Designs", onGo: () => goId(LOGIC[0].id) },
            right: { title: "AI Design", onGo: () => goId(CREATIVE[0].id) },
            major: null,
          };
  const inRooms = current >= FIRST_ROOM && !pastRun;

  return (
    <FlightContext.Provider value={{ p, current, zone, reduceMotion }}>
    <div ref={runRef} className="relative w-full" style={{ height: `${(runLast + 1) * 100}svh` }}>
      <div
        // --strip-h: the room every slide keeps clear of along the top
        // (.slide-frame) — the sections button's row since the rooms' marks
        // went down into the band (2026-10-18; two rows of them on a phone
        // before).
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-white [--strip-h:3.75rem]"
      >
        {/* The two grounds, one per track, one over the other; behind the
            landing both are covered entirely. A switch of side trades them
            in its squares (applyGround; they panned side by side until
            2026-12-02).
            · LOGIC: the landing's own — white, the faint circuit film, a
              lattice in each corner, with its drifting field of falling
              nodes in dark grey (SectionParticles; half as many since
              2026-10-15).
            · CREATIVE: the Mood Field — rainbow veins drifting over white,
              stirred by the pointer (MoodField). */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-white">
          {groundsReady && <CircuitBackdrop active={circuitLive} />}
          <div className="absolute inset-0 hidden lg:block">
            <Corner3DGrid corner="tl" />
            <Corner3DGrid corner="bl" />
            <Corner3DGrid corner="tr" />
            <Corner3DGrid corner="br" />
          </div>
          {groundsReady && <SectionParticles active={circuitLive} />}
        </div>
        <div
          ref={creativeGroundRef}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundColor: MOOD_BG, visibility: "hidden" }}
        >
          {groundsReady && <MoodField active={creativeLive} />}
        </div>

        {/* (The blinking direction squares stood here, 2026-10-14 → 15 —
            CornerPixels, unlinked: "a bit too much".) */}

        {/* Every slide. (Under one camera that lifted through a move across
            the plane until 2026-12-02 — nothing travels now.) */}
        <div className="absolute inset-0">
        {/* The landing — slides 0 and 1 in one: it stands still while its
            own two layers (the orb, then the brain) trade places inside it,
            and dissolves away in place as the first room comes. See
            HeroStage. */}
        <Slide
          kind="landing"
          index={BRAIN}
          warpRef={warpRef}
          warpTick={warpTick}
          cam={cam}
          trackX={trackX}
          waves={wavesRef}
          reduceMotion={reduceMotion}
          current={current < FIRST_ROOM}
          className="bg-gallery"
        >
          <NearContext.Provider value={firstScreenUp || leftOrb}>{children}</NearContext.Provider>
        </Slide>

        {ROOMS.map(({ item, track: t, index }) => {
          const logic = t === "logic";
          const live = current === index && track === t;
          return (
            <Slide
              key={item.id}
              kind="room"
              index={index}
              track={t}
              warpRef={warpRef}
              warpTick={warpTick}
              cam={cam}
              trackX={trackX}
              side={logic ? -1 : 1}
              pan={logic ? logicPan : creativePan}
              heading={track}
              waves={wavesRef}
              reduceMotion={reduceMotion}
              current={live}
            >
              <RoomBody
                item={item}
                logic={logic}
                live={live}
                soon={current >= BRAIN && Math.abs(current - index) <= 1}
                near={(pageSettled && !phone) || reach.has(index)}
                eager={pageSettled && !phone}
                moving={movingMV}
                reduceMotion={reduceMotion}
                artThumbs={artThumbs}
                wall={wall}
                covers={covers}
                tata={tata}
              />
            </Slide>
          );
        })}

        {/* (The strips of the rooms' marks stood along the top here until
            2026-10-18; they are in the band along the foot now — FootBand,
            ShowcaseStrip.) */}
        </div>

        {/* The glass tiles that light over the squares as every move turns
            them, across the whole screen — and in the corners while a scroll
            builds (the charge). */}
        <PixelVeil p={cam} trackX={trackX} track={track} firstRoom={FIRST_ROOM} waves={wavesRef} charge={charge} reduceMotion={reduceMotion} />

        {/* (My Tools stood in the bottom-right of the right side, KitButton,
            until 2026-10-15 — owner: "Remove My tools button on right side
            sections, irrelevant now". My Stack's, in the left's corner, went
            earlier the same day; the stack is on the brain slide now,
            BrainFooter. The tabs at the edges that crossed sides, EdgeJump,
            went too — the band does that.) */}

        {/* The sections button, top right, from the first room on — any room
            from any room, in one step. (The three circles at the top centre,
            BrainNav, did this until 2026-10-15.) */}
        <SectionMenu
          show={inRooms}
          side={track}
          activeId={here?.item.id ?? null}
          onGo={goId}
          onHome={goHome}
          reduceMotion={reduceMotion}
        />

        {/* Say the way on is down: over the orb at every size, and over the
            brain too below `lg`, where it has no pins (on a desktop the facts
            sit there). Gone the moment the camera reaches the rooms.
            ⚠ Over the orb it stands in the RIGHT corner, on the same foot as
            the PORTFOLIO mark that takes the middle there (HeroStage: band 7%
            + 14px) — and says only "Scroll" on a phone, where the full label
            would run into the mark. */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 z-[150] flex transition-opacity duration-500 ${
            current === 0 ? "bottom-[calc(7%+14px)] justify-end pr-[5vw]" : "bottom-[8.5%] justify-center"
          } ${current === 0 ? "opacity-100" : "opacity-0"}`}
        >
          <div className="flex flex-col items-center gap-1">
            <span className={`${typeVoiceClass("logic", "meta")} text-[0.58rem] tracking-[0.3em] text-neutral-500`}>
              Scroll<span className={current === 0 ? "max-sm:hidden" : undefined}> to explore</span>
            </span>
            <motion.span
              className="block text-neutral-500"
              animate={reduceMotion ? undefined : { y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            >
              ↓
            </motion.span>
          </div>
        </div>
      </div>

      {/* The black band along the foot — fixed to the screen for the whole
          page, over the stage and under the dialogs (FootBand). */}
      <FootBand
        share={bandShare}
        left={band.left}
        right={band.right}
        major={band.major}
        rights={here && !pastRun && track === "logic" ? (here.item.rights ?? null) : null}
      />
    </div>
    </FlightContext.Provider>
  );
}
