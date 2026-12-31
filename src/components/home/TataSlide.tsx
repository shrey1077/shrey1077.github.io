"use client";

/**
 * TataSlide — Tata IIS, the left side's first slide (owner, 2026-10-16: "I
 * want that image from the tata page on right, then tata iis black logo on
 * left with the grid bg. For the text I want all the info about Tata IIS …
 * arranged in two paragraphs with the silhouette animation at the bottom, and
 * birds are animating upwards into the text, perfect animated text wrap is
 * required"). It was the page's still, ProjectSlide, until then.
 *
 *   ┌────────────────────────────────┬───────────────────┐
 *   │ TATA IIS (the wordmark)        │                   │
 *   │                                │  the hero artwork │
 *   │ the institute  │  its campuses │  (the Tata page's,│
 *   │ in one column  │  in the other │   bleeding right) │
 *   │ Position: …    │  round birds… │                   │
 *   │ IISA  IISM     ☐ the film     │ [View Full ... →] │
 *   └────────────────────────────────┴───────────────────┘
 *   over the Tata page's own grid wash, the whole slide.
 *
 * THE FILM (owner, the same day): the boy raising the birdcage and the birds
 * flying free — the handbook flipbook's drawing, made into four seconds by the
 * owner in Google Flow, wings beating, his hair in the wind, the camera
 * travelling in under him as the flock leaves (scripts/prepare-tata-set-
 * free.mjs). It plays while the slide is on screen, holds on its last frame,
 * and plays again. Black on white, drawn in `multiply`, so its white drops
 * out and the grid shows through.
 *
 * THE WORDS, two columns, all of them the institute's (owner, 2026-10-18:
 * "This text should only be Tata IIS and its info as was before, but more
 * detailed, dont include my details") — the institute in one, its campuses in
 * the other; the owner's part, which stood in the second until then, is one
 * line under the first: "Position:" and the role. They are laid out line by
 * line, LETTER BY LETTER, AROUND THE FILM'S INK
 * (FilmWrap): for every frame the film shows, each line asks where the boy,
 * the cage and the birds are across its height and fills only the room
 * either side of them, breaking a word where a bird cuts it. Then the birds'
 * WAKE (owner, the next round: "break up words and rotate and push letters
 * into above sentences which get further disturbed"): letters near a bird are
 * pushed off it — up, mostly, the way the flock flies — and turned, and a
 * letter lifted into the line above jostles that line in turn.
 *
 * WHERE THE FILM SITS — since 2026-10-18 (owner: "the lower animation will
 * only effect last two lines of second column") the film is let up until the
 * highest ink of any of its frames reaches the second column's last TWO
 * lines, and no higher; the birds' wake moves only those two lines' letters,
 * and the first column is never touched. Since 2026-10-20 (owner: "animation
 * bigger (still shud only effect last lines of second column)", and "move
 * text up") the film may grow past the second column — FILM_GROW of its
 * width, its left edge still on the column's, out to the right into the
 * slide's other half — and as the boy still stands on the band, the bigger
 * film lifts the words with it. ("© Tata IIS. All Rights Reserved." is on
 * the black strip over the band — FootBand's rights strip — and the slide
 * ends at its top, so the boy stands on that.) Before that:
 *
 * (owner, the next round: "need half the size of
 * animation, and more text. place it such only the bottom of text in 1st and
 * 2nd column shud be affected by text wrap"): half the block wide, its upper
 * part among the last lines and the rest under the text. Since the next
 * round it stands under the SECOND column, its left edge on the column's
 * ("left Align the animation with 2nd column"), and under the first stand
 * IIS Ahmedabad's and IIS Mumbai's marks, stacked ("Under 1st column put IISA
 * and IISM portrait logos"). Where exactly is worked out once per size (the
 * plan): the film is let down until the columns, wrapped round its busiest
 * frames, end OVERLAP of the way down it. It never moves while it plays; only
 * the words do. On a screen too small for all the words, the last sentences
 * of the longer column go first (a screen reader still has them all).
 *
 * THE BOY STANDS ON THE BAND (owner, the same day: "i want the boy to be
 * standing on the black pixelated band at bottom"): the film and the words
 * are let down together until the boy's feet in the film's first frame meet
 * the band's top edge (`ground`, a marker at the band's height). As the
 * camera moves in he grows, and his legs pass behind the band — which also
 * hides the film's foot, where the frame crops him. The wordmark keeps the
 * top of the column. On a tall screen the hero artwork, which stood at the
 * foot on the right, fills the room between the wordmark and the words
 * instead (`middle`) — some of it kept for the artwork before the words are
 * fitted.
 */

import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { MotionValue } from "framer-motion";
import { TataTabs, type TataSection } from "@/components/home/TataTabs";
import { RoomImage as Image, NearContext, ReachContext } from "@/components/home/nearness";
import { PixelButton } from "@/components/home/PixelButton";
import type { Showcase } from "@/constants/showcase";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useHydrated } from "@/hooks/useHydrated";
import { TataTurn } from "@/components/home/TataTurn";
import type { ClearOf } from "@/components/home/FilmScrub";
import { leanSrc } from "@/constants/leanPngs";
import { FILM, FILM_RATIO, FIRST, HOLD_MS, LAST_FRAME, inkOf, layout, loadWrap, paintLetters, wake, type Painted, type Wrap } from "@/components/film/setFree";
import { SlideMessage } from "@/components/home/SlideMessage";

