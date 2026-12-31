"use client";

/**
 * HeroStage — the landing, as TWO slides of the Flythrough (2026-10-03, owner).
 *
 *   slide 0  the portrait orb — its seam sweeping across — big, with the name
 *            and its one word (Shrey Singh / Designer) over it. The tools stood
 *            under it until 2026-10-10, when the owner moved them into a room
 *            of their own, My Stack (MyStack.tsx);
 *   slide 1  the brain, with its pins on two arcs round it, the pins'
 *            circuit and pencil lines, the two voices (Left brain / Right
 *            brain) between the brain and the arcs, and the facts (Chess,
 *            Education, Part-time, Hobbies) under it.
 * The first scroll moves DOWN the page (owner, 2026-10-04): the orb slide
 * rides up out of the top while the brain slide rises into place from below,
 * the PORTFOLIO mark climbing and growing with it. Every step after that moves
 * across the same plane (Flythrough, 2026-10-10): the next one down and to the
 * side, into the rooms — the whole landing slides off together.
 *
 * Common to both, standing still while the two trade places, then flying off
 * together on the next scroll:
 *   · the PORTFOLIO / 2026 mark — at three quarters size at the foot of the orb slide,
 *     rising to full size at the top as the brain comes up (owner, 2026-10-03);
 *   · the code window, top left (half size), and the two corner lattices;
 *   · the black band along the foot, with the name.
 * The voices were common too for an hour; the owner moved them to the brain
 * slide alone (2026-10-03).
 *
 * The pins fly the camera to their rooms (PIN_OPEN_EVENT, caught by the
 * Flythrough). ⚠ This used to say the sections lived in `SidesShowcase`,
 * revealed by scrolling. That component was never wired into a route and was
 * deleted 2026-09-10; the pins have been the way in for a long time.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import { BRAIN_FRAME_H, BRAIN_FRAME_W, BrainSequence } from "@/components/home/BrainSequence";
import { LeftRightBrain } from "@/components/home/LeftRightBrain";
import { CodeStream } from "@/components/home/CodeStream";
import { Corner3DGrid } from "@/components/home/Corner3DGrid";
import { DISC_CX, ORB_SRC, ORB_SRC_PHONE, PortraitOrb, RING_FOOT, RING_TOP, RING_W } from "@/components/home/PortraitOrb";
import { markPhotoShown, NOT_PHONE_MEDIA, PHONE_MEDIA } from "@/components/home/nearness";
import { clipFor, easeTime, gridFor } from "@/components/home/pixelDissolve";
import { useInViewport } from "@/hooks/useInViewport";
import { DURATION, EASE_IN_OUT, EASE_OUT } from "@/constants/motion";
import { CircuitBackdrop } from "@/components/home/CircuitBackdrop";
import { BrainFooter } from "@/components/home/BrainFooter";
import { BrainHalfShade } from "@/components/home/BrainHalfShade";
import { AboutMe } from "@/components/home/AboutMe";
import { PixelButton } from "@/components/home/PixelButton";
import { NewYearSticker } from "@/components/home/NewYearSticker";
import { useFlight } from "@/components/home/flight";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SITE } from "@/constants/site";

/** The landing brain read too large at 1:1 — sit it back a quarter, then a
 *  further tenth (2026-08-10) to give the words and pins more room, then 5%
 *  back up (2026-08-10, after the paint film came off the right flank and left
 *  the stage emptier).
 *  On a phone the opposite is true: the footage is landscape and `object-contain`
 *  fits it to the WIDTH of a portrait viewport, so at 0.75 the brain shrinks to a
 *  thumbnail in a mostly-empty screen. Push it back up past 1 instead — the
 *  footage carries plenty of margin, so nothing important crops.
 *  Both are the same 5% up, so each keeps the ratio it was tuned to.
 *  ⚠ "Phone" means ANY screen below `lg` held in PORTRAIT since 2026-10-03 —
 *  a portrait tablet has exactly the phone's problem (the brain fitted to the
 *  width, a thumbnail in a tall screen). Landscape keeps the desktop scale. */
const CENTER_SCALE = 0.70875; // 0.675 × 1.05
/** ⚠ 1.5 since 2026-12-02 (owner: "make the composition of each slide perfect
 *  for mobile viewing"): 1.37 left the brain small in a tall screen, white
 *  above and below it; only more of the splash at the sides crops. */
const CENTER_SCALE_PHONE = 1.95; // 1.37025 (1.305 × 1.05) until 2026-12-02, 1.5 until 2026-12-25
/** ⚠ 1.95 since 2026-12-25 (owner: "optimize for each screen so that the image
 *  is max size possible") is the most it may be: where the room between the
 *  headings and the facts is shorter than the brain, it is drawn smaller to
 *  fit, PHONE_CLEAR px clear of both (brainPlace.fit). */
const PHONE_CLEAR = 6;

/** The brain sits a little high of dead centre (2026-08-17).
 *  ⚠ NOT free to change: LeftRightBrain, BrainTraces and the orb's placement
 *  all map frame points onto the stage through this, BRAIN_SHIFT_X and the
 *  centre scale. */
const BRAIN_RISE = -34; // px

