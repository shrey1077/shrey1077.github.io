"use client";

/**
 * ExtinctsSlide — the right side's first slide (owner, 2026-10-15: "For
 * Extincts Project (1st and topmost of right sections) i want my snow leopard
 * character … on right corner, and the three reports, a 1. Story button,
 * 2. Characters, 3. AI Creations buttons"). Since the same day's next round
 * ("put the buttons below the reports … use whole images not cutout (for
 * main slide as well)") the buttons sit under the reports, and the snow
 * leopard is his whole concept sheet, not the cutout lifted off it.
 *
 *   LANDSCAPE                                PORTRAIT (9:16)
 *   ┌─────────────────────────┬─────────┐    ┌───────────────────┐
 *   │ title                   │         │    │ title             │
 *   │                         │ Himch-  │    │ the three reports │
 *   │   the three reports     │ haya    │    ├─────────┬─────────┤
 *   │                         │ (sheet) │    │ 1 Story │ Himch-  │
 *   │ 1 Story  2 Chars  3 AI  │         │    │ 2 Chars │ haya    │
 *   └─────────────────────────┴─────────┘    │ 3 AI    │         │
 *                                            └─────────┴─────────┘
 * A report opens the room's own reader (ExtinctsRoom's, untouched); the
 * three buttons open panels over the slide (SlidePanel): the six stories;
 * the characters — every character sheet the owner has made, one at a time
 * with a grid of picks (scripts/make-extincts-characters.mjs); and the AI
 * creations. "View Full Project" (bottom left) opens /extincts. Everything is
 * sized to the screen — the covers by a container query — so nothing ever
 * scrolls.
 *
 * THE SHEETS, IN TURN (owner, 2026-10-17: "i want my character sheet to take
 * entire height of screen on right and half character visible, and keep them
 * changing every 7 seconds, one per species"): each species' lead sheet —
 * Himchhaya, Southwind, Ghosthorn & Whisper, Dodohuf, The Living Shield,
 * NoMad — the full height of the screen at its right edge, its left half in
 * view and the rest past the edge; every SHEET_MS the next arrives over it in
 * squares (SheetCycle). On a tall screen they stand in the lower right,
 * beside the buttons. The Characters pop-up holds all 28 artworks.
 *
 * THE KEY ART, THE WHOLE SLIDE (owner, 2026-10-17: "for extincts page i need
 * this bg on complete slide and the buttons on right side"; the same day,
 * asked: the turning sheets go, the reports join the buttons on the right,
 * no preference on the title): the EXMANGA key art fills the slide from the
 * strip's foot down — the strip and the menu would stand over its own title,
 * top right — and the room above takes on its sky (SKY, the colours along its
 * top edge), the art fading into it. On a wide screen the art keeps its right
 * edge and top (its title) whatever it crops; the reports and the three
 * buttons stand in a column on the right, over the city, under its title, on
 * a shade; the slide's own title is for screen readers only (the art carries
 * it). On a tall screen the art shows its cast, the title stays (the art's is
 * cropped off), and the reports and buttons stand at the foot. SheetCycle is
 * kept, unused.
 *
 * THE KEY ART MOVES since 2026-10-18 (owner: "use 0 to 2seconds footage of
 * this video as a bg for extincts slide, and link it with horizontal mouse
 * movement"): the first two seconds of the owner's Flow film of the council on
 * the ridge — the camera pulling back from them, the title fading — as stills
 * (scripts/prepare-extincts-council.mjs), scrubbed by the pointer across the
 * whole slide: its left edge the first frame, its right edge the last
 * (FilmScrub). A finger dragged across does it on a touch screen; with none,
 * it plays there and back by itself. Cropped as the still was: its right edge
 * and top on a wide screen, the cast on a tall one. The still (key-art.webp,
 * key-art-960.webp) stays on disk, unused.
 *
 * STILL AGAIN since 2026-12-01 (owner: "remove the ai extincts video Bg"):
 * the film is off (COUNCIL_FILM, kept) and the key art stands as a still,
 * cropped as it was before the film.
 */