// The Tata page's own files (TATA_GRID, TATA_GUIDELINES.wordmark, TATA_HERO.art
// in constants/tataExperience and tataStory — named here rather than imported,
// so the home page doesn't carry the Tata page's copy).
const GRID = "/content/clients/tata-iis/brand/grid-2026.webp";
const WORDMARK = "/content/clients/tata-iis/brand/wordmark-black.png";
/** The two campuses' own lockups, for under the first column (owner: "Under
 *  1st column put IISA and IISM … logos", then "Use original IISA and IISM
 *  logos" — the stacked versions, iisa-portrait.png and iism-portrait.png,
 *  are unused since). `ink` is where the artwork sits on its canvas: IIS
 *  Mumbai's file has wide empty margins, so it is shown cropped to its ink. */
const CAMPUS_MARKS = [
  { src: "/content/clients/tata-iis/brand/iisa.png", alt: "IIS Ahmedabad", w: 800, h: 593, ink: { x: 0, y: 0, w: 800, h: 593 } },
  { src: "/content/clients/tata-iis/brand/iism.png", alt: "IIS Mumbai", w: 800, h: 800, ink: { x: 20, y: 274, w: 760, h: 252 } },
] as const;

/** The campus marks side by side at one height, standing on their foot —
 *  each box shaped like its ink, and the file placed in it so the ink fills
 *  it exactly. They wait for the room like every picture here (nearness). */
function CampusMarks() {
  const near = useContext(NearContext);
  // One height for both: the room's, or less where the two side by side
  // would be wider than the column (since 2026-10-18, when the role's line
  // took some of the room above them and they ran up over it).
  const across = CAMPUS_MARKS.reduce((s, m) => s + m.ink.w / m.ink.h, 0);
  const h = `min(100cqh - 0.35rem, 93cqw / ${across.toFixed(4)})`;
  return (
    <span className="flex h-full items-end gap-[7%] pb-[0.35rem] [container-type:size]">
      {CAMPUS_MARKS.map((m) => (
        <span key={m.src} className="relative block shrink-0 overflow-hidden" style={{ height: `calc(${h})`, aspectRatio: `${m.ink.w} / ${m.ink.h}` }}>
          {near && (
            // eslint-disable-next-line @next/next/no-img-element -- placed by its ink, which next/image's fill cannot do
            <img
              src={leanSrc(m.src)}
              alt={m.alt}
              className="absolute max-w-none"
              style={{
                width: `${(m.w / m.ink.w) * 100}%`,
                height: `${(m.h / m.ink.h) * 100}%`,
                left: `${(-m.ink.x / m.ink.w) * 100}%`,
                top: `${(-m.ink.y / m.ink.h) * 100}%`,
              }}
            />
          )}
        </span>
      ))}
    </span>
  );
}

/** The words, sentence by sentence — the institute's own, all of them
 *  already established on the Tata page (TATA_DESCRIPTION, TATA_WHO, the
 *  campus profiles — the client's own paragraphs — TATA_POWERED_BY and the
 *  campus photographs): the institute in the first column, its two campuses
 *  in the second. Nothing of the owner's here (owner, 2026-10-18); the role
 *  is the line under the first column. On a small screen the last sentences
 *  go first, so the most important lead. */
const COLUMNS: readonly (readonly string[])[] = [
  [
    "Tata Indian Institute of Skills (Tata IIS) is a Tata Group initiative — a Section 8 company set up in partnership with the Ministry of Skill Development and Entrepreneurship (MSDE) to build world-class skill institutes in Ahmedabad and Mumbai.",
    "Backed by Tata values, it delivers industry-grade, outcome-driven training in emerging technical and service skills, turning India’s demographic advantage into workplace excellence.",
    "Its aim is to empower India’s youth, equipping them with the skills that professional success asks for.",
    "The institute is powered by Tata Trusts and Skill India, alongside the Government of Gujarat and the Ministry.",
  ],
  [
    "IIS Ahmedabad, established with the MSDE and the Government of Gujarat, stands on a 20-acre campus in Nasmed village.",
    "IIS Mumbai, established with the MSDE, Government of India, stands on a 4+ acre campus in Chunabhatti.",
    "Both are built for job-oriented learning, with state-of-the-art infrastructure: advanced labs and classrooms, and workshop floors where trainees learn at the bench.",
    "Two campuses, one institute: skills, people, progress and opportunity.",
  ],
];

/** The block's widest, in rem — the two columns, and the film under them. */
const MAX_REM = 40;
/** The gap between the columns, in ems of the text. */
const GUTTER_EM = 1.8;
/** How many of the second column's last lines the film may touch — its wrap
 *  and its wake (owner, 2026-10-18: "the lower animation will only effect last
 *  two lines of second column"). Until then the columns ended a quarter of the
 *  way down the film, lifted three lines (OVERLAP 0.25, LIFT_LINES 3). */
const TOUCHED_LINES = 2;
/** The film's foot, faded: since 2026-11-03 the block stands clear of the
 *  band on a desktop screen (TataSlide), and the frame's lower edge — which
 *  crops the boy as the camera moves in — would show as a line across his
 *  legs. Its top and right edges too, since 2026-12-29: the last birds fly
 *  out over the student's folded arms, where the frame cut them in a line. */
const FILM_MASK = "linear-gradient(to bottom, transparent, #000 5%, #000 84%, transparent 99%), linear-gradient(to right, #000 86%, transparent 99%)";
const FILM_FOOT_FADE: React.CSSProperties = {
  maskImage: FILM_MASK,
  maskComposite: "intersect",
  WebkitMaskImage: FILM_MASK,
  WebkitMaskComposite: "source-in",
};

