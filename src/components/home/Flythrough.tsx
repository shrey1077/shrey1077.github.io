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
 *
 * ⚠⚠ ONE COLUMN, ONE MOVEMENT (owner, 2026-12-23: "i like the way it changes
 * between main page and page under it ie brainartwork page, i want all the
 * slides arranged vertically under it and same movement throughout the website
 * up and down, just like we have between main page and brain page"). THIS IS
 * HOW IT WORKS NOW; what is said above of two columns, of sides switched by a
 * pan and of steps dissolving in place is how it was until then.
 *   · The page is one column: the orb, the brain, then the ten rooms in the
 *     PATH's order (ROOMS), then the footer. A slide's index is its place in
 *     it. Left and right live on as each room's `track` — its ground, the
 *     band's split and pills, the menu's two lists — but no longer as a place.
 *   · Every move is the orb's to the brain (HeroStage, `orbY`, `brainY`): the
 *     slide going rides up out of the top while the next rises from below into
 *     its place, one screen, the two dissolving into each other in the same
 *     24px squares, from below, held on the SCREEN as both slide under them,
 *     the veil's glass tiles lighting over the hand-over; the same time
 *     (FLY_BASE) and ease. Back up it plays backwards: the slide going drops
 *     out of the foot as the one above comes down.
 *   · A jump (THE WARP) is the same one move: up or down by which of the two
 *     stands higher in the column.
 *   · The logic ground stands still behind it all, as the brain slide's own
 *     does; the creative one rides with the creative slides (poseGround).
 *   · The firm scroll, the one-scroll-one-slide lock and the band are as they
 *     were. Reduced motion: a crossfade, slides and ground.
 */

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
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
import { PixelVeil } from "@/components/home/PixelVeil";
import { FLY_EASE, clipFor, easeTime, gridFor } from "@/components/home/pixelDissolve";
import { FootBand, RIGHTS_H, type BandPart } from "@/components/home/FootBand";
import { PIN_OPEN_EVENT } from "@/components/home/BrainPins";
import { SectionParticles } from "@/components/home/SectionParticles";
import { CircuitBackdrop } from "@/components/home/CircuitBackdrop";
import { MOOD_BG, MoodField } from "@/components/home/MoodField";
import { Corner3DGrid } from "@/components/home/Corner3DGrid";
import { TataSlide } from "@/components/home/TataSlide";
import type { TataSection } from "@/components/home/TataTabs";
import { AllProjectsSlide, type Wall } from "@/components/home/AllProjectsSlide";
import { AzothSlide } from "@/components/home/AzothSlide";
import { AbsSlide } from "@/components/home/AbsSlide";
import { ZabrakuSlide } from "@/components/home/ZabrakuSlide";
import { NewsMobileSlide } from "@/components/home/NewsMobileSlide";
import { ExtinctsSlide } from "@/components/home/ExtinctsSlide";
import type { ArtThumb } from "@/components/home/ArtSlide";
import { ArtsCraftsSlide } from "@/components/home/ArtsCraftsSlide";
import { AgentsAppsSlide } from "@/components/home/AgentsAppsSlide";
import { AiSlide } from "@/components/home/AiSlide";
import type { WritingPage } from "@/components/home/WritingsSlide";
import { VideoLibrarySlide } from "@/components/home/VideoLibrarySlide";
import { ShowcaseStrip } from "@/components/home/ShowcaseStrip";
import { SectionMenu } from "@/components/home/SectionMenu";
import { EagerContext, NearContext, ReachContext, useFirstScreenUp, useOnPhone, usePageSettled } from "@/components/home/nearness";
import { ALL_PROJECTS_ID, CREATIVE_SHOWCASE, LOGIC_SHOWCASE, type Showcase } from "@/constants/showcase";
import { typeVoiceClass } from "@/constants/typography";
import { leanSrc } from "@/constants/leanPngs";

// Kept, but on no slide now: their code comes only if one is put back
// (2026-12-29, "fast loading").
const ProjectSlide = dynamic(() => import("@/components/home/ProjectSlide").then((m) => m.ProjectSlide));
const ArtSlide = dynamic(() => import("@/components/home/ArtSlide").then((m) => m.ArtSlide));
const WritingsSlide = dynamic(() => import("@/components/home/WritingsSlide").then((m) => m.WritingsSlide));
const AppsSlide = dynamic(() => import("@/components/home/AppsSlide").then((m) => m.AppsSlide));
const PersonalProjectsSlide = dynamic(() => import("@/components/home/PersonalProjectsSlide").then((m) => m.PersonalProjectsSlide));

export type Track = "logic" | "creative";

/** The two columns, top room first. */
const LOGIC = LOGIC_SHOWCASE;
/** The slides with the falling, joined nodes behind them (owner, 2026-12-28:
 *  "should only be at zabraku and abs slide"). */
const NODE_SLIDES: readonly string[] = ["zabraku", "abs"];
const CREATIVE = CREATIVE_SHOWCASE;
const roomsOf = (t: Track) => (t === "logic" ? LOGIC : CREATIVE);
/** The landing takes the first HERO_SLIDES (the orb, then the brain); the
 *  rooms start after it. */
const FIRST_ROOM = HERO_SLIDES;
const BRAIN = FIRST_ROOM - 1;

interface Room {
  item: Showcase;
  /** Its place on its own side, 0 first — the band's "01 / 06". */
  level: number;
  track: Track;
  /** Its place in the column, the landing's two first. */
  index: number;
}
/** THE COLUMN (owner, 2026-12-02: "begin with tata>azoth>zabraku>ABS>
 *  newsmobile>AI videos>Ai agents> My art> Extincts project"; All Works last,
 *  asked): every room the left has down to NewsMobile, then the right's, then
 *  All Works, the last before the footer. A path through two columns until
 *  2026-12-23; the rooms' own places since. */
const ON = (t: Track) => roomsOf(t).map((item, level) => ({ item, level, track: t }));
const ROOMS: Room[] = [
  ...ON("logic").filter((r) => r.item.id !== ALL_PROJECTS_ID),
  ...ON("creative"),
  ...ON("logic").filter((r) => r.item.id === ALL_PROJECTS_ID),
].map((r, i) => ({ ...r, index: FIRST_ROOM + i }));
/** The last slide, All Works. */
const LAST = FIRST_ROOM + ROOMS.length - 1;
const roomAt = (index: number): Room | undefined => ROOMS[index - FIRST_ROOM];
/** The side a slide is on; the landing counts as the logic one (its ground). */
const trackAt = (index: number): Track => roomAt(index)?.track ?? "logic";

/** Seconds for one move, any move — a jump, however far, is one of these. The
 *  orb's to the brain; the rooms' took 1.6 (FLY_ROOMS) and the switch of side
 *  1.4 (PAN) until 2026-12-23. */
const FLY_BASE = 0.95;
/** …and for each slide more on a flight that passes through several (from a
 *  room back up to the orb), up to FLY_MAX_SLIDES' worth. */
const FLY_EXTRA = 0.3;
const FLY_MAX_SLIDES = 6;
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

/** Fired to fly somewhere: a slide by its place in the column (0 = the orb), or
 *  a room by its showcase id. */
const GO_EVENT = "flythrough:go";
type GoDetail = number | { k: number } | { id: string };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** A jump of more than one slide (see THE WARP), from slide `a` to `b`: the two
 *  ends stand in as the neighbours A and B while it lasts. */
interface Warp {
  a: number;
  b: number;
  A: number;
  B: number;
}

/** Where a slide stands for the camera: its own index, or — in a warp — its
 *  stand-in; null for every slide the warp passes over. */
function slotOf(w: Warp | null, index: number): number | null {
  if (!w) return index;
  return index === w.a ? w.A : index === w.b ? w.B : null;
}
/** …and the other way round: the slide standing at a slot. */
const standsAt = (w: Warp | null, slot: number) => (!w ? slot : slot === w.A ? w.a : slot === w.B ? w.b : slot);

/** Nearer than this to a slide's place (or to a whole screen off it) counts as
 *  there: no movement, no squares. */
const AT = 1e-3;

/** THE MOVEMENT's squares, for a slide `d` screens below its place (−1 … 1,
 *  below zero as it leaves by the top): the orb's and the brain's own
 *  (HeroStage) — the squares held on the screen while the slide moves under
 *  them. A creative slide and its ground ask for the same clip in the same
 *  frame, so the last of each is kept. */
const madeClip = { in: { key: "", clip: "" }, out: { key: "", clip: "" } };
function moveClip(w: number, h: number, d: number): string {
  if (!w || !h) return "none";
  const role = d < 0 ? "out" : "in";
  const key = `${w}|${h}|${d}`;
  const last = madeClip[role];
  if (last.key === key) return last.clip;
  const f = d < 0 ? -d : 1 - d;
  last.key = key;
  last.clip = clipFor(gridFor(w, h), easeTime(f), role, "below", 0, -d * h) || "inset(50%)";
  return last.clip;
}
/** Is a slide `d` screens off its place on the move? */
const onTheMove = (d: number) => Math.abs(d) > AT && Math.abs(d) < 1 - AT;
/** …and its transform. */
const moveY = (d: number) => `translate3d(0, ${(d * 100).toFixed(3)}%, 0)`;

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
 * One slide, placed by the camera (`cam`, in slides) — see ONE COLUMN, ONE
 * MOVEMENT in the file's head. It stands `k − cam` screens below its place,
 * so as the camera passes from one to the next, one rides up out of the top
 * while the other rises from below, both clipped to the same squares
 * (moveClip).
 *   · the LANDING (the orb and the brain, one slide, moving inside it by the
 *     same rule — HeroStage) stands still until the camera leaves the brain;
 *   · a ROOM comes, and goes.
 * Where it stands is its SLOT — its index, or its stand-in during a warp. A
 * slide wholly gone is hidden, and waits IN PLACE rather than a screen away:
 * what watches for being on screen (the lazy pictures) then finds it, a step
 * ahead, as it always has. Reduced motion: no movement, no squares — a
 * crossfade.
 */
function Slide({
  kind,
  index,
  warpRef,
  warpTick,
  cam,
  reduceMotion,
  current,
  className = "",
  children,
}: {
  kind: "landing" | "room";
  index: number;
  warpRef: React.RefObject<Warp | null>;
  /** Bumped whenever a warp starts or ends, so the poses are re-read. */
  warpTick: MotionValue<number>;
  cam: MotionValue<number>;
  reduceMotion: boolean;
  /** The slide the camera is on — the only one that takes the pointer. */
  current: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const box = useRef({ w: 0, h: 0 });
  const lastPose = useRef("|none");
  const room = kind === "room";
  const slot = () => slotOf(warpRef.current, index);

  const opacity = useTransform([cam, warpTick], ([v]: number[]) => {
    if (!reduceMotion) return 1;
    const k = slot() ?? index;
    return clamp01(room ? 1 - Math.abs(k - v) : k + 1 - v);
  });
  const visibility = useTransform([cam, opacity, warpTick], ([v, op]: number[]) => {
    const k = slot();
    if (k === null || op < 0.01) return "hidden";
    if (reduceMotion) return "visible";
    const d = k - v;
    // Gone by, or not yet begun.
    if (d <= -1 + AT) return "hidden";
    if (room && d >= 1 - AT) return "hidden";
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
  // a step either way stay rendered (hidden, as ever), so the room a move
  // brings in is laid out before it starts — no stall at
  // the start of a flight. A warp's far end is a step away while it runs
  // (slotOf). It is in the static HTML too, so the first load skips the far
  // rooms. Inside, what watches for being on screen (IntersectionObserver)
  // reads "off", and the pixel buttons and the orb stop there.
  const contentVisibility = useTransform([cam, warpTick], ([v]: number[]) => {
    const k = slot();
    return k === null || Math.abs(k - v) > 1 + 1e-3 ? "hidden" : "visible";
  });

  // The movement and its squares: written straight to the DOM, together.
  const pose = () => {
    const el = outerRef.current;
    if (!el) return;
    const k = slot();
    const off = k === null ? 0 : k - cam.get();
    // (The landing never waits below: the orb and the brain trade places
    // inside it.)
    const d = room ? off : Math.min(0, off);
    const moving = !reduceMotion && onTheMove(d);
    const transform = moving ? moveY(d) : "";
    const clip = moving ? moveClip(box.current.w, box.current.h, d) : "none";
    const key = `${transform}|${clip}`;
    if (key === lastPose.current) return;
    lastPose.current = key;
    el.style.transform = transform;
    el.style.clipPath = clip;
  };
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
  useMotionValueEvent(cam, "change", pose);
  useMotionValueEvent(warpTick, "change", pose);

  return (
    <motion.div
      ref={outerRef}
      aria-hidden={!current}
      inert={!current}
      // Clipped to its own box (the stage's, at rest): nothing of a slide on
      // the move hangs past its edge over the one beside it.
      className="absolute inset-0 z-[100] overflow-clip"
      style={{
        visibility,
        contentVisibility,
        opacity: shown,
        // ⚠ Kept though nothing flies in depth now: a perspective makes this box the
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
  reached,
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
  /** The camera is here or a step away. */
  soon: boolean;
  near: boolean;
  /** Its pictures come down in the background round (EagerContext). */
  eager: boolean;
  /** The visitor has come within a step of it: its films too (ReachContext). */
  reached: boolean;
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
        <ReachContext.Provider value={reached}>
          {logic && item.rights ? (
            <div className="absolute inset-x-0 top-0" style={{ bottom: RIGHTS_H }}>
              {body}
            </div>
          ) : (
            body
          )}
        </ReachContext.Provider>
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

  // ── The side the camera is on, 0 (logic) … 1 (creative), part-way as it
  //    moves from a slide of one to a slide of the other: read off the camera
  //    (sync), for the grounds, the veil's paint and the band.
  const trackX = useMotionValue(0);
  const [between, setBetween] = useState(false);
  useMotionValueEvent(trackX, "change", (v) => setBetween(v > 0.001 && v < 0.999));

  // How far a scroll has built towards the next slide (A FIRM SCROLL): the
  // veil lights the corners by it.
  const charge = useMotionValue(0);

  // ── The creative ground, over the logic one: it rides with the creative
  //    slides — up from below with the first of them, out of the top with the
  //    last — in their squares, and stands still between them. `d` as a
  //    slide's (moveClip); null where neither slide in view is creative.
  const creativeGroundRef = useRef<HTMLDivElement>(null);
  const groundPose = useRef("");
  const poseGround = useCallback(
    (d: number | null) => {
      const el = creativeGroundRef.current;
      if (!el) return;
      const gone = d === null || Math.abs(d) >= 1 - AT;
      const moving = !gone && !reduceMotion && onTheMove(d);
      const transform = moving ? moveY(d) : "";
      const clip = moving ? moveClip(el.offsetWidth, el.offsetHeight, d) : "none";
      // Reduced motion: it fades with the slides.
      const fade = !gone && reduceMotion ? String(1 - Math.abs(d)) : "";
      const key = `${gone}|${transform}|${clip}|${fade}`;
      if (key === groundPose.current) return;
      groundPose.current = key;
      el.style.visibility = gone ? "hidden" : "visible";
      el.style.transform = transform;
      el.style.clipPath = clip;
      el.style.opacity = fade;
    },
    [reduceMotion],
  );

  /** Where the run starts on the page, and one slide's scroll (100svh). */
  const geomRef = useRef({ top: 0, step: 1 });
  const measure = useCallback(() => {
    const run = runRef.current;
    if (!run) return;
    geomRef.current = {
      top: run.getBoundingClientRect().top + window.scrollY,
      step: run.offsetHeight / (LAST + 1) || 1,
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

  // Set while a flight is under way.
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
  const track = trackAt(current);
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
  // The band's marks (ShowcaseStrip, which mounts in the rooms), some 40 KB:
  // as soon as the first screen is up — a phone, once the visitor leaves the
  // orb. They came behind every other picture, and whoever went straight to a
  // room met blank buttons for some seconds (2026-12-29).
  const wantMarks = leftOrb || (firstScreenUp && !phone);
  useEffect(() => {
    if (!wantMarks) return;
    for (const it of LOGIC) {
      if (!it.mark) continue;
      const im = new window.Image();
      im.fetchPriority = "high";
      im.src = leanSrc(it.mark);
    }
  }, [wantMarks]);

  // ── The band's split (FootBand): its black part's share of the width —
  //    half on the landing and at the footer, three quarters in a logic room,
  //    and at All Works, a quarter in a creative one, travelling with the
  //    camera from slide to slide. The rooms' part carries their pills
  //    (ShowcaseStrip): on a phone it takes more of the width.
  const bandShare = useMotionValue(0.5);
  const pastRef = useRef(0);
  const narrowRef = useRef(false);
  /** The two slides the camera is between, and how far from the first. */
  const spanNow = useCallback(() => {
    const v = cam.get();
    const base = Math.floor(v);
    const w = warpRef.current;
    const f = v - base;
    const i = standsAt(w, base);
    return { i, j: f > 0 ? standsAt(w, base + 1) : i, f };
  }, [cam]);
  const updateBand = useCallback(() => {
    const most = narrowRef.current ? BAND_ROOM_NARROW : BAND_ROOM;
    const shareOf = (k: number) => (k < FIRST_ROOM || k === LAST ? 0.5 : trackAt(k) === "logic" ? most : 1 - most);
    const { i, j, f } = spanNow();
    const share = shareOf(i) + (shareOf(j) - shareOf(i)) * f;
    bandShare.set(0.5 + (share - 0.5) * (1 - pastRef.current));
  }, [bandShare, spanNow]);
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
    const v = Math.max(0, Math.min(LAST, raw));
    p.set(v);
    const w = warpRef.current;
    let c: number;
    if (!w) {
      cam.set(v);
      c = Math.round(v);
    } else {
      const f = clamp01((v - w.a) / (w.b - w.a));
      cam.set(w.A + (w.B - w.A) * f);
      c = f < 0.5 ? w.a : w.b;
    }
    if (v > 0) setLeftOrb(true);
    setCurrent(c);
    if (c >= BRAIN) extendReach(c);
    setRoomsLive(cam.get() > BRAIN + EPS);
    // The side, and the creative ground with its slides.
    const { i, j, f } = spanNow();
    const from = trackAt(i) === "creative";
    const to = trackAt(j) === "creative";
    trackX.set((from ? 1 - f : 0) + (to ? f : 0));
    poseGround(from && to ? 0 : from ? -f : to ? 1 - f : null);
    if (!w) {
      setPastRun(raw > LAST + 0.35);
      // The footer is short (a tenth of a screen): the split is back to half by
      // the time it is in.
      pastRef.current = clamp01((raw - LAST) / 0.08);
    }
    updateBand();
  }, [cam, extendReach, p, poseGround, position, spanNow, trackX, updateBand]);
  useMotionValueEvent(scrollY, "change", sync);

  // The run's geometry: on mount, and as anything resizes. (Watching the run
  // calls back once at the start, before the first paint: that is the first
  // sync.)
  useLayoutEffect(measure, [measure]);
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
      if (!flyingRef.current && !warpRef.current && before > -EPS && before < LAST + 0.5) {
        const top = geomRef.current.top + Math.min(k, LAST) * geomRef.current.step;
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
  const circuitLive = roomsLive && (track === "logic" || between);
  const creativeLive = roomsLive && (track === "creative" || between);
  // ⚠ The grounds are SET UP AHEAD of need (2026-10-15): they used to mount
  // the moment the camera left the landing or changed side — a WebGL context,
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
  const here = roomAt(current);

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
    // until 2026-11-17; the way down is the one column now — see stepFrom.)

    const scrollTop = (k: number) => geomRef.current.top + k * geomRef.current.step;

    /** Fly the page to slide `k`. `single` times it as one slide's step
     *  however far it goes (a warp); `onLanded` runs as it lands. */
    const flyTo = (k: number, opts: { single?: boolean; onLanded?: () => void } = {}) => {
      measure();
      const to = Math.max(0, Math.min(LAST, k));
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
      anim = animate(from, target, {
        duration: FLY_BASE + FLY_EXTRA * Math.max(0, Math.min(FLY_MAX_SLIDES, slides) - 1),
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

    /** Go to slide `b` in one move — see THE WARP. */
    const goTo = (b: number) => {
      if (flyingRef.current) return;
      const pos = position();
      const here = Math.min(LAST, Math.round(pos));
      // Within the landing, or down to the orb: the ordinary flight.
      if ((b < FIRST_ROOM && here < FIRST_ROOM) || b < BRAIN) {
        flyTo(b);
        return;
      }
      // From the orb, the landing stands in as the brain: the page runs the
      // orb up into the brain on its way (its own move), then the warp.
      const a = Math.max(here, BRAIN);
      extendReach(b);
      // Reduced motion has no move to make one of; the slide it is on, or a
      // neighbour, is the ordinary flight.
      if (reduceMotion || a === b || (Math.abs(b - a) === 1 && Math.abs(pos - a) <= EPS)) {
        flyTo(b);
        return;
      }
      // The two ends as neighbours, the landing keeping its own place.
      const A = b < FIRST_ROOM ? FIRST_ROOM : a;
      const B = b < FIRST_ROOM ? b : a + Math.sign(b - a);
      // In flight BEFORE the warp is read in.
      setFlying(true);
      setWarp({ a, b, A, B });
      flyTo(b, { single: true, onLanded: () => setWarp(null) });
    };

    const goToId = (id: string) => {
      const r = ROOMS.find((x) => x.item.id === id);
      if (r) goTo(r.index);
    };

    /** The slide one step from `pos` in `dir`, or null to let the page scroll
     *  natively (leaving the run at either end, or nowhere near it). */
    const stepFrom = (pos: number, dir: number): number | null => {
      if (pos < -EPS || pos > LAST + 0.6) return null;
      if (dir > 0 && pos >= LAST - EPS) return null;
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
    // With a dialog open the page under it stays where it is (2026-12-23): it
    // used to scroll on behind the menu and the Extincts' panels, by a finger
    // and at times by a wheel, and the dialog's slide was gone when it shut.
    // Only what scrolls inside the dialog takes the move.
    const holdPage = (e: WheelEvent | TouchEvent, dir: number) => {
      if (dir && e.cancelable && !ownScroll(e.target) && !canScrollInside(e.target, document.body, dir)) e.preventDefault();
    };

    const onWheel = (e: WheelEvent) => {
      if (modal() && !e.ctrlKey) return holdPage(e, Math.sign(e.deltaY));
      if (reduceMotion || e.ctrlKey || ownScroll(e.target)) return;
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
      const stop = stepFrom(position(), dir);
      if (stop === null) return;
      if (canScrollInside(e.target, run, dir)) return;
      e.preventDefault();
      if (flyingRef.current || gestureSpent) return;
      // Between the orb and the brain: at once, as ever.
      if (!firm(stop)) {
        gestureSpent = true;
        flyTo(stop);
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
        flyTo(stop);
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
      // ← → go to the other side's room, in the rooms only: the one level
      // with this one, or the last where that side is shorter.
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !onLanding()) {
        const pos = position();
        if (pos > LAST + 0.6) return;
        e.preventDefault();
        const other: Track = e.key === "ArrowRight" ? "creative" : "logic";
        const r = roomAt(Math.min(LAST, Math.round(pos)));
        if (!r || r.track === other) return;
        goToId(roomsOf(other)[Math.min(r.level, roomsOf(other).length - 1)].id);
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
      const stop = stepFrom(position(), dir);
      if (stop === null) return;
      e.preventDefault();
      if (flyingRef.current) return;
      flyTo(stop);
    };

    // Native scrolling that comes to rest between two slides is eased onto the
    // nearer one. Never mid-touch: a finger held still is not "at rest".
    const onScroll = () => {
      clearTimeout(settle);
      if (reduceMotion || flyingRef.current || warpRef.current) return;
      settle = setTimeout(() => {
        if (flyingRef.current || touching || warpRef.current) return;
        const pos = position();
        if (pos <= EPS || pos >= LAST - EPS) return;
        if (Math.abs(pos - Math.round(pos)) > EPS) flyTo(Math.round(pos));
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
      if (!swipe || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dy = swipe.y - t.clientY;
      const dx = swipe.x - t.clientX;
      const dir = Math.sign(dy);
      if (modal()) {
        if (Math.abs(dy) >= Math.abs(dx)) holdPage(e, dir);
        return;
      }
      if (reduceMotion || ownScroll(e.target)) return;
      if (!dir || (!swipe.spent && Math.abs(dx) > Math.abs(dy))) return;
      const stop = stepFrom(position(), dir);
      if (stop === null) return;
      if (!swipe.spent && canScrollInside(e.target, run, dir)) {
        swipe.x = t.clientX;
        swipe.y = t.clientY;
        return;
      }
      if (e.cancelable) e.preventDefault();
      if (swipe.spent || flyingRef.current) return;
      const isFirm = firm(stop);
      const need = isFirm ? FIRM * swipePx() : swipePx();
      if (Math.abs(dy) < need) {
        if (isFirm) charge.set(Math.abs(dy) / need);
        return;
      }
      swipe.spent = true;
      if (isFirm) spendCharge();
      flyTo(stop);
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
      if (r) goTo(r.index);
    };
    const onGo = (e: Event) => {
      const d = (e as CustomEvent<GoDetail>).detail;
      if (typeof d === "number") goTo(d);
      else if ("id" in d) goToId(d.id);
      else goTo(d.k);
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
  }, [reduceMotion, extendReach, measure, position, sync, warpTick, setFlying, charge]);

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
    <div ref={runRef} className="relative w-full" style={{ height: `${(LAST + 1) * 100}svh` }}>
      <div
        // --strip-h: the room every slide keeps clear of along the top
        // (.slide-frame) — the sections button's row since the rooms' marks
        // went down into the band (2026-10-18; two rows of them on a phone
        // before).
        className="sticky top-0 h-[100svh] w-full overflow-hidden bg-white [--strip-h:3.75rem]"
      >
        {/* The two grounds, one per track, one over the other; behind the
            landing both are covered entirely. The logic one stands still, as
            the brain slide's does; the creative one rides over it with the
            creative slides (poseGround).
            · LOGIC: the landing's own — white, the faint circuit film, a
              lattice in each corner, with its drifting field of falling
              nodes in dark grey (SectionParticles; half as many since
              2026-10-15; on Zabraku and ABS alone since 2026-12-28).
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
          {groundsReady && <SectionParticles active={circuitLive} shown={NODE_SLIDES.includes(here?.item.id ?? "")} />}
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

        {/* Every slide, one column (ONE COLUMN, ONE MOVEMENT). */}
        <div className="absolute inset-0">
        {/* The landing — slides 0 and 1 in one: it stands still while its
            own two layers (the orb, then the brain) trade places inside it,
            and rides up out of the top the same way as the first room comes.
            See HeroStage. */}
        <Slide
          kind="landing"
          index={BRAIN}
          warpRef={warpRef}
          warpTick={warpTick}
          cam={cam}
          reduceMotion={reduceMotion}
          current={current < FIRST_ROOM}
          className="bg-gallery"
        >
          <NearContext.Provider value={firstScreenUp || leftOrb}>{children}</NearContext.Provider>
        </Slide>

        {ROOMS.map(({ item, track: t, index }) => {
          const logic = t === "logic";
          const live = current === index;
          return (
            <Slide
              key={item.id}
              kind="room"
              index={index}
              warpRef={warpRef}
              warpTick={warpTick}
              cam={cam}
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
                reached={reach.has(index)}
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
        <PixelVeil p={cam} trackX={trackX} charge={charge} reduceMotion={reduceMotion} />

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
          <div data-guide="scroll" className="flex flex-col items-center gap-1">
            <span className={`${typeVoiceClass("logic", "meta")} text-[0.58rem] tracking-[0.3em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.12em] phone-side:text-[0.75rem] text-neutral-500`}>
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