import { useContext, useEffect, useState } from "react";
import { FilmScrub, type FilmCut } from "@/components/home/FilmScrub";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { usePixelPresence } from "@/components/home/pixelReveal";
import { NearContext, RoomImage as Image, useOnPhone } from "@/components/home/nearness";
import { PixelButton } from "@/components/home/PixelButton";
import { SlidePanel } from "@/components/home/SlidePanel";
import { ExtinctsReader } from "@/components/home/ExtinctsRoom";
import { EXTINCTS_REPORTS, EXTINCTS_STORIES, type ExtinctsReport } from "@/constants/extincts";
import { EXTINCTS_REPORT_PAGES } from "@/constants/extinctsReportPages";
import { typeVoiceClass } from "@/constants/typography";
import { placeOnSide } from "@/constants/showcase";
import CHARACTERS from "../../../public/content/extincts/characters/characters.json";
import { SlideMessage } from "@/components/home/SlideMessage";

const META = `${typeVoiceClass("logic", "meta")} text-[0.55rem] tracking-[0.24em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em]`;
const RED = "#e3262b";
/** The red, lifted, where it stands on the dark art. */
const RED_ON_DARK = "#ff5a5f";
const pad = (n: number) => String(n).padStart(2, "0");

/** The council on the ridge, 0–2 s of the owner's film, 25 frames
 *  (scripts/prepare-extincts-council.mjs). */
const COUNCIL: FilmCut = { dir: "/content/extincts/council", frames: 25, w: 1920, h: 1080, big: 1280, small: 960 };
/** OFF since 2026-12-01 (owner: "remove the ai extincts video Bg"): the slide
 *  stands on the still key art again, as it did before the film (2026-10-17
 *  → 18) — the film's 25 frames (1.5–3 MB a visit) are not fetched. Kept, all
 *  of it — the frames in public/content/extincts/council, FilmScrub, the code
 *  below; set this to true to bring it back. (The owner was asked "the still
 *  art, or the plain sky?" and moved on; the still was the recommendation.) */
const COUNCIL_FILM = false;
/** OFF since 2026-12-01 too (owner, of the still that replaced the film: "i
 *  dont want this pic as well"): the slide stands on its own sky (SKY) with
 *  no picture, and its title shows on every screen — on a wide one it was for
 *  screen readers only while the art carried its own. Kept: the art, its
 *  crop and the wide screen's layout around its title; set this to true to
 *  bring the still back. */
const KEY_ART = false;
/** The EXMANGA key art (owner's upload, 2026-10-17), and a copy for phones —
 *  the one a phone gets (134 KB, as the film's phone frames were 960 wide). */
const ART = "/content/extincts/key-art.webp";
const ART_SMALL = "/content/extincts/key-art-960.webp";
/** The sky along the art's top edge, left to right (read off its pixels). */
const SKY = "linear-gradient(90deg, rgb(50,72,114), rgb(10,39,78) 45%, rgb(4,21,46))";
/** THE POSTER since 2026-12-02 (owner: "Extincts project with this pic" —
 *  "Snow Leopard Metro Apocalypse", picked from the two posters of the day
 *  before): the film's poster, WHOLE — on a wide screen standing in the left
 *  of the slide, the reports and the buttons on the right as before; on a
 *  tall one between the top and the reports. It carries the title, so the
 *  slide's own is for screen readers only (as it was under the key art).
 *  1024 × 1536; a phone gets the 640 copy (111 KB; the laptop's 245 KB). */
const POSTER = "/content/extincts/poster-metro.webp";
const POSTER_SMALL = "/content/extincts/poster-metro-640.webp";
const POSTER_RATIO = 1536 / 1024;

/** Himchhaya's concept sheet, whole — the first of the characters. (The
 *  cutout lifted off it, /content/extincts/himchhaya.webp, and the earlier
 *  copy of the sheet, himchhaya-sheet.webp, are no longer shown.) */
const SHEET = CHARACTERS[0];
/** A line under a character, where there is more to say than the name. */
const NOTES: Record<string, string> = {
  Himchhaya: "Antagonist · Panthera uncia, the snow leopard — “Some species go quietly. I learned to adapt.”",
};

type Panel = "story" | "characters" | "ai" | null;