/** The headline: its size, and where it stands at each shape of screen
 *  (a phone of 38 to 44rem, and a shorter one, apart). Its last measure on a
 *  wide screen: a low window takes some of it back, and one twice as
 *  wide as it is tall sets it in one line, so that every sentence still fits
 *  under it (.perf-tools/tmp/h3num.mjs measures it). */
const HEADLINE_SIZE =
  "!leading-[1.02] !tracking-[-0.045em] text-[min(clamp(4.05rem,6.3vw,6.6rem),10.8vh,max(2.4rem,27vh-7.8rem))] [@media(min-aspect-ratio:2/1)_and_(min-height:28rem)_and_(max-height:48rem)]:text-[4.3vw] portrait:text-[4.05rem] phone-up:text-[12.4vw] phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:text-[8.7vw] phone-up:[@media(max-height:38rem)]:text-[7.2vw] phone-side:text-[5vw]";
const HEADLINE_PLACE =
  "w-[7.4em] [@media(min-aspect-ratio:2/1)_and_(min-height:28rem)_and_(max-height:48rem)]:w-max mt-[var(--line-gap,0.5rem)] phone-side:w-max phone-up:mt-1.5 phone-up:w-full phone-up:text-center phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:absolute phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:left-0 phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:top-full phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:mt-1 phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:w-[5.6em] phone-up:[@media(min-height:38.01rem)_and_(max-height:44rem)]:text-left phone-up:[@media(max-height:38rem)]:whitespace-nowrap";

/** The gap above the line under the first column ("Position: …"), in
 *  lines; the line itself takes one, or two where the column is narrow. */
const POSITION_GAP = 0.75;
/** How much wider than the second column the film may grow (owner,
 *  2026-10-20: "animation bigger") — out to the right, where the slide has
 *  room; a phone, which has none, keeps it the column's width. */
const FILM_GROW = 1.5;
/** How much of the film, from its left, the boy and his cage take; the birds
 *  beyond may fly over the student. */
const BOY = 0.42;

/** ⚠ ON A PHONE HELD UPRIGHT, THE TWO COLUMNS SIDEWAYS (2026-12-25; owner:
 *  "optimize for each screen so that the image is max size possible, and text
 *  always readable"): side by side they were 10px type, and a small phone lost
 *  its last sentences to make room. There each column is PAGE of the block's
 *  width, in type a third larger, the second showing at the edge, and the
 *  finger swipes from one to the other; every sentence stands, and the artwork
 *  keeps its height. The film holds still at the foot, on the right, the role
 *  and the campus marks beside it, and the words wrap round it in whichever
 *  column is over it. So that the two are of one length, the first column's
 *  last sentence opens the second. */
const PAGE = 0.9;
const PAGE_COLUMNS: readonly (readonly string[])[] = [COLUMNS[0].slice(0, 3), [COLUMNS[0][3], ...COLUMNS[1]]];
/** The film's share of the width there, and how much of that is clear of the
 *  boy on its left, where the role's line may run. */
const PAGE_FILM = 0.56;
/** …and on its side, where the words are wider than they are tall. */
const PAGE_FILM_SIDE = 0.36;
const PAGE_FILM_CLEAR = 0.1;
/** The campus marks' height there, rem. */
const PAGE_MARKS = 2.1;

/** The film and the words round it, under `head` (the wordmark); the
 *  campuses' marks under the first column. */