/** ⚠ LIFTED since 2026-12-02 (owner: "move the brain up, so we have more space
 *  on bottom for our info"). BRAIN_RISE is where it stood; on top of it:
 *    · a WIDE screen lifts it towards the PORTFOLIO mark — as far as LIFT_GAP
 *      under the mark, by LIFT_MAX of the height at most, never down. On a
 *      16:10 laptop that is some 40px; on a 16:9 one the brain already stood
 *      close under the mark, and stays;
 *    · a screen held UPRIGHT (tallCompact) centres it between the headings
 *      under the mark (Think / Imagine, LeftRightBrain — PHONE_WORDS below
 *      the mark's foot) and the facts along the foot (BrainFooter, its height
 *      reported back) — it stood well below that middle;
 *    · ⚠ a COMPUTER (CODE_WINDOWS_MIN wide, where the code windows show)
 *      CENTRES it, since 2026-12-08, between the mark's foot and the row
 *      along the foot: the glance went up under the code windows (owner:
 *      "these elements i want shifted up just below our code boxes on either
 *      sides" — BrainFooter), so the room the lift made below it is not
 *      needed, and lifted, the brain's doodles ran into the degrees.
 *      ⚠ And since 2026-12-10 (owner: "further double the four headlines"),
 *      under the glance columns, not the mark, where they reach lower: the
 *      brain's ink stands GLANCE_GAP clear of both the columns' foot
 *      (BrainFooter reports it) and the row along the foot, and where the
 *      room between is shorter than the brain, the brain is drawn SMALLER
 *      to fit it (brainPlace.fit) — at 4× the headings ran into its splash.
 *  Worked out from the brain's INK — the highest and lowest rows of the
 *  frames with anything drawn on them, splash included (INK_TOP, INK_BOTTOM;
 *  read off the canvas at rest) — so the gap is the visible one. The rise is
 *  handed on to LeftRightBrain, so the words and the lines go with it. */
const INK_TOP = 76;
const INK_BOTTOM = 634;
const LIFT_GAP = 28;
const LIFT_MAX = 0.06;
/** On an upright screen, the mark's foot to the headings' foot, px. */
const PHONE_WORDS = 30;
/** BrainFooter's lift off the band (its bottom: 7% + 0.9rem), px. */
const FOOT_LIFT = 14;
/** The width from which the code windows show (Tailwind's `lg`), px. */
const CODE_WINDOWS_MIN = 1024;
/** On a computer, the brain's ink to the glance columns over it and to the
 *  row along the foot, px. */
const GLANCE_GAP = 12;

/** …and a touch right, so the brain's own grey/colour division lands where
 *  the portrait orb's seam does.
 *  ⚠ MEASURED, not judged by eye: the boundary was sampled off the brain
 *  canvas across four scanlines (587, 591, 594, 595 — it leans slightly) and
 *  its median sat at x=594 against the orb's seam at x=621. (For part of
 *  2026-10-03 the orb was placed ON the brain's seam; it is placed by its own
 *  margins now — see ORB_TOP.) */
const BRAIN_SHIFT_X = 27; // px

/** How far each half of the headline steps to its side: a quarter of its own
 *  width, or as far as the screen lets it — a phone's lines nearly fill it —
 *  stopping 1rem short of the edge. */
const HEADLINE_STEP = "max(0px, min(25%, var(--headline-half, 50vw) - 50% - 1rem))";

/** The orb's frame (see PortraitOrb), 1200×606. */
const ORB_ASPECT = 1200 / 606;

/** The orb slide, top down (owner, 2026-10-03; reordered 2026-10-04): the name,
 *  its top 10% of the height off the top (20% until 2026-10-05, when the owner
 *  asked for the three to sit higher and closer together); the orb, BIG,
 *  under it, 20% of the width off each side; and PORTFOLIO / 2026 at the
 *  foot. (The tools stood between the orb and the mark until 2026-10-10.) (The name sat under the orb until
 *  2026-10-04.)
 *  ⚠ The orb stopped sitting on the brain's seam then — it is placed by these
 *  margins now, and flies off before the brain is up behind it anyway.
 *  ⚠ The side margins are a target, not a promise: on a screen too short for
 *  the whole stack (16:9 laptops) the orb shrinks until it clears the mark,
 *  and its sides grow past 20%. Portrait tablets keep it near the full
 *  width — 20% each side would make it smaller than it was, not bigger.
 *  A phone held upright sizes it by the ring instead (PHONE_RING, below). */
const ORB_TOP = 0.1;
const ORB_SIDE = 0.2;
/** ⚠ THREE THINGS, EQUALLY APART, CENTRED since 2026-12-24 (owner: "considering
 *  the text above as one element, pics and circles and hats as one graphic
 *  element and lower text as third, they should be equidistant vertically and
 *  as a group center aligned horizontally and vertically"): the name with its
 *  tagline, the photo with its ring, paint and hat, and the headline. The gaps
 *  are between what is SEEN — letters and ink, not their boxes — and the group
 *  stands midway down the white, the screen above the band; on a phone held
 *  upright, where the name is nearly as wide as the screen, midway between the
 *  buttons in the top corners and the mark at the foot. ORB_TOP only places the name until the stage is
 *  measured.
 *  The photo's ink in its frame, as shares of it (measured off both files,
 *  drops of paint included; the season's hat reaches the same height, so the
 *  day it goes nothing moves), and its foot in the part a phone shows. */
const ORB_INK = { top: 0.008, foot: 0.983, left: 0.019, right: 0.995, phoneFoot: 0.918 };
/** The gap: at least the first, px and share of the height; where the photo is
 *  held by the width and there is room to spare, up to the second share. */
const GROUP_GAP_MIN = 14;
const GROUP_GAP = 0.028;
const GROUP_GAP_MAX = 0.06;
/** The least room between the orb and the mark waiting at the foot. */
const CAPTION_CLEAR = 36;

/** A PHONE HELD UPRIGHT (owner, 2026-12-05: "i want my picture circle to be
 *  from end to end (20%total margin) horizontally, and let the pinlines and
 *  paint splatter move out of the screen, they will be visible if you drag
 *  left or right, only for phone"): the ring round the photo PHONE_RING of the
 *  screen's width, centred — the frame about twice the screen's width, its
 *  tracery and splatter running off both sides, in a strip the finger scrolls
 *  sideways. On a phone too short for all that and the words under it, the
 *  whole is made smaller.
 *  ⚠ 0.86 since 2026-12-25 (owner: "optimize for each screen so that the image
 *  is max size possible"; 0.8 until then): as wide as the season's hat, which
 *  stands out past the ring, stays on the screen. */