/** The three covers side by side are this many heights wide — so one
 *  height for all three can be worked out from the width they share. */
const COVERS_WIDE = EXTINCTS_REPORTS.reduce((n, r) => {
  const c = (EXTINCTS_REPORT_PAGES[r.id] ?? [])[0];
  return n + (c ? c.w / c.h : 0);
}, 0);

function Stories() {
  return (
    <div className="flex h-full flex-col gap-3">
      <ul className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-2.5 landscape:grid-cols-3 landscape:grid-rows-2">
        {EXTINCTS_STORIES.map((s, i) => (
          <li key={s.name} className="relative flex min-h-0 flex-col justify-between overflow-hidden rounded-xl bg-neutral-950 p-3 sm:p-4">
            <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: RED }} />
            <span className={`${META} text-white/45`}>Story {pad(i + 1)}</span>
            <span className="block">
              <span className="font-graff block text-[0.72rem] font-bold uppercase tracking-[0.12em]" style={{ color: RED }}>
                {s.lead}
              </span>
              <span className="font-graff block text-[clamp(0.95rem,2.2vw,1.7rem)] font-bold uppercase leading-[0.95] text-white">
                {s.name}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="font-helv shrink-0 text-xs text-neutral-500">The script and the storyboards are still to come.</p>
    </div>
  );
}

/** Every character sheet, one at a time: the one picked, whole, and a grid
 *  of them all to pick from (beside it on a wide screen, under it on a tall
 *  one) — all sized to the panel, so nothing scrolls. ← and → step through
 *  while the pop-up is open. */
function Characters({ open }: { open: boolean }) {
  const [at, setAt] = useState(0);
  const n = CHARACTERS.length;
  const c = CHARACTERS[at];
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setAt((v) => (v + 1) % n);
      else if (e.key === "ArrowLeft") setAt((v) => (v - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, n]);
  const step = (d: number) => setAt((v) => (v + d + n) % n);
  const arrow =
    "absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg leading-none text-neutral-900 shadow ring-1 ring-neutral-200 outline-none transition hover:bg-neutral-900 hover:text-white focus-visible:ring-2 focus-visible:ring-neutral-900/50";
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-3 landscape:grid-cols-[minmax(0,1fr)_minmax(8rem,26%)] landscape:grid-rows-1">
      <figure className="flex min-h-0 min-w-0 flex-col gap-2">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg bg-neutral-100">
          <Image key={c.src} src={c.src} alt={c.name} fill sizes="(orientation: landscape) 66vw, 92vw" className="object-contain" />
          <button type="button" onClick={() => step(-1)} aria-label="Previous character" className={`${arrow} left-2`}>
            ‹
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next character" className={`${arrow} right-2`}>
            ›
          </button>
        </div>
        <figcaption className="shrink-0">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-graff truncate text-[clamp(0.9rem,1.6vw,1.25rem)] font-bold uppercase leading-tight text-neutral-900">{c.name}</span>
            <span className={`${META} shrink-0 tabular-nums text-neutral-500`}>
              {pad(at + 1)} / {pad(n)}
            </span>
          </span>
          {NOTES[c.name] && <span className="font-helv mt-0.5 block truncate text-xs text-neutral-600 [@media(max-height:31.25rem)]:hidden">{NOTES[c.name]}</span>}
        </figcaption>
      </figure>
      {/* The picks — all 28, scrolled in their own box: seven across under
          the picture on a tall screen, four across beside it on a wide one. */}
      <ul className="grid h-[min(8.5rem,20svh)] auto-rows-[3.9rem] grid-cols-7 gap-1.5 overflow-y-auto overscroll-contain landscape:h-full landscape:auto-rows-[5.5rem] landscape:grid-cols-4 [@media(max-height:31.25rem)]:landscape:auto-rows-[3.4rem]">
        {CHARACTERS.map((k, i) => (
          <li key={k.src} className="min-h-0 min-w-0">
            <button
              type="button"
              onClick={() => setAt(i)}
              aria-label={k.name}
              aria-current={i === at}
              className={`relative block h-full w-full overflow-hidden rounded-md bg-neutral-100 outline-none transition focus-visible:ring-2 focus-visible:ring-neutral-900/50 ${
                i === at ? "ring-2 ring-[#e3262b]" : "opacity-70 ring-1 ring-neutral-200 hover:opacity-100"
              }`}
            >
              <Image src={k.thumb} alt="" fill sizes="8vw" className="object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AiCreations() {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="relative min-h-0 flex-1">
        <Image
          src={SHEET.src}
          alt="Himchhaya — the EXMANGA character concept sheet: face, neural spine, utility belt, tail system, katana and handgun"
          fill
          sizes="(orientation: landscape) 60vw, 92vw"
          className="object-contain"
        />
      </div>
      <p className="font-helv shrink-0 text-center text-xs text-neutral-500">
        EXMANGA — Character Concept 01, made with AI. More creations are on their way.
      </p>
    </div>
  );
}

/** Each species' lead sheet, in the order the archive gives them. */
const LEADS = CHARACTERS.filter((c) => "lead" in c && c.lead);
/** How long each sheet holds. */
const SHEET_MS = 7000;

/** One sheet of the cycle: the full height of its box, its left half in
 *  view (the box is half the sheet's width; the picture twice the box's). */
function SheetLayer({ sheet, shown, top, load, reduceMotion }: { sheet: (typeof LEADS)[number]; shown: boolean; top: boolean; load: boolean; reduceMotion: boolean }) {
  const ref = usePixelPresence<HTMLDivElement>(shown, { cell: 14, duration: 0.9, reduceMotion });
  return (
    <div ref={ref} aria-hidden={!top} className={`absolute inset-0 overflow-hidden ${shown ? "" : "invisible"}`} style={{ zIndex: top ? 2 : 1 }}>
      {load && (
        // eslint-disable-next-line @next/next/no-img-element -- half a sheet, placed by its own width
        <img src={sheet.src} alt={top ? `${sheet.name} — ${sheet.species}, character sheet` : ""} className="absolute left-0 top-0 h-full w-[200%] max-w-none object-cover object-left" />
      )}
    </div>
  );
}

export function SheetCycle({ live, reduceMotion }: { live: boolean; reduceMotion: boolean }) {
  const [{ cur, prev }, setTurn] = useState<{ cur: number; prev: number | null }>({ cur: 0, prev: null });
  useEffect(() => {
    if (!live || LEADS.length < 2) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setTurn((t) => ({ cur: (t.cur + 1) % LEADS.length, prev: t.cur }));
    }, SHEET_MS);
    return () => window.clearInterval(id);
  }, [live]);
  // Once the new one has come in over it, the last one goes.
  useEffect(() => {
    if (prev === null) return;
    const id = window.setTimeout(() => setTurn((t) => (t.prev === prev ? { ...t, prev: null } : t)), 1100);
    return () => window.clearTimeout(id);
  }, [prev]);
  const next = (cur + 1) % LEADS.length;
  const here = LEADS[cur];
  return (
    <>
      {LEADS.map((sh, i) => (
        <SheetLayer key={sh.src} sheet={sh} shown={i === cur || i === prev} top={i === cur} load={i === cur || i === prev || i === next} reduceMotion={reduceMotion} />
      ))}
      {/* Whose sheet it is. */}
      <p aria-live="polite" className="pointer-events-none absolute bottom-[calc(7svh+0.9rem)] left-3 z-[3] rounded-full bg-neutral-950/75 px-3 py-1.5 backdrop-blur-sm">
        <span className="font-graff block text-[0.72rem] font-bold uppercase leading-none tracking-[0.06em] text-white">{here.name}</span>
        <span className={`${META} mt-1 block text-white/60`}>
          {here.species} · {pad(cur + 1)} / {pad(LEADS.length)}
        </span>
      </p>
    </>
  );
}

export function ExtinctsSlide({ reduceMotion, live = true }: { reduceMotion: boolean; live?: boolean }) {
  const tall = useMediaQuery("(orientation: portrait)");
  const near = useContext(NearContext);
  const phone = useOnPhone();
  const [panel, setPanel] = useState<Panel>(null);
  const [reading, setReading] = useState<ExtinctsReport | null>(null);
  // The reader mounts on the first open, never in the static render.
  const [everRead, setEverRead] = useState(false);
  const close = () => setPanel(null);

  const buttons: [Exclude<Panel, null>, string][] = [
    ["story", "Story"],
    ["characters", "Characters"],
    ["ai", "AI Creations"],
  ];

  return (
    <section aria-label="The Extincts Project" data-side="creative" className="absolute inset-0 overflow-hidden" style={{ background: SKY }}>
      {/* The key art, from the strip's foot down, fading in from the sky
          above it; a shade under the words. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[calc(max(2vh,0.75rem)+var(--strip-h,3.75rem))] [mask-image:linear-gradient(to_bottom,transparent,black_2.5rem)]">
        {COUNCIL_FILM ? (
          <>
            <FilmScrub cut={COUNCIL} live={live} reduceMotion={reduceMotion} fit="cover" focus={tall ? { x: 0.3, y: 0.5 } : { x: 1, y: 0 }} />
            <p className="sr-only">The council of The Extincts Project on a snowy ridge above a city at war</p>
          </>
        ) : (
          KEY_ART &&
          near && (
            // eslint-disable-next-line @next/next/no-img-element -- the slide's ground, cropped to keep its title (wide) or its cast (tall)
            <img
              src={phone ? ART_SMALL : ART}
              srcSet={phone ? undefined : `${ART_SMALL} 960w, ${ART} 1672w`}
              sizes="100vw"
              alt="EXMANGA key art: the cast of The Extincts Project on a snowy ridge above a city at war"
              decoding="async"
              className="h-full w-full object-cover object-[40%_50%] landscape:object-[100%_0%]"
            />
          )
        )}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(3,8,20,0.55),transparent_32%),linear-gradient(to_top,rgba(3,8,20,0.88),rgba(3,8,20,0.4)_42%,transparent_62%)] landscape:bg-[radial-gradient(42%_62%_at_100%_80%,rgba(3,8,20,0.82),rgba(3,8,20,0.5)_55%,transparent)]" />

      {/* Wide: the reports over the buttons, a column on the right, clear of
          the art's title. Tall: the title at the top, the art's cast between,
          the reports and the buttons at the foot. */}
      <div
        className={`slide-frame phone-top absolute inset-0 grid gap-3 phone-up:gap-2.5 phone-side:!pb-[calc(7svh+0.75rem)] ${
          POSTER
            ? "[grid-template-areas:'p'_'m'_'r'_'b'] grid-rows-[minmax(0,1fr)_auto_auto_auto] portrait:[container-type:inline-size] landscape:[grid-template-areas:'p_r'_'p_b']"
            : `[grid-template-areas:'t'_'.'_'r'_'b'] grid-rows-[auto_minmax(0,1fr)_auto_auto] ${KEY_ART ? "landscape:!pt-[calc(max(2vh,0.75rem)+var(--strip-h,3.75rem)+max((100svh-max(2vh,0.75rem)-var(--strip-h,3.75rem))*0.095,5.35vw)+0.75rem)] landscape:[grid-template-areas:'._r'_'._b']" : "landscape:[grid-template-areas:'t_r'_'._b']"}`
        } grid-cols-[minmax(0,1fr)] landscape:grid-cols-[minmax(0,1fr)_minmax(15rem,30%)] landscape:grid-rows-[minmax(0,1fr)_auto] landscape:gap-y-4 [@media(max-height:31.25rem)]:landscape:grid-cols-[minmax(0,1fr)_minmax(15rem,46%)] [@media(max-height:31.25rem)]:landscape:gap-y-2`}
      >
        {/* The poster, whole, as large as its cell allows (a container
            query), in the middle of it. */}
        {POSTER && (
          <div className="pointer-events-none grid min-h-0 min-w-0 place-items-center [container-type:size] [grid-area:p] phone-up:mr-14 phone-up:justify-items-start">
            <div
              className="relative overflow-hidden rounded-[clamp(0.5rem,1vw,0.9rem)] bg-[rgb(10,39,78)] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/15 phone-up:ml-[max(0px,min((100cqw+3.5rem-var(--pw))/2,100cqw-var(--pw)))]"
              // Held upright on a phone: centred on the screen, or as far left as
              // keeps it clear of the sections button beside it.
              style={{ aspectRatio: `1 / ${POSTER_RATIO}`, height: `min(100cqh, ${POSTER_RATIO} * 100cqw)`, "--pw": `min(100cqw, 100cqh / ${POSTER_RATIO})` } as React.CSSProperties}
            >
              {near && (
                // eslint-disable-next-line @next/next/no-img-element -- whole, at its own shape; a phone gets the small copy
                <img
                  src={phone ? POSTER_SMALL : POSTER}
                  srcSet={phone ? undefined : `${POSTER_SMALL} 640w, ${POSTER} 1024w`}
                  sizes="(orientation: portrait) 80vw, 36vw"
                  alt="The Extincts — Countdown to Apocalypse, the film's poster: a snow leopard warrior with two bloodied blades crouched on a speeding Delhi Metro train, India Gate behind it at sunset"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        )}

        {/* The title — the art carries its own on a wide screen, when it is
            shown (KEY_ART), and the poster on every screen (POSTER); without
            either, the title stands on every screen. */}
        <div className={`[grid-area:t] ${POSTER ? "sr-only" : KEY_ART ? "landscape:sr-only" : ""}`}>
          <p className={`${META} text-white/60 [@media(max-height:31.25rem)]:hidden`}>AI Design · {placeOnSide("the-extincts-project")}</p>
          <h2 className="font-graff mt-1.5 text-[clamp(1.5rem,3.4vw,3.2rem)] font-bold uppercase leading-[0.92] text-white [@media(max-height:31.25rem)]:mt-0 [@media(max-height:31.25rem)]:text-[1.15rem]">
            The <span style={{ color: RED }}>Extincts</span> Project
          </h2>
          <p className="font-helv mt-1.5 text-[0.8rem] leading-snug text-white/75 [@media(max-height:31.25rem)]:hidden">
            An ongoing personal series on what we&apos;ve lost.
          </p>
        </div>

        {/* The slide's message: over the reports on a wide screen, at the top of
            their column; under the poster on a tall one; beside the poster, on
            its left, on a phone held sideways (the reports fill the column). */}
        <SlideMessage
          id="the-extincts-project"
          light
          accentColor={RED_ON_DARK}
          size="text-[clamp(1.35rem,2.1vw,2.2rem)] phone-side:w-[9.5rem] phone-side:text-[1.35rem] phone-side:[&>span]:whitespace-normal"
          className="pointer-events-none relative z-[1] phone-side:[text-wrap:wrap] [grid-area:m] portrait:text-center landscape:self-start landscape:justify-self-end landscape:text-right landscape:[grid-area:r] phone-side:!justify-self-start phone-side:!text-left phone-side:![grid-area:p]"
        />

        {/* The three buttons, under the reports — stacked on the right on a
            wide screen; on a tall one, or a short one (a phone on its side,
            a size down), in a row to the right. */}
        <div className="flex min-h-0 flex-row flex-wrap items-center justify-end gap-2 [grid-area:b] phone-up:justify-between phone-up:gap-1 phone-up:[&_span.h-11]:px-[clamp(0.45rem,2.6vw,0.85rem)] phone-up:[&_span.h-11>span]:gap-1 phone-up:[&_span.h-11>span]:text-[0.76rem] landscape:flex-col landscape:items-end landscape:gap-2.5 [@media(max-height:31.25rem)]:landscape:flex-row [@media(max-height:31.25rem)]:gap-1.5 [@media(max-height:31.25rem)]:[&_span.h-11]:h-8">
          {buttons.map(([id, label], i) => (
            <PixelButton key={id} side="creative" onClick={() => setPanel(id)} ariaHaspopup="dialog">
              <span className="tabular-nums opacity-60">{i + 1}.</span> {label}
            </PixelButton>
          ))}
        </div>

        {/* The three reports — one height for all, by their own shapes, as
            large as the cell allows (a container query) — standing on the
            buttons, so the two read as one. */}
        <ul
          className={`flex min-h-0 items-end justify-end gap-3 [--labels:2.6rem] phone-up:justify-between phone-up:[--labels:3.9rem] phone-side:[--labels:3.9rem] [container-type:size] [grid-area:r] ${POSTER ? "portrait:h-[min(24svh,15rem,calc((100cqw-2.25rem)/var(--covers-wide)+var(--labels)))]" : "portrait:h-[min(24svh,15rem)]"} sm:gap-4 [@media(max-height:31.25rem)]:[--labels:0rem]`}
          // Held upright under the poster, no taller than the covers need — the
          // three fill the width before the height, and the room they left over
          // is the poster's since 2026-12-02 (the frame is the container).
          style={{ "--covers-wide": COVERS_WIDE.toFixed(3) } as React.CSSProperties}
        >
          {EXTINCTS_REPORTS.map((r, i) => {
            const cover = (EXTINCTS_REPORT_PAGES[r.id] ?? [])[0];
            if (!cover) return null;
            return (
              <li key={r.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setEverRead(true);
                    setReading(r);
                  }}
                  className="group flex flex-col items-center gap-1.5 outline-none"
                  aria-label={`Read report ${i + 1}: ${r.title}`}
                >
                  <span
                    className="relative block overflow-hidden rounded-md shadow-[0_14px_30px_-10px_rgba(0,0,0,0.8)] ring-1 ring-white/25 transition-transform duration-300 group-hover:-translate-y-1 group-focus-visible:ring-2 group-focus-visible:ring-white/70"
                    style={{
                      aspectRatio: `${cover.w} / ${cover.h}`,
                      // The three side by side fill the width, or the height
                      // less the labels, whichever runs out first.
                      height: `min(calc(100cqh - var(--labels)), calc((100cqw - 2.25rem) / ${COVERS_WIDE.toFixed(3)}))`,
                    }}
                  >
                    <Image src={cover.src} alt={`${r.title} — report cover`} fill sizes="22vw" className="object-cover" />
                  </span>
                  {/* No wider than its cover: the width is the cover's, the words fit it.
                      On a short screen (a phone on its side) the covers are too
                      small for words; the button still names its report. */}
                  <span className="block w-0 min-w-full text-center [@media(max-height:31.25rem)]:hidden">
                    {/* One line, centred under its cover even where the cover is the
                        narrower (a small phone, 2026-12-02): it wrapped there. */}
                    <span className={`${META} flex justify-center whitespace-nowrap phone-side:!tracking-[0.02em]`} style={{ color: RED_ON_DARK }}>
                      Report {pad(i + 1)}
                    </span>
                    <span className="font-graff block truncate text-[0.72rem] font-bold leading-tight text-white sm:text-[0.82rem] phone-up:-mx-2 phone-up:line-clamp-2 phone-up:h-[2.5em] phone-up:whitespace-normal phone-up:text-[0.75rem] phone-side:-mx-2 phone-side:line-clamp-2 phone-side:h-[2.5em] phone-side:whitespace-normal phone-side:text-[0.72rem]">
                      {r.title}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

      </div>

      {/* (The sheets in turn — SheetCycle — stood at the right edge here
          until the key art took the slide, 2026-10-17.) */}

      {/* The way into the whole project, bottom left. */}
      <div className="slide-corner-left absolute z-10 phone-side:[&_span.h-11]:px-3">
        <PixelButton side="creative" href="/extincts">
          View Full Project <span aria-hidden>↗</span>
        </PixelButton>
      </div>

      <SlidePanel open={panel === "story"} onClose={close} side="creative" eyebrow="The Extincts Project · 1" title="Story" reduceMotion={reduceMotion}>
        <Stories />
      </SlidePanel>
      <SlidePanel open={panel === "characters"} onClose={close} side="creative" eyebrow="The Extincts Project · 2" title="Characters" reduceMotion={reduceMotion}>
        <Characters open={panel === "characters"} />
      </SlidePanel>
      <SlidePanel open={panel === "ai"} onClose={close} side="creative" eyebrow="The Extincts Project · 3" title="AI Creations" reduceMotion={reduceMotion}>
        <AiCreations />
      </SlidePanel>

      {everRead && <ExtinctsReader report={reading} onClose={() => setReading(null)} />}
    </section>
  );
}