function FilmWrap({
  live,
  reduceMotion,
  head,
  middle,
  campuses,
  position,
  groundRef,
  onWords,
}: {
  live: boolean;
  reduceMotion: boolean;
  head: React.ReactNode;
  /** What fills the room between the wordmark and the words on a tall
   *  screen (the hero artwork). */
  middle?: React.ReactNode;
  /** What stands under the first column, on the band (the campus marks). */
  campuses?: React.ReactNode;
  /** The line straight under the first column: the owner's role. */
  position?: { label: string; value: string };
  /** A marker at the band's top edge, in the same frame as this box. */
  groundRef: React.RefObject<HTMLDivElement | null>;
  /** On a wide screen: told where the words stand, for the student to keep
   *  clear of; null on a tall one. */
  onWords?: (at: ClearOf | null) => void;
}) {
  const near = useContext(NearContext);
  const reached = useContext(ReachContext);
  const boxRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const filmRef = useRef<HTMLVideoElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const pool = useRef<Painted[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0, head: 0, logo: 0, line: 0, lineH: 0, least: MAX_REM, strip: 0, ground: 0, spare: 0, tall: false, phone: false, side: false, left: 0, top: 0, floor: 0, frameW: 0, rem: 16 });
  const [wrap, setWrap] = useState<Wrap | null>(null);
  const [frame, setFrame] = useState(0);
  // The type: read off the probe (the slide's own CSS), measured on a canvas.
  const [type, setType] = useState<{ font: string; size: number; lineH: number } | null>(null);

  useEffect(() => {
    if (near) loadWrap().then(setWrap, () => {});
  }, [near]);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const read = () => {
      // The band's top edge, measured down from this box's top — by layout,
      // never by screen boxes, which carry the flight's scale.
      const g = groundRef.current;
      // The room from this box's left to the slide's right margin — the film
      // may run out past the box into it.
      const frame = el.offsetParent as HTMLElement | null;
      const frameRight = frame ? frame.clientWidth - (parseFloat(getComputedStyle(frame).paddingRight) || 0) : 0;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const tall = window.matchMedia("(orientation: portrait)").matches;
      const line = headRef.current?.querySelector<HTMLElement>("[data-slide-message]");
      const logo = headRef.current?.querySelector("img")?.offsetHeight ?? 0;
      const lineH = line?.offsetHeight ?? 0;
      setBox({
        w: el.clientWidth,
        h: el.clientHeight,
        // On a wide screen the head's gaps are shared out once the words are
        // in (`gap`, below), so there it counts with the least they may be.
        head: tall ? (headRef.current?.offsetHeight ?? 0) : logo + lineH + 2 * Math.min(10, 0.009 * window.innerHeight),
        // The wordmark, the headline, and the strip's
        // foot above this box's top: the slide frame clears the strip by 0.6rem
        // (globals.css, .slide-frame).
        logo,
        line: line?.offsetWidth ?? 0,
        lineH,
        // Wider in a low, very wide window, or its last sentences don't fit.
        least: Math.min(58, Math.max(MAX_REM, MAX_REM + (window.innerWidth / window.innerHeight - 1.95) * 90)),
        strip: 0.6 * rem,
        ground: g ? g.offsetTop - el.offsetTop : el.clientHeight,
        spare: frame ? frameRight - el.offsetLeft : el.clientWidth,
        tall,
        // A phone held upright (globals.css's phone-upright rule): the
        // artwork there runs out past this box to the slide's edges.
        phone: window.matchMedia("(max-width: 639.98px) and (orientation: portrait)").matches,
        side: window.matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 44rem)").matches,
        left: el.offsetLeft,
        top: el.offsetTop,
        // The band's top edge, whatever the marker's lift (FootBand: 7svh).
        floor: (frame?.clientHeight ?? 0) - 0.07 * window.innerHeight,
        frameW: frame ? frame.clientWidth : el.clientWidth,
        rem,
      });
      const cs = probeRef.current && getComputedStyle(probeRef.current);
      if (cs) {
        const size = parseFloat(cs.fontSize);
        setType({ font: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, size, lineH: parseFloat(cs.lineHeight) || size * 1.15 });
      }
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    if (headRef.current) ro.observe(headRef.current);
    // The face may arrive after the first measure.
    document.fonts?.ready.then(read);
    return () => ro.disconnect();
  }, [groundRef]);

  // Playing: while the slide is on screen, from the start; at the end a
  // hold, then again. Off screen it waits on its first frame. The words
  // follow the frame the film is SHOWING (requestVideoFrameCallback), laid
  // out there and then (flushSync) so they reach the screen in the same
  // frame as the picture — a frame late, a fast bird would land on a word.
  if (!live && frame !== 0) setFrame(0);
  useEffect(() => {
    const v = filmRef.current;
    if (!v || reduceMotion) return;
    if (!live) {
      v.pause();
      if (v.currentTime) v.currentTime = 0;
      return;
    }
    const fps = wrap?.fps ?? 24;
    const count = wrap?.frames.length ?? 96;
    const show = (t: number) => setFrame(Math.min(count - 1, Math.max(0, Math.floor(t * fps + 0.01))));
    let cb = 0;
    let raf = 0;
    let hold = 0;
    const byFrame = "requestVideoFrameCallback" in v;
    const onFrame = (_: number, meta: VideoFrameCallbackMetadata) => {
      flushSync(() => show(meta.mediaTime));
      cb = v.requestVideoFrameCallback(onFrame);
    };
    const onTick = () => {
      show(v.currentTime);
      raf = requestAnimationFrame(onTick);
    };
    if (byFrame) cb = v.requestVideoFrameCallback(onFrame);
    else raf = requestAnimationFrame(onTick);
    const onEnded = () => {
      show(v.duration);
      hold = window.setTimeout(() => {
        v.currentTime = 0;
        v.play().catch(() => {});
      }, HOLD_MS);
    };
    v.addEventListener("ended", onEnded);
    v.currentTime = 0;
    v.play().catch(() => {});
    return () => {
      window.clearTimeout(hold);
      v.removeEventListener("ended", onEnded);
      if (byFrame && cb) v.cancelVideoFrameCallback(cb);
      cancelAnimationFrame(raf);
      v.pause();
    };
  }, [live, reduceMotion, wrap, reached]);

  // The canvas the letters are measured on, and each one's width, kept.
  const measure = useMemo(() => {
    if (!type || typeof document === "undefined") return null;
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return null;
    ctx.font = type.font;
    const cache = new Map<string, number>();
    const m = (c: string) => {
      let v = cache.get(c);
      if (v === undefined) cache.set(c, (v = ctx.measureText(c).width));
      return v;
    };
    return { m, space: ctx.measureText(" ").width };
  }, [type]);

  // The block: two columns as wide as the column allows (to MAX_REM); the
  // film under the second, its left edge on the column's (owner: "left Align
  // the animation with 2nd column"), FILM_GROW of the column's width where
  // the slide has the room to its right — smaller if the room is too short
  // for it. A little wider than the headline over it on a big screen (since
  // 2026-12-31): the words shorter, all of them fit under it.
  const width = Math.min(box.w, Math.max(box.least * 16, box.line * 1.08));
  const gutter = (type?.size ?? 12) * GUTTER_EM;
  // Two swiped pages held upright, and on its side since 2026-12-25: there
  // both columns fitted only at 8px.
  const pages = box.phone || box.side;
  const half = pages ? width * PAGE : Math.max(0, (width - gutter) / 2);
  // A phone's two pages, end to end, and how far they are swiped.
  const across = pages ? 2 * half + gutter : width;
  const [swiped, setSwiped] = useState(0);
  const copy = pages ? PAGE_COLUMNS : COLUMNS;
  // On a tall screen a share of it is kept for the artwork (`middle`).
  const room = box.ground - box.head - (box.tall ? box.ground * 0.3 : 0);
  // Where the boy's feet are in the film's first frame (the lowest ink in
  // its left half), as a share of its height — the line that meets the band.
  const feet = useMemo(() => {
    if (!wrap) return 0.9;
    const first = wrap.frames[0] ?? [];
    let low = 0;
    first.forEach((r, b) => {
      for (let k = 0; k < r.length; k += 2) if (r[k] < wrap.w * 0.45) low = b + 1;
    });
    return low ? Math.min(1, (low * wrap.band) / wrap.h) : 0.9;
  }, [wrap]);
  // The highest ink in any frame, as a share of the film's height — what may
  // reach no higher than the second column's last lines.
  const inkTop = useMemo(() => {
    if (!wrap) return 0;
    let top = wrap.h;
    for (const f of wrap.frames) {
      const b = f.findIndex((r) => r.length > 0);
      if (b >= 0) top = Math.min(top, b * wrap.band);
    }
    return top / wrap.h;
  }, [wrap]);
  const filmW = pages ? width * (box.side ? PAGE_FILM_SIDE : PAGE_FILM) : Math.max(0, Math.min(half * FILM_GROW, Math.max(half, box.spare - half - gutter), (room * 0.6) / FILM_RATIO));
  // Where it stands on the slide, and among the words (swiped, on a phone).
  const filmAt = pages ? width - filmW : half + gutter;
  const filmX = filmAt + (pages ? swiped : 0);
  /** The width under the first column, for the role and the campus marks. */
  const under = pages ? width - filmW * (1 - PAGE_FILM_CLEAR) : half;
  const filmH = filmW * FILM_RATIO;
  const columnsAt = useCallback(
    (cut: number[]) => [
      { x0: 0, x1: half, words: copy[0].slice(0, cut[0]).join(" ").split(/\s+/) },
      { x0: half + gutter, x1: across, words: copy[1].slice(0, cut[1]).join(" ").split(/\s+/) },
    ],
    [across, half, gutter, copy],
  );

  // THE PLAN, once per size: how many sentences fit, and where the film sits
  // — its highest ink level with the top of the second column's last
  // TOUCHED_LINES, the column wrapped round the film's busiest frames; the
  // first leaving room under it for the role and the campus marks. Worked out
  // in an idle moment — a few dozen layouts — and kept.
  const [plan, setPlan] = useState<{ key: string; filmY: number; cut: number[]; height: number; reach: number; first: number } | null>(null);
  // The role's room under the first column, in lines with its gap: two lines
  // where the column is too narrow for it in one (a phone).
  const posRoom = !position
    ? 0
    : POSITION_GAP + (measure && [...`${position.label} ${position.value}`].reduce((w, c) => w + measure.m(c), 0) * 1.06 > under ? 2 : 1);
  const planKey = `${pages}|${box.rem}|${width}|${room}|${type?.font}|${!!wrap}|${feet}|${inkTop}|${posRoom}`;
  useEffect(() => {
    if (!wrap || !type || !measure || width <= 0) return;
    const run = () => {
      const minRoom = type.size * 2;
      const marks = type.lineH * (3.4 + posRoom); // the least room the role and the campus marks need
      // The film's top for a second column ending at `end`: its highest ink
      // at the top of the last TOUCHED_LINES — less inkOf's own margin above
      // the ink, so the line above them stays clear of it.
      const padY = type.size * 0.15 + 1;
      const at = (end: number) => end - TOUCHED_LINES * type.lineH + padY - inkTop * filmH;
      // Where the film stands among the words: under the second column; on a
      // phone, under whichever page is up.
      const rests = pages ? [filmAt, filmAt + across - width] : [filmAt];
      const sample = wrap.frames.map((_, f) => f).filter((f) => f % 4 === 0 || f === wrap.frames.length - 1);
      const place = (cut: number[]) => {
        const cols = columnsAt(cut);
        const alone = layout(cols, type.lineH, measure.m, measure.space, () => [], minRoom).heights;
        // A phone's two pages count as one: the longer.
        const bare = pages ? [Math.max(...alone), Math.max(...alone)] : alone;
        // The second column's foot with the film's top at y, round its
        // busiest frame.
        const foot = (y: number) => {
          let e = 0;
          rests.forEach((x, k) => {
            for (const f of sample) e = Math.max(e, layout(cols, type.lineH, measure.m, measure.space, inkOf(wrap, f, x, y, filmW, type.size).spans, minRoom).heights[pages ? k : 1]);
          });
          return e;
        };
        // The highest the film may stand: raised, it pushes words on and the
        // column grows under it, so search — the lowest the film can be is
        // with its ink under the words (no line touched); as high as the
        // words alone would allow, it may touch too many.
        let lo = at(bare[1]);
        let hi = bare[1] + padY - inkTop * filmH;
        if (at(foot(lo)) <= lo) hi = lo;
        for (let k = 0; k < 9 && hi - lo > 0.5; k++) {
          const mid = (lo + hi) / 2;
          if (at(foot(mid)) <= mid) hi = mid;
          else lo = mid;
        }
        const second = foot(hi);
        if (pages) {
          // The role and the marks beside the boy, all on the band.
          const reach = Math.max(hi + feet * filmH, second + type.lineH * (posRoom + 0.3) + PAGE_MARKS * box.rem);
          const filmY = reach - feet * filmH;
          return { filmY, reach, first: second, height: Math.max(filmY + filmH, reach), marksFit: true };
        }
        const filmY = Math.max(0, hi);
        const reach = filmY + feet * filmH;
        return { filmY, reach, first: bare[0], height: Math.max(filmY + filmH, second, bare[0]), marksFit: reach - bare[0] >= marks };
      };
      // All the words if they fit; else a last sentence goes — the first
      // column's while the campus marks lack room, otherwise the longer's —
      // keeping two in each.
      const cut = [copy[0].length, copy[1].length];
      let p = place(cut);
      while (!pages && (p.reach > room || !p.marksFit) && (cut[0] > 2 || cut[1] > 2)) {
        const longer =
          !p.marksFit && cut[0] > 2
            ? 0
            : cut[0] > 2 && (COLUMNS[0].slice(0, cut[0]).join(" ").length >= COLUMNS[1].slice(0, cut[1]).join(" ").length || cut[1] <= 2)
              ? 0
              : 1;
        cut[longer]--;
        p = place(cut);
      }
      setPlan({ key: planKey, filmY: p.filmY, cut: [...cut], height: p.height, reach: p.reach, first: p.first });
    };
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(run, { timeout: 500 });
    return () => cancel(id);
  }, [planKey, wrap, type, measure, width, room, filmW, filmH, filmAt, columnsAt, feet, inkTop, posRoom, pages, across, copy, box.rem]);
  const ready = plan && plan.key === planKey ? plan : null;

  /** The wordmark's top on a wide screen, and the headline's gap under it: the
   *  room between the strip and the words shared out evenly, so the headline
   *  stands midway between the wordmark and the words (owner, 2026-12-31:
   *  "keep the heading in center with respect to logo and small text"). */
  const free = ready ? box.ground - ready.reach - box.logo - box.lineH : 0;
  const headTop = !box.tall && ready ? Math.max(0, (free + box.strip) / 3 - box.strip) : null;
  const gap = headTop !== null ? Math.max(0, (free - headTop) / 2) : 0;

  // Where the words stand, for the student (TataTurn): the wordmark and its
  // line, the columns down to the second's foot, and the boy with his cage.
  const lineH = type?.lineH ?? 0;
  useEffect(() => {
    if (!onWords) return;
    if (box.tall) return onWords(null);
    if (!ready || headTop === null) return;
    const mark = headRef.current?.querySelector("img")?.offsetWidth ?? 0;
    const line = box.top + headTop + box.logo + gap;
    const block = box.top + box.ground - ready.reach;
    const boyTop = ready.filmY + inkTop * filmH;
    onWords({
      floor: box.floor,
      boxes: [
        { right: box.left + mark, top: box.top + headTop, foot: box.top + headTop + box.logo },
        // The headline, wider than the wordmark over it.
        { right: box.left + box.line, top: line, foot: line + box.lineH },
        { right: box.left + width, top: block, foot: block + (pages ? ready.first : boyTop + TOUCHED_LINES * lineH) },
        { right: box.left + filmAt + BOY * filmW, top: block + boyTop, foot: block + ready.reach },
      ],
    });
  }, [onWords, box, ready, headTop, gap, inkTop, filmH, filmW, filmAt, width, pages, lineH]);

  // Reduced motion: the last frame, still, and the words round it.
  const shown = reduceMotion ? (wrap ? wrap.frames.length - 1 : 0) : frame;
  // …the still in the film's place only once the page has hydrated: the
  // server always sends the <video>, and a different element on the first
  // client render broke hydration (useHydrated). The film never plays in that
  // moment — its effect is held by `reduceMotion` itself.
  const hydrated = useHydrated();
  const still = reduceMotion && hydrated;

  // This frame's letters, and the birds' wake through them.
  const flow = useMemo(() => {
    if (!measure || !type || !wrap || !ready) return null;
    const ink = inkOf(wrap, shown, filmX, ready.filmY, filmW, type.size);
    const { letters } = layout(columnsAt(ready.cut), type.lineH, measure.m, measure.space, ink.spans, type.size * 2);
    const moves = wake(letters, type.lineH, type.size, ink.nearest);
    // The wake stirs only the second column's last lines; every other letter
    // holds still.
    const last = [-1, -1];
    for (const L of letters) last[L.col] = Math.max(last[L.col], L.line);
    letters.forEach((L, i) => {
      if ((pages || L.col === 1) && L.line > last[L.col] - TOUCHED_LINES) return;
      moves[i * 3] = 0;
      moves[i * 3 + 1] = 0;
      moves[i * 3 + 2] = 0;
    });
    return { letters, moves };
  }, [measure, type, wrap, ready, columnsAt, shown, filmX, filmW, pages]);

  // The letters, drawn straight to the page: one span each, kept and reused,
  // and touched only when its letter or its place changes — most of them sit
  // still above the film, frame after frame.
  useLayoutEffect(() => {
    const host = textRef.current;
    if (host && flow) paintLetters(host, pool.current, flow.letters, flow.moves);
  }, [flow]);

  return (
    <div ref={boxRef} className="relative min-h-0 w-full flex-1">
      {/* The type the words are set in — read, never seen. */}
      <span ref={probeRef} aria-hidden className="tata-flow-type pointer-events-none invisible absolute">
        x
      </span>
      {/* For a screen reader, and a search engine: all the words, in order. */}
      <div className="sr-only">
        {COLUMNS.map((c) => (
          <p key={c[0]}>{c.join(" ")}</p>
        ))}
        {position && <p>{`${position.label} ${position.value}`}</p>}
      </div>
      {/* The wordmark at the top; the words and the film let down until the
          boy's feet meet the band.
          ⚠ Placed by top offsets, never by a transform: a transform would make
          this a layer of its own, and the film's "multiply" would then meet
          only the empty layer — its white would stand over the grid as a box. */}
      {/* On a wide screen the wordmark stands midway between the strip and
          the words (owner, 2026-10-17: "bring tata iis logo in center of upper
          tabs and lower text"); on a tall one the artwork fills that room, so
          it keeps the top. The headline stands midway between the two
          (`gap`). */}
      {/* (On a phone held upright the artwork starts just under the
          wordmark — owner, 2026-12-05 — so the gap under it is small there.) */}
      <div
        ref={headRef}
        className="absolute inset-x-0 top-0 portrait:pb-[clamp(0.75rem,4.5vh,2.75rem)] max-sm:portrait:pb-2"
        style={headTop !== null ? ({ top: headTop, "--line-gap": `${gap}px` } as React.CSSProperties) : undefined}
      >
        {head}
      </div>
      {/* A tall screen's artwork, between the wordmark and the words. On a
          phone held upright (owner, 2026-12-05: "bigger artwork … just under
          this logo, till the start of the text") it runs from the slide's
          left edge to 1rem short of its right — wider than the words, whose
          frame keeps 2.75rem on the right — and the student fills its height
          (TataTurn's "student" fit), so it reaches from the wordmark to the
          words. */}
      {middle && box.tall && ready && (
        <div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            top: box.head,
            height: Math.max(0, box.ground - ready.reach - box.head - (box.phone ? 8 : 12)),
            left: box.phone ? -box.left : 0,
            width: box.phone ? Math.max(0, box.frameW - box.rem) : "100%",
          }}
        >
          {middle}
        </div>
      )}
      <div
        aria-hidden
        className="absolute left-0"
        style={{ top: ready ? box.ground - ready.reach : 0, width, height: ready?.height ?? 0, visibility: ready ? "visible" : "hidden" }}
      >
        {still ? (
          near && (
            // eslint-disable-next-line @next/next/no-img-element -- a still in the film's own box
            <img src={LAST_FRAME} alt="" className="absolute mix-blend-multiply" style={{ left: filmAt, top: ready?.filmY ?? 0, width: filmW, height: filmH, ...FILM_FOOT_FADE }} />
          )
        ) : (
          <video
            ref={filmRef}
            src={near && reached ? FILM : undefined}
            poster={near ? FIRST : undefined}
            muted
            playsInline
            preload={near && reached ? "auto" : "none"}
            disablePictureInPicture
            className="absolute mix-blend-multiply"
            style={{ left: filmAt, top: ready?.filmY ?? 0, width: filmW, height: filmH, ...FILM_FOOT_FADE }}
          />
        )}
        {/* The role, straight under the first column, in its type. */}
        {position && ready && (
          <p className="tata-flow-type absolute left-0" style={{ top: ready.first + (type?.lineH ?? 14) * (pages ? 0.3 : POSITION_GAP), width: under }}>
            <span className="font-bold">{position.label}</span> {position.value}
          </p>
        )}
        {/* The campus marks under that, standing on the band. */}
        {campuses && ready && (
          <div
            className="absolute left-0"
            style={{
              top: pages ? ready.reach - PAGE_MARKS * box.rem : ready.first + (type?.lineH ?? 14) * (posRoom + 0.9),
              width: under,
              height: pages ? PAGE_MARKS * box.rem : Math.max(0, ready.reach - ready.first - (type?.lineH ?? 14) * (posRoom + 0.9)),
            }}
          >
            {campuses}
          </div>
        )}
        {/* The letters, two columns (drawn by the effect above). */}
        {/* On a phone they are swiped sideways, one column at a time, out to
            the screen's edges (a swipe up or down is still the page's). */}
        <div
          data-tata-pages={pages || undefined}
          tabIndex={-1}
          onScroll={pages ? (e) => setSwiped(e.currentTarget.scrollLeft) : undefined}
          className={pages ? "absolute -top-2 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain pt-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "absolute left-0 top-0"}
          // (On its side, out to the column's edge only: the student stands beside it.)
          style={pages ? { left: -box.left, width: box.side ? box.left + width : box.frameW, height: (ready?.first ?? 0) + (type?.lineH ?? 14) } : undefined}
        >
          <div className="relative" style={pages ? { width: box.left + across + box.rem, height: ready?.first ?? 0 } : undefined}>
            {pages && (
              <>
                <span className="absolute left-0 top-0 h-px snap-start" style={{ width: half }} />
                <span className="absolute right-0 top-0 h-px snap-end" style={{ width: half }} />
              </>
            )}
            <div ref={textRef} className="tata-flow-type absolute top-0" style={{ left: pages ? box.left : 0 }} />
          </div>
        </div>
      </div>
    </div>
  );
}