const PHONE_UP = "(max-width: 639.98px) and (orientation: portrait)";
const PHONE_RING = 0.86;
/** …and a tablet held upright does the same since 2026-12-25, its ring this
 *  share of the width (the photo was a third of the screen's width there). */
const TABLET_RING = 0.62;
const SIDE_TOP_TABLET = 32;

/** A PHONE HELD SIDEWAYS (2026-12-25, the same request): too short for the
 *  three one over another — the photo was a thumbnail between the words. The
 *  photo takes the left, as tall as the white allows, its circuit running off
 *  the edge; the name and the headline stand in the right half, one over the
 *  other, midway down. SIDE_RING: the ring's middle, a share of the width;
 *  SIDE_WORDS: where the words' half starts, to SIDE_EDGE from the right. */
const PHONE_SIDE = "(orientation: landscape) and (pointer: coarse) and (max-height: 44rem)";
const SIDE_RING = 0.302;
const SIDE_WORDS = 0.52;
const SIDE_EDGE = 0.03;
/** The brain with its splash there, a share of the width (twice as wide as it
 *  is tall). */
const SIDE_BRAIN = 0.6;
/** The black band along the foot, as a share of the stage's height — the
 *  FIXED band since 2026-10-11 (FootBand, BAND_SVH); keep the two in step. */
const BAND_H = 0.07;

/** The PORTFOLIO / 2026 mark: full size at the top of the brain slide (where
 *  the wordmark always stood), smaller at the foot of the orb slide, sitting
 *  on the band (owner, 2026-10-03). It travels between the two with the
 *  camera.
 *  ⚠ A THIRD SMALLER on the brain slide since 2026-12-24 (owner: "make
 *  PORTFOLIO on brain slide 1/3 smaller"). On the orb slide it stayed the size
 *  it was: half of the old full size, three quarters of this one.
 *  ⚠ The Flythrough stands its scroll cue on the same foot over the orb slide
 *  (bottom: 7% + 14px); change one, change both. */
const MARK_TOP = 0.032;
const MARK_SMALL = 0.75;
/** …full size on a phone or tablet held upright since 2026-12-25: at three quarters its
 *  "2026" was 8px there. */
const MARK_SMALL_PHONE = 1;
const MARK_GAP_BELOW = 14;

/** THE TWO BUTTONS, small (PixelButton `xs`), IN THE TOP CORNERS since
 *  2026-12-24 (owner: "put about me in left top corner and download resume
 *  button on right top corner"): About me on the left, Download Resume on the
 *  right. Where the code windows show (`lg`) they take the windows' own top
 *  line and edges (top-5, 8vw), and on the orb slide the windows wait
 *  CODE_UNDER px below them, riding up to that line as the brain slide comes
 *  (codeY). On a phone they stand SIDE_TOP_PHONE px (top-4) off the top and
 *  the sides; the group is centred between them and the foot's line, SIDE_CLEAR
 *  px clear of both — the top of the word "Scroll" (Flythrough), which stands
 *  CUE_RISE px higher than the mark. (Beside the mark from 2026-12-14, in the left foot corner
 *  from 2026-12-15, one over the other.) */
const SIDE_TOP_PHONE = 16;
const SIDE_CLEAR = 16;
const CUE_RISE = 12;
const CODE_UNDER = 14;

/** ⚠ Split from SITE.name rather than hard-coded, the same way SiteFooter does
 *  it — the two halves take different faces, so they cannot be one string. */
const [NAME_FIRST, ...NAME_REST] = SITE.name.split(" ");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** The stage's own size, from layout — never from a screen box, which would
 *  include the flight's scale. */
function useStageSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** An element's layout height (transforms ignored), kept current. */
function useLayoutHeight(ref: React.RefObject<HTMLElement | null>) {
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setH(el.offsetHeight);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return h;
}