/**
 * The slide: since 2026-12-02 a row of tabs (TataTabs) — the Overview, which
 * is the slide as it was (TataOverview, below), then the Tata page's own
 * bands, 01 to 08 (`sections`, rendered on the server — app/page.tsx).
 */
export function TataSlide({
  item,
  live,
  reduceMotion,
  moving,
  sections = [],
  accent,
}: {
  item: Showcase;
  live: boolean;
  reduceMotion: boolean;
  /** 1 while the slides are moving. */
  moving?: MotionValue<number>;
  sections?: readonly TataSection[];
  accent?: string;
}) {
  return (
    <section aria-label={item.name} data-side="logic" data-tata className="absolute inset-0 overflow-hidden bg-white">
      <h2 className="sr-only">{item.name}</h2>
      <TataTabs
        live={live}
        reduceMotion={reduceMotion}
        moving={moving}
        sections={sections}
        accent={accent}
        overview={(on) => <TataOverview item={item} live={on} reduceMotion={reduceMotion} />}
      />
    </section>
  );
}

/** The Overview tab — the slide as it stood until 2026-12-02. */
function TataOverview({ item, live, reduceMotion }: { item: Showcase; live: boolean; reduceMotion: boolean }) {
  const href = item.report.href ?? "/clients/tata-iis";
  const groundRef = useRef<HTMLDivElement>(null);
  const tall = useMediaQuery("(orientation: portrait)");
  const [words, setWords] = useState<ClearOf | null>(null);
  return (
    <>
      {/* The ground. On a wide screen: the student turning to the camera,
          the whole slide, scrubbed by the pointer across it, left to right
          (TataTurn; owner, 2026-10-16; out and back from 2026-12-02 until
          2026-12-05) — it took the place of
          the grid wash and the hero artwork, both of which its frames carry.
          On a tall screen: the grid wash, and the turn between the wordmark
          and the words (FilmWrap's `middle`). "Explore more / Hover here"
          stood in the white right of the student until 2026-12-02 (owner:
          'remove "Explore more" and "hover here" texts'). */}
      {tall ? (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image src={GRID} alt="" fill sizes="100vw" className="object-cover opacity-70" />
        </div>
      ) : (
        <div aria-hidden className="pointer-events-none absolute inset-0 [container-type:size]">
          <TataTurn live={live} reduceMotion={reduceMotion} fit="cover" clear={words} />
        </div>
      )}

      {/* The left: the wordmark, then the words with the film among their
          last lines. On a tall screen, the upper part, clear of the artwork
          below; on a short one (a phone on its side) wider, the artwork being
          small there. On a desktop screen, further in from the edge and up
          off the band (owner, 2026-11-03: "our text, logos and artwork at
          bottom should be in the area covered by the screenshot, ie move
          right and up") — ~170px further in at 1920 (14vw; 9vw on a smaller
          laptop, so the columns keep their width), and 8vh higher. */}
      <div className="slide-frame is-logic absolute inset-0 flex xl:!pl-[9vw] 2xl:!pl-[14vw]">
        {/* Where the boy stands: the band's top edge (FootBand: 7svh) — on a
            desktop screen 8vh above it, since 2026-11-03. */}
        <div ref={groundRef} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[7svh] h-0 lg:landscape:bottom-[calc(7svh+8vh)] phone-side:!bottom-[7svh]" />
        <div className="flex min-h-0 w-[54%] flex-col portrait:w-full [@media(max-height:31.25rem)]:landscape:w-[72%]">
          <FilmWrap
            live={live}
            reduceMotion={reduceMotion}
            groundRef={groundRef}
            onWords={setWords}
            campuses={<CampusMarks />}
            position={{ label: "Position:", value: item.role }}
            middle={
              <>
                <TataTurn live={live && tall} reduceMotion={reduceMotion} fit="student" className="absolute inset-0 mix-blend-multiply" />
                {/* On a phone the artwork's box runs out to the slide's edge;
                    the button keeps the frame's margin (1rem there). */}
                <span className="pointer-events-auto absolute bottom-0 left-0 max-sm:portrait:left-4">
                  <PixelButton side="logic" href={href}>
                    {item.report.label} <span aria-hidden>→</span>
                  </PixelButton>
                </span>
              </>
            }
            /* On a phone held upright the wordmark is 70% of the screen's
               width, centred on it — 15% either side (owner, 2026-12-05); its
               margin counts from the frame's left padding there (1rem,
               globals.css's .slide-frame.is-logic). */
            head={
              <div className="phone-up:relative phone-up:w-[calc(100vw-2rem)]">
              <span className="relative block aspect-[1020/257] w-[min(100%,24rem,calc(10vh*1020/257))] portrait:w-[min(100%,18rem,calc(10vh*1020/257))] max-sm:portrait:!w-[70vw] max-sm:portrait:ml-[calc(15vw-1rem)] max-sm:portrait:[@media(max-height:36rem)]:!w-[52vw] max-sm:portrait:[@media(max-height:36rem)]:!ml-[calc(24vw-1rem)]">
                <Image src={WORDMARK} alt="TATA IIS — Tata Indian Institute of Skills" fill sizes="24rem" className="object-contain object-left" />
              </span>
              {/* One element with the wordmark, so the two are centred together.
                  THREE TIMES the usual size since 2026-12-31 (owner: "font size
                  for new heading shud be 3 times bigger"), in two lines: its
                  width is in ems, so it breaks alike at every size. As big as
                  the room allows on a phone: two lines right across; on a
                  short one three, in the white left of the student, over the
                  button; on the shortest, and on its side, one. */}
              <SlideMessage
                id="tata-iis"
                size={HEADLINE_SIZE}
                className={HEADLINE_PLACE}
              />
              </div>
            }
          />
        </div>
      </div>

      {/* The way in, where every left slide keeps it — on a wide screen. On
          a tall one the words come down into that corner, so it stands beside
          the artwork instead (`middle`, above). */}
      <div className="absolute bottom-[calc(7svh+0.75rem)] right-4 z-10 sm:right-8 lg:right-[5vw] portrait:hidden">
        <PixelButton side="logic" href={href}>
          {item.report.label} <span aria-hidden>→</span>
        </PixelButton>
      </div>
    </>
  );
}