export function HeroStage() {
  // The photo is the first screen's picture, but the orb only renders once
  // the stage is measured — after the page's code has run. Preloading both
  // halves from the <head> (it lands in the static HTML) has the browser
  // fetch them first, at high priority, rather than discover them then,
  // behind everything else (speed fix 1, 2026-10-12). Nothing on screen
  // changes: the orb still appears, and fades in, exactly when it did.
  // A phone preloads its own pair, a smaller one (2026-12-01): `media` picks,
  // by the same query the orb picks its pictures by (PortraitOrb).
  // The name's face, the first words painted (2026-12-29).
  preload("/fonts/digibra.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload(ORB_SRC.line, { as: "image", fetchPriority: "high", media: NOT_PHONE_MEDIA });
  preload(ORB_SRC.paint, { as: "image", fetchPriority: "high", media: NOT_PHONE_MEDIA });
  preload(ORB_SRC_PHONE.line, { as: "image", fetchPriority: "high", media: PHONE_MEDIA });
  preload(ORB_SRC_PHONE.paint, { as: "image", fetchPriority: "high", media: PHONE_MEDIA });

  // Keep the scrub loop running while the hero is near the viewport; idle it
  // once the visitor has scrolled well past.
  const { ref, inView } = useInViewport<HTMLElement>({ rootMargin: "200px 0px" });
  const reduceMotion = useReducedMotion() ?? false;
  const tallCompact = useMediaQuery("(max-width: 1023px) and (orientation: portrait)");
  const phoneUp = useMediaQuery(PHONE_UP);
  const phoneSide = useMediaQuery(PHONE_SIDE);
  const centreScale = tallCompact ? CENTER_SCALE_PHONE : CENTER_SCALE;

  // The camera. Outside a Flythrough (never, today) the stage rests on the brain.
  const flight = useFlight();
  const restOnBrain = useMotionValue(1);
  const p = flight?.p ?? restOnBrain;
  const current = flight?.current ?? 1;

  /* ⚠ THE FIRST STEP SCROLLS, IT DOES NOT FLY (owner, 2026-10-04): from the
     orb slide to the brain the whole stage moves DOWN the page — the orb
     slide rides up and out of the top while the brain slide rises from below
     into place, and the PORTFOLIO mark climbs with it, growing (markY,
     markScale). Past p = 1 the brain layer stands still in the slide: the
     Flythrough carries the whole landing off across the plane (2026-10-10 —
     it flew through the depth on brainDepth until then).
     For reduced motion it is a cross-fade instead of a slide. */
  const orbY = useTransform(p, (v) => (reduceMotion ? "0%" : `${-clamp01(v) * 100}%`));
  const orbOpacity = useTransform(p, (v) => (reduceMotion ? 1 - clamp01(v) : v >= 1 ? 0 : 1));
  const orbVisibility = useTransform(orbOpacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const brainY = useTransform(p, (v) => (reduceMotion ? "0%" : `${(1 - clamp01(v)) * 100}%`));
  const brainOpacity = useTransform(p, (v) => (v < 1 ? (reduceMotion ? clamp01(v) : v > 0.001 ? 1 : 0) : 1));
  const brainVisibility = useTransform(brainOpacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  // Whether the brain slide is showing or on its way up — the only time its
  // sweep can be seen, so the only time it runs (speed fix 8, 2026-10-13;
  // it swept behind the orb slide too, unpacking frames nobody saw).
  const [brainUp, setBrainUp] = useState(() => brainVisibility.get() === "visible");
  useMotionValueEvent(brainVisibility, "change", (v) => setBrainUp(v === "visible"));
  const onOrb = current === 0;
  const onBrain = current === 1;

  const size = useStageSize(ref);
  // The facts' height along the foot (BrainFooter), for the brain's place on
  // an upright screen.
  const [footH, setFootH] = useState(0);
  // Where the glance columns end on a computer (BrainFooter; 0 below `lg`).
  const [glanceB, setGlanceB] = useState(0);

  /* ⚠ THE FIRST STEP IN SQUARES TOO (owner, 2026-10-14: "need the pixel
     transition effect in between slide 1 and 2"). As the orb slide rides
     up and the brain slide rises, the orb slide dissolves out square by
     square and the brain slide grows in — the rooms' dissolve, the same
     half-inch squares and timing (pixelDissolve), the wave from below where
     the brain comes from; the veil lights over it (PixelVeil). The squares
     are held on the SCREEN while both slides move under them. The slide
     upward itself is untouched; reduced motion keeps its cross-fade. */
  const orbLayerRef = useRef<HTMLDivElement>(null);
  const brainLayerRef = useRef<HTMLDivElement>(null);
  const lastStepClip = useRef("none|none");
  useMotionValueEvent(p, "change", (v) => {
    const orbLayer = orbLayerRef.current;
    const brainLayer = brainLayerRef.current;
    if (!orbLayer || !brainLayer || !size) return;
    const { w, h } = size;
    let out = "none";
    let inn = "none";
    if (!reduceMotion && v > 0.001 && v < 0.999 && w && h) {
      const grid = gridFor(w, h);
      const g = easeTime(v);
      out = clipFor(grid, g, "out", "below", 0, v * h) || "inset(50%)";
      inn = clipFor(grid, g, "in", "below", 0, -(1 - v) * h) || "inset(50%)";
    }
    const key = `${out}|${inn}`;
    if (key === lastStepClip.current) return;
    lastStepClip.current = key;
    orbLayer.style.clipPath = out;
    brainLayer.style.clipPath = inn;
  });

  // Reduced motion: the orb has no fade-in to wait for (nearness).
  useEffect(() => {
    if (reduceMotion) markPhotoShown("settled");
  }, [reduceMotion]);

  // The PORTFOLIO mark's full height, and the name over the orb — both from
  // layout, so neither is guessed.
  const markRef = useRef<HTMLDivElement>(null);
  const markH = useLayoutHeight(markRef);
  const sideRef = useRef<HTMLDivElement>(null);
  const sideH = useLayoutHeight(sideRef);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const nameH = useLayoutHeight(nameRef);
  // What stands under the orb — the bold headline since 2026-12-14 (the
  // first paragraph about the owner and the resume's button from 2026-12-05 (the About Me and Resume buttons until
  // then; the education line stood there too, 2026-10-15 to 2026-10-19) —
  // part of the stack, so it counts into the room the orb has.
  const eduRef = useRef<HTMLDivElement>(null);
  const eduH = useLayoutHeight(eduRef);
  const captionH = nameH + eduH;

  // The orb slide's foot: the mark at its small size, sitting on the band. (From
  // 2026-10-11 to 2026-10-13 it sat on the facts tab rising out of the band's
  // middle, FACTS_RISE higher; the facts are in the band's corners now.)
  const markFoot = size ? size.h * (1 - BAND_H) - MARK_GAP_BELOW : 0;
  // (On the narrowest phones a little less, clear of "Scroll" beside it.)
  const markSmall = tallCompact && size ? Math.min(MARK_SMALL_PHONE, size.w / 375) : MARK_SMALL;
  const markTopSmall = markFoot - markSmall * markH;
  // The group (ORB_INK, above): the three, their gaps, and where they stand.
  const group = (() => {
    if (!size) return null;
    const { w, h } = size;
    const inkFoot = tallCompact ? ORB_INK.phoneFoot : ORB_INK.foot;
    const inkShare = (inkFoot - ORB_INK.top) / ORB_ASPECT;
    // The room it is centred in, and the tallest it may be there: clear of the
    // mark (CAPTION_CLEAR); on a phone of the buttons over it too (SIDE_CLEAR).
    const from = tallCompact ? (phoneUp ? SIDE_TOP_PHONE : SIDE_TOP_TABLET) + sideH : 0;
    const to = tallCompact ? markTopSmall - CUE_RISE : h * (1 - BAND_H);
    const area = to - from;
    const tallest = tallCompact ? area - 2 * SIDE_CLEAR : 2 * (markTopSmall - CAPTION_CLEAR) - area;
    const least = Math.max(GROUP_GAP_MIN, h * GROUP_GAP);
    // As wide as wanted — held upright, the ring PHONE_RING or TABLET_RING of
    // the width, otherwise ORB_SIDE in from each side — or as tall as the room
    // allows.
    const wanted = tallCompact ? ((phoneUp ? PHONE_RING : TABLET_RING) * w) / RING_W : w * (1 - 2 * ORB_SIDE);
    const fw = Math.max(0, Math.min(wanted, (tallest - captionH - 2 * least) / inkShare));
    const fh = fw / ORB_ASPECT;
    const content = captionH + fw * inkShare;
    const gap = Math.max(least, Math.min(h * GROUP_GAP_MAX, (area - content) / 4, (tallest - content) / 2));
    // A phone's strip shows a little under the ink's foot, for the drops
    // outside the part it opens on.
    const boxH = tallCompact ? Math.min(fh, inkFoot * fh + gap / 2) : fh;
    return {
      fw,
      boxH,
      top: from + (area - content - 2 * gap) / 2,
      overOrb: gap - ORB_INK.top * fh,
      underOrb: gap - (boxH - inkFoot * fh),
      left: tallCompact ? 0 : (0.5 - (ORB_INK.left + ORB_INK.right) / 2) * fw,
    };
  })();
  // Held sideways: the photo's frame, and the words' half (PHONE_SIDE).
  const side = (() => {
    if (!size || !phoneSide) return null;
    const { w, h } = size;
    const white = h * (1 - BAND_H);
    const inkH = white - 2 * SIDE_TOP_PHONE;
    const fw = (inkH / (ORB_INK.foot - ORB_INK.top)) * ORB_ASPECT;
    const gap = Math.max(GROUP_GAP_MIN, h * 0.07);
    const left = w * SIDE_WORDS;
    const width = w * (1 - SIDE_WORDS - SIDE_EDGE);
    const top = (white - captionH - gap) / 2;
    return { fw, orbLeft: SIDE_RING * w - DISC_CX * fw, orbTop: SIDE_TOP_PHONE - (ORB_INK.top * fw) / ORB_ASPECT, left, width, nameTop: top, lineTop: top + nameH + gap };
  })();
  const orbW = side?.fw ?? group?.fw ?? 0;
  const phone = tallCompact && group ? group : null;

  // The phone's strip opens with the photo in the middle of the screen; the
  // finger takes it from there.
  const stripRef = useRef<HTMLDivElement>(null);
  const stripFw = phone?.fw ?? 0;
  const stageW = size?.w ?? 0;
  useLayoutEffect(() => {
    const strip = stripRef.current;
    if (strip && stripFw && stageW) strip.scrollLeft = Math.max(0, DISC_CX * stripFw - stageW / 2);
  }, [stripFw, stageW]);

  // Where the brain stands (see BRAIN_RISE and the lift under it), and on a
  // computer how much of its size it keeps (fit).
  const brainPlace = (() => {
    const at = (rise: number, fit = 1) => ({ rise: Math.round(rise), fit });
    if (!size || !markH) return at(BRAIN_RISE);
    const { w, h } = size;
    const k = (centreScale * Math.min(h, (w * BRAIN_FRAME_H) / BRAIN_FRAME_W)) / BRAIN_FRAME_H;
    const markFootAtTop = h * MARK_TOP + markH;
    if (tallCompact) {
      if (!footH) return at(BRAIN_RISE);
      const wordsFoot = markFootAtTop + PHONE_WORDS;
      const footTop = h * (1 - BAND_H) - FOOT_LIFT - footH;
      const fit = Math.max(0.4, Math.min(1, (footTop - wordsFoot - 2 * PHONE_CLEAR) / ((INK_BOTTOM - INK_TOP) * k)));
      const inkMid = h / 2 + BRAIN_RISE + ((INK_TOP + INK_BOTTOM) / 2 - BRAIN_FRAME_H / 2) * k * fit;
      return at(BRAIN_RISE + (wordsFoot + footTop) / 2 - inkMid, fit);
    }
    if (w >= CODE_WINDOWS_MIN && footH) {
      const footTop = h * (1 - BAND_H) - FOOT_LIFT - footH;
      const top = glanceB ? Math.max(markFootAtTop, glanceB + GLANCE_GAP) : markFootAtTop;
      const bottom = glanceB ? footTop - GLANCE_GAP : footTop;
      // Smaller only when the room is shorter than the brain's ink.
      // (A phone held sideways: between the glance columns, not under them —
      // the full height of the room, as wide as they leave it.)
      const fit = phoneSide
        ? (Math.min(footTop - markFootAtTop - 8, (w * SIDE_BRAIN) / 2) / ((INK_BOTTOM - INK_TOP) * k))
        : Math.max(0.5, Math.min(1, (bottom - top) / ((INK_BOTTOM - INK_TOP) * k)));
      // The footage scales about the stage's middle: the ink's middle, at
      // that size, onto the room's.
      const inkMid = h / 2 + BRAIN_RISE + ((INK_TOP + INK_BOTTOM) / 2 - BRAIN_FRAME_H / 2) * k * fit;
      return at(BRAIN_RISE + (phoneSide ? (markFootAtTop + footTop) / 2 : (top + bottom) / 2) - inkMid, fit);
    }
    const inkTop = h / 2 + BRAIN_RISE + (INK_TOP - BRAIN_FRAME_H / 2) * k;
    const lift = Math.max(0, Math.min(h * LIFT_MAX, inkTop - (markFootAtTop + LIFT_GAP)));
    return at(BRAIN_RISE - lift);
  })();
  const brainRise = brainPlace.rise;
  const brainScale = centreScale * brainPlace.fit;

  // The mark rides the camera from the foot (half size) to the top (full).
  // ⚠ Its drop is a motion value, not a closure, so a resize reaches it.
  const markDrop = useMotionValue(0);
  useLayoutEffect(() => {
    if (size) markDrop.set(markTopSmall - size.h * MARK_TOP);
  }, [size, markTopSmall, markDrop]);
  const markY = useTransform([p, markDrop], ([v, drop]: number[]) => drop * (1 - clamp01(v)));
  const markScaleFrom = useMotionValue(MARK_SMALL);
  useLayoutEffect(() => {
    markScaleFrom.set(markSmall);
  }, [markSmall, markScaleFrom]);
  const markScale = useTransform([p, markScaleFrom], ([v, from]: number[]) => from + (1 - from) * clamp01(v));
  // The code windows wait under the buttons on the orb slide, and ride up to
  // the top line with the camera.
  const codeDrop = useMotionValue(0);
  useLayoutEffect(() => {
    codeDrop.set(sideH ? sideH + CODE_UNDER : 0);
  }, [sideH, codeDrop]);
  const codeY = useTransform([p, codeDrop], ([v, drop]: number[]) => drop * (1 - clamp01(v)));
  // Shown only once its drop is in — derived in the same frame as markY, so
  // it can never paint a frame at the top before it reaches the foot.
  const markShown = useTransform(markDrop, (d) => (d > 0 ? "visible" : "hidden"));

  // The brain turns with the pointer while the landing is on screen, and
  // rests once the camera is in the rooms. (Until 2026-10-10 it kept turning
  // there for BrainDock, which lifted a live copy of it off this slide; the
  // rooms' circles hold stills now, and this brain leaves with its slide.)
  const zone = flight?.zone ?? "landing";

  return (
    <section
      ref={ref}
      aria-label="Landing"
      // ⚠ No minimum height (560/640px until 2026-10-11): the Flythrough's
      // stage is exactly one screen and clips, so on a landscape phone a
      // taller landing simply lost its foot — the band and the mark.
      className="relative h-[100svh] w-full overflow-hidden"
      style={{ backgroundColor: "transparent" }}
    >
      {/* Circuit board texture — under everything. */}
      <CircuitBackdrop />

      {/* The black band along the foot is no longer the landing's: since
          2026-10-11 it is FIXED along the foot of the whole home page
          (FootBand, rendered by the Flythrough), and everything here that
          stands on the foot clears it (BAND_H). */}

      {/* The corner lattices — all four corners since 2026-10-03 (owner),
          common to both slides, and UNDER the brain's layer so the pins on
          both arcs read over them. */}
      <motion.div
        aria-hidden
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DURATION.settle, ease: EASE_OUT, delay: 0.35 }}
        className="pointer-events-none absolute inset-0 z-[4] hidden lg:block"
      >
        <Corner3DGrid corner="tl" />
        <Corner3DGrid corner="bl" />
        <Corner3DGrid corner="tr" />
        <Corner3DGrid corner="br" />
      </motion.div>

      {/* ── Slide 1: the brain, its pins and lines, and the facts. Waits in
          the depth behind the orb, and comes up as the orb goes by. */}
      <motion.div
        ref={brainLayerRef}
        aria-hidden={!onBrain}
        inert={!onBrain}
        className="absolute inset-0 z-[5]"
        style={{
          y: brainY,
          opacity: brainOpacity,
          visibility: brainVisibility,
          pointerEvents: onBrain ? "auto" : "none",
        }}
      >
        {/* (The pins' runs into the brain, BrainTraces, stood here until
            2026-10-15, when the pins came off — see BrainFooter.) */}

        {/* A shade over the half the pointer is on, under everything else on
            the slide (owner, 2026-10-19). See BrainHalfShade. */}
        <BrainHalfShade />

        {/* Left brain / Right brain — on this slide only (owner, 2026-10-03).
            ⚠ ALSO before the footage: its LINES carry no z-index, so the brain
            paints over them and they leave from behind it; its TEXT is z-30,
            over everything. See LeftRightBrain. */}
        <LeftRightBrain brain={{ scale: brainScale, shiftX: BRAIN_SHIFT_X, rise: brainRise }} />

        {/* The footage — settles in on mount. */}
        <motion.div
          className="absolute inset-0"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{
            opacity: 1,
            scale: brainScale,
            x: BRAIN_SHIFT_X,
            y: brainRise,
            originX: 0.5,
            originY: 0.5,
          }}
          transition={{
            opacity: { duration: DURATION.verySlow, ease: EASE_OUT },
            scale: { duration: reduceMotion ? 0 : DURATION.verySlow, ease: EASE_IN_OUT },
          }}
        >
          <BrainSequence active={inView && zone === "landing" && brainUp} />
        </motion.div>

        {/* Along the foot, just above the band: My Stack, then the facts,
            taking turns (owner, 2026-10-15: "below brain artwork, remove
            sections …"). The section pins that stood here (BrainPins) are
            unlinked — the band is the way into either side now. */}
        <BrainFooter active={onBrain} onHeight={setFootH} onGlance={setGlanceB} />

        {/* The facts' tab stood here, under the brain, until 2026-10-11: it
            is part of the fixed band now (FootBand, FactsTab). */}
      </motion.div>

      {/* ── Slide 0: the name and the portrait orb (owner, 2026-10-03; the
          name moved over the orb 2026-10-04, the tools out to My Stack
          2026-10-10) — one centred
          group, evenly spaced (ORB_INK, `group`). The mark at the foot is
          common to both slides, below. */}
      <motion.div
        ref={orbLayerRef}
        aria-hidden={!onOrb}
        inert={!onOrb}
        className="absolute inset-0 z-[6]"
        style={{
          y: orbY,
          opacity: orbOpacity,
          visibility: orbVisibility,
          pointerEvents: onOrb ? "auto" : "none",
        }}
      >
        {/* The three, placed by `group`. (Held upright they were spread evenly
            down to the mark from 2026-12-02 to 2026-12-24.) */}
        <div
          className={side ? "absolute inset-0" : "absolute inset-x-0 flex flex-col items-center"}
          style={side ? undefined : { top: group ? group.top : `${ORB_TOP * 100}%` }}
        >
          {/* Shrey Singh / Designer, over the orb, the two lines centred
              (owner, 2026-10-05).
              ⚠ The name is in DIGIBRA, the PORTFOLIO mark's face (owner,
              2026-10-05), in CAPITALS, and since 2026-10-11 in ONE weight —
              both words Light (.digibra-light; "SHREY" was Black until then)
              — at EXACTLY the PORTFOLIO mark's size on the brain slide
              (owner: "font size of Shrey Singh on slide 1 should be same as
              font size of portfolio on slide 2"). 1.15 times the mark's since
              2026-12-24 (owner: "make my name a bit bigger"); the mark stayed,
              and went a third smaller itself later that day.
              "Designer" stays Helvetica. Only a hair under it: the paint runs
              to the orb frame's very top edge here.
              ⚠ THE PAGE'S ONE <h1> since 2026-10-13 (Step 4): it reads, to a
              search engine or a screen reader, "Shrey Singh — Visual
              Communication Designer" — the hidden span supplies the middle.
              The reset gives an h1 no size, weight or margin of its own, so
              it looks exactly as the <p> it was.
              (A headline stood under "Designer" on 2026-10-13 — "A look inside
              my head — from first designer to Lead Manager." — and came off
              the next day, owner's call.) */}
          <h1
            ref={nameRef}
            className={`pointer-events-none flex flex-col items-center whitespace-nowrap leading-none ${side ? "absolute z-[1]" : ""}`}
            style={side ? { left: side.left, width: side.width, top: side.nameTop } : undefined}
          >
            {/* Plain again since 2026-10-26 (owner: "Remove the effect we did
                on name on first slide"); it went through Originkit's Vector
                Wordmark for a day (NameWordmark — kept, unused). */}
            <span className="face-logic digibra-light text-[length:clamp(min(2.18rem,10.2vw),5.3vw,4.6rem)] uppercase leading-none text-neutral-900">
              {NAME_FIRST} {NAME_REST.join(" ")}
            </span>
            <span className="sr-only"> — Visual Communication </span>
            {/* SITE.tagline — "Brand Designer & AI Generalist" since
                2026-10-26 ("Designer & AI Filmmaker" from 2026-10-15); SITE.title,
                used for the page's title elsewhere, is still "Designer". */}
            <span className="mt-1 pb-[0.08em] text-[clamp(0.84375rem,1.5625vw,1.40625rem)] font-normal leading-none tracking-[0.02em] text-neutral-500">
              {SITE.tagline}
            </span>
          </h1>

          {group && orbW > 0 && (
            <motion.div
              className={side ? "absolute" : "relative"}
              style={side ? { width: orbW, left: side.orbLeft, top: side.orbTop } : { width: phone ? "100%" : orbW, marginTop: group.overOrb, left: group.left }}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: DURATION.verySlow, ease: EASE_OUT }}
              // The fade-in done: with both halves in, the first screen is up
              // and the background downloads may start (nearness).
              onAnimationComplete={() => markPhotoShown("settled")}
            >
              {phone ? (
                // A phone: the strip, the screen's width, scrolled sideways by
                // the finger (a swipe up or down is still the page's — the
                // Flythrough leaves a sideways one alone), no scrollbar.
                <div
                  ref={stripRef}
                  data-orb-strip
                  className="w-full overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  style={{ height: phone.boxH }}
                >
                  <div className="relative" style={{ width: phone.fw, height: phone.boxH }}>
                    <div className="absolute left-0 top-0" style={{ width: phone.fw }}>
                      <PortraitOrb />
                    </div>
                  </div>
                </div>
              ) : (
                <PortraitOrb />
              )}
              {/* The ring, where it rests — for the page guide (PageGuide). */}
              <span
                aria-hidden
                data-guide="photo"
                className="pointer-events-none absolute"
                style={{
                  left: phone ? stageW / 2 - (RING_W * orbW) / 2 : (DISC_CX - RING_W / 2) * orbW,
                  width: RING_W * orbW,
                  top: (RING_TOP * orbW) / ORB_ASPECT,
                  height: ((RING_FOOT - RING_TOP) * orbW) / ORB_ASPECT,
                }}
              />
            </motion.div>
          )}

          {/* Under the pictures, since 2026-12-05, the first paragraph about
              the owner with "…Read more" (AboutIntro), and one button, the
              resume (owner: "write the about me on first page under the
              picture, and one single button saying Download Resume … write
              about me under pic in Desktop verion (and all versions) as
              well"). The About Me button stood here before. Education stood
              here from 2026-10-15 (owner: "put it under the images on 1st
              slide") until 2026-10-19, when it went back to the brain slide's
              row of facts (owner: "move the education thing from 1st slide to
              2nd slide" — BrainFooter). */}
          {/* Laid out from the start (the orb's room counts it), but shown
              only with the orb, fading in with it — before, it would stand
              under the name and then jump down as the orb arrived. */}
          <div
            ref={eduRef}
            className={`pointer-events-none ${side ? "absolute" : "relative"}`}
            style={{ ...(side ? { left: side.left, width: side.width, top: side.lineTop, "--headline-half": `${side.width / 2}px` } : { marginTop: group?.underOrb }), visibility: orbW > 0 ? "visible" : "hidden" } as React.CSSProperties}
          >
            {/* (Until 2026-12-05: About me, opening over the page — AboutMe,
                2026-10-16 — and beside it, from 2026-10-22, the resume,
                "Resume ↓". The certificate stood here as a third button for
                four days; it is on the brain slide.) */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: orbW > 0 ? 1 : 0 }}
              transition={{ duration: DURATION.verySlow, ease: EASE_OUT }}
              className="flex flex-col items-center gap-[clamp(0.7rem,1.8vh,1.15rem)]"
            >
              {/* ⚠ Since 2026-12-14 ONE BOLD LINE (SITE.headline; owner: "under
                  my pic keep bold headline text"): the paragraph went into the
                  About me pop-up only, and the resume's button beside the
                  mark, under About me (the pair below).
                  ⚠ Since 2026-12-15 BOLD AND BEAUTIFUL (owner): bigger and
                  heavier, in the landing's own Helvetica (.type-home sets it
                  on everything here, so no font class would win anyway), split
                  like the photo — the logic half in black, the imagination half
                  in the rainbow (.hero-headline-paint, globals.css). Each half
                  stays whole, so a narrow screen breaks between them.
                  1.6 times that size since the same day (owner: "increase font
                  size by 1.6 multiplier"): too wide for one line in the box, so
                  the halves stack everywhere; on the narrowest phones the vw
                  keeps "Imagination-led film." (9.2 sizes wide) inside it.
                  0.85 of that since 2026-12-24 (owner: "the text under pic a
                  bit smaller"): small enough for one line on a wide screen, so
                  the halves are stacked by the layout, not by the wrap.
                  STAGGERED since 2026-12-24 (owner: "move top line 25% to
                  left and move bottom line 25% right"): each half steps out
                  by a quarter of its own width, logic to the left as its half
                  of the photo, imagination to the right (HEADLINE_STEP). */}
              {/* Its margin trims the lines' boxes to the letters, for the
                  even gaps (ORB_INK); from `sm`, a hair to the left, the
                  lower line being the longer, so the pair is centred. */}
              <p
                data-hero-headline
                className="-mt-[0.135em] flex sm:relative sm:-left-[0.06em] w-[min(92vw,62rem)] flex-col items-center text-center text-[length:clamp(min(1.84rem,8.2vw),1.09rem+2.38vw,3.06rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-neutral-950 phone-side:w-full"
              >
                <span className="inline-block whitespace-nowrap" style={{ transform: `translateX(calc(-1 * ${HEADLINE_STEP}))` }}>
                  {SITE.headline.logic}
                </span>{" "}
                <span className="hero-headline-paint inline-block whitespace-nowrap" style={{ transform: `translateX(${HEADLINE_STEP})` }}>
                  {SITE.headline.imagination}
                </span>
              </p>
            </motion.div>
          </div>
        </div>
        {/* About me in the top left corner, Download Resume in the top right
            (SIDE_TOP_PHONE, above) — on the orb slide only: they leave with
            it. Laid out from the start (a phone's stack keeps clear of them),
            shown with the orb, fading in with it. */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: orbW > 0 ? 1 : 0 }}
          transition={{ duration: DURATION.verySlow, ease: EASE_OUT }}
          className="pointer-events-none absolute inset-0"
          style={{ visibility: size && orbW > 0 ? "visible" : "hidden" }}
        >
          <div ref={sideRef} data-guide="about" className="absolute left-4 top-4 flex sm:left-8 sm:top-8 lg:left-[8vw] lg:top-5 phone-side:left-5 phone-side:top-4">
            <AboutMe size="xs" />
          </div>
          <div data-guide="resume" className="pointer-events-auto absolute right-4 top-4 flex sm:right-8 sm:top-8 lg:right-[8vw] lg:top-5 phone-side:right-5 phone-side:top-4">
            <PixelButton side="logic" size="xs" href={SITE.resume} download="Shrey_Singh_Resume.pdf">
              Download Resume <span aria-hidden>↓</span>
            </PixelButton>
          </div>
          {/* The bottom left corner, for the New Year. */}
          {size && orbW > 0 && <NewYearSticker />}
        </motion.div>
      </motion.div>

      {/* ── Common, in front of both slides. */}

      {/* PORTFOLIO / 2026. At rest it is the brain slide's top line, top
          centre; on the orb slide it waits at the foot, smaller, and the
          first scroll carries it up and grows it into place (markY,
          markScale — scaled from its top centre, so its resting box IS the
          brain slide's). Hidden until measured, so it never shows in the
          wrong place first.
          ⚠ Deliberately NOT a heading: the stage already has one h1
          (LeftRightBrain's, on the brain slide), and a second would compete
          with it for what is a wordmark.
          ⚠ Full size was TWICE the old size (owner, 2026-10-03; 3× was too
          big), and is two thirds of that since 2026-12-24 (MARK_SMALL). LeftRightBrain's compact headlines are placed under it by the
          same numbers; change one, change both. */}
      <motion.div
        ref={markRef}
        className="pointer-events-none absolute inset-x-0 top-[3.2%] z-30 flex justify-center"
        style={{ y: markY, scale: markScale, originX: 0.5, originY: 0, visibility: markShown }}
      >
        <p className="flex flex-col items-end leading-none">
          <span className="face-logic text-[clamp(1.267rem,3.067vw,2.667rem)] font-bold leading-none tracking-[0.22em] text-neutral-900">
            PORTFOLIO
          </span>
          <span className="face-logic mt-[0.167rem] text-[clamp(0.75rem,1.333vw,1.067rem)] font-bold leading-none tracking-[0.14em] text-neutral-500">
            {SITE.edition}
          </span>
        </p>
      </motion.div>

      {/* The code windows — desktop only. ⚠ HALF SIZE since 2026-10-03
          (owner): one transform on the mount, so width, type and line height
          all halve together. It clears the pins' connector band, which owns
          0–6vw down the left flank. Under the two buttons on the orb slide
          (codeY). */}
      <motion.div
        aria-hidden
        style={{ y: codeY }}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DURATION.settle, ease: EASE_OUT, delay: 0.35 }}
        className="pointer-events-none absolute inset-0 z-10 hidden lg:block"
      >
        <div className="absolute left-[8vw] top-5 origin-top-left scale-50">
          <CodeStream />
        </div>
        {/* …and its mirror on the creative side (owner, 2026-10-04): the same
            window, right-aligned, typing ideas — art, the Extincts, movies,
            music — in colour. */}
        <div className="absolute right-[8vw] top-5 origin-top-right scale-50">
          <CodeStream variant="ideas" />
        </div>
      </motion.div>
    </section>
  );
}
