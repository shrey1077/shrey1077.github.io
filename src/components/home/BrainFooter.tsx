"use client";

/**
 * BrainFooter — the full-width row along the foot of the brain slide, just
 * above the band (owner, 2026-10-15: "below brain artwork, remove sections,
 * and include the My Stack logos and info at bottom (full width) … replaced
 * in 10 seconds with the education and chess and all that group of info, and
 * remove it from the black band").
 *
 * AT A GLANCE stands on top, always (2026-10-16; owner: "I want facts (with
 * icons) about me like 14+ years Experience. Worked with 50+ Brands
 * (developed 7+). Upskilled: AI film Making (click to view certificate,
 * display in popup) add my certificate, AI agents and products", then "will
 * always be visible just below brain artwork, and above My stack and other
 * elements") — the years, the brands, and the two new skills: the
 * certificate opens over the page (CertificateDialog; on the first slide
 * instead from 2026-10-22 to 2026-10-26). Since 2026-10-19
 * (owner: "put education in at a glance section 3rd point, move 3 to 4, and
 * move 4 ie AI agents to off the clock section"): the years, the brands, the
 * degrees — one line, the widest column — and AI film making. Under it, two
 * faces take turns every TURN_MS, each arriving in
 * squares (usePixelPresence) as the other leaves:
 *   · MY STACK — the tools behind the work, each mark with its name and what
 *     it is (MyStack's own TOOLS and lines; the pop-up it was is gone);
 *   · LIFE & LEARNING — AI Agents & Products (which flies to AI Projects),
 *     Chess, Part-time, Hobbies, the words of the last two turning over in
 *     place (AboutFacts, HobbiesRotator), as they did in the band's corners
 *     until now. Renamed from "Off the clock" on 2026-10-19 (owner: "rename
 *     off the clock to something more appropriate") — the agents are work as
 *     much as play. (Education stood among them on 2026-10-15, then under the
 *     orb on the first slide until 2026-10-19; it is in the glance now.)
 * The section pins that stood here (BrainPins, and their wires, BrainTraces)
 * are unlinked; the band below is the way into either side now.
 *
 * Graphite on the slide's light ground. It fits any screen: on a phone the
 * tools lose their lines and stand in two rows, the glance in a 2 × 2.
 * Reduced motion: the faces still take turns, without the squares.
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RoomImage as Image } from "@/components/home/nearness";
import { usePixelPresence } from "@/components/home/pixelReveal";
import { CertificateDialog } from "@/components/home/CertificateDialog";
import { GROUPS, ROLE } from "@/components/home/MyStack";
import { AgentMark, BrandsMark, EducationMark, ExperienceMark, FilmMark, PartTimeMark } from "@/components/home/HomeMarks";
import { CHESS_RATING, PART_TIME, WORD_MS } from "@/components/home/AboutFacts";
import { CYCLE_MS, HOBBIES } from "@/components/home/HobbiesRotator";
import { TOOLS, type Tool } from "@/constants/tools";
import { EASE_OUT } from "@/constants/motion";
import { typeVoiceClass } from "@/constants/typography";

/** How long each face holds, ms. */
const TURN_MS = 10000;

/** The degrees, each with its field written out — the field light, in
 *  brackets, the two on one line with a bar between (owner, 2026-10-17 and
 *  2026-10-18, when it stood on the first slide). */
const EDUCATION_FULL = [
  ["B.Tech.", "Information Technology"],
  ["M.Des.", "Visual Communication"],
] as const;

const META = `${typeVoiceClass("logic", "meta")} text-[0.62rem] tracking-[0.22em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em] text-neutral-500`;

/** The tools in MyStack's order: design, generate, think & build, capture. */
const ORDERED: Tool[] = GROUPS.flatMap((g) => g.ids)
  .map((id) => TOOLS.find((t) => t.id === id))
  .filter((t): t is Tool => !!t);

/** Nine across on a computer, each tool's name and use UNDER its mark, as a
 *  phone held sideways has them (2026-12-29): beside it, the names were cut to
 *  "Adobe Crea…", at 1024 to "Ado…". On a tablet, beside it, in two lines
 *  where they need them. HeroStage fits the brain over whatever this takes. */
function StackRow() {
  return (
    <div className="flex h-full flex-col justify-end gap-2">
      <p className={META}>My Stack</p>
      <ul className="grid grid-cols-5 gap-x-3 gap-y-2.5 short-phone:gap-y-1 lg:grid-cols-9 lg:gap-x-4 xl:flex xl:justify-between [@media(max-height:31.25rem)]:grid-cols-9 phone-side:!grid">
        {ORDERED.map((t) => {
          const h = Math.round(24 * (t.scale ?? 1));
          return (
            <li key={t.id} className="flex min-w-0 items-center gap-2.5 lg:flex-col lg:items-start lg:gap-0.5 xl:whitespace-nowrap phone-side:!whitespace-normal phone-side:flex-col phone-side:!items-center phone-side:!gap-0">
              <span className="grid h-8 w-10 shrink-0 place-items-center short-phone:h-7 lg:h-7 lg:w-auto xl:h-6 phone-side:!h-8 phone-side:!w-10">
                <Image src={t.src} alt="" width={Math.round(h * t.aspect)} height={h} style={{ height: h, width: "auto" }} />
              </span>
              <span className="min-w-0 max-sm:hidden [@media(max-height:31.25rem)]:hidden">
                <span className="block text-[0.78rem] leading-tight text-neutral-900 phone-side:text-center phone-side:text-[0.7rem]">{t.name}</span>
                <span className="block text-balance text-[0.68rem] tall-screen:text-[0.75rem] leading-snug text-neutral-500 [@media(max-height:40rem)]:hidden">
                  {ROLE[t.id]}
                </span>
              </span>
              <span className="sr-only sm:hidden">{t.name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A word that changes in place — the facts' small rise. */
function Turning({ items, ms }: { items: { label: string; mark?: React.ReactNode }[]; ms: number }) {
  const reduceMotion = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setI((v) => v + 1), ms);
    return () => window.clearInterval(id);
  }, [ms, reduceMotion]);
  const item = items[i % items.length];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={item.label}
        initial={reduceMotion ? false : { opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className="flex min-w-0 items-center gap-[0.4em]"
      >
        {item.mark && <span className="flex shrink-0 [&_svg]:size-[1.15em]">{item.mark}</span>}
        <span className="truncate">{item.label}</span>
      </motion.span>
    </AnimatePresence>
  );
}

const MARK = "flex shrink-0 [&_svg]:size-[1.15em] [&_svg]:text-neutral-900";

/** A small action inside a fact — an ink-outlined pill, filled on hover. */
const CHIP =
  "pointer-events-auto inline-flex items-center gap-1 rounded-full border border-neutral-900/80 px-2 py-[0.22rem] font-graff text-[0.62rem] uppercase leading-none tracking-[0.16em] tall-screen:relative tall-screen:py-[0.3rem] tall-screen:text-[clamp(0.62rem,3.1vw,0.72rem)] tall-screen:tracking-[0.02em] tall-screen:after:absolute tall-screen:after:-inset-x-1 tall-screen:after:-inset-y-3 tall-screen:after:content-[''] phone-side:text-[0.75rem] phone-side:tracking-[0.06em] text-neutral-900 outline-none transition-colors hover:bg-neutral-950 hover:text-white focus-visible:bg-neutral-950 focus-visible:text-white";

/** THE GLANCE IN TWO SIDES (owner, 2026-11-17: "on second page, both views,
 *  arrange the "50 + brands" element and Ai film making element on the right
 *  side (text also aligned right)"): the years and the degrees on the left,
 *  the brands and the film making on the right, set flush right.
 *    · A phone: two columns — years | brands, then degrees | film making; the
 *      degrees one under the other (one line across the row until then, the
 *      film making a row of its own under it — a row shorter now, which also
 *      helps the foot clear the brain on a short phone).
 *    · `lg` (and a short landscape screen): four across — years, degrees,
 *      brands, film making (it was years, brands, degrees, film making).
 *      ⚠ On `lg` the row is no longer at the foot since 2026-12-08 — see
 *      GlanceColumns; the row stands there below `lg` only. */
interface Fact {
  key: string;
  mark: React.ReactNode;
  heading: string;
  value: React.ReactNode;
  right?: boolean;
  order: string;
}

/** The four facts. `stacked`: the two degrees one under the other always
 *  (the columns under the code windows); otherwise as the row lays them. */
function glanceFacts(onCertificate: () => void, stacked = false): Fact[] {
  const degreeLine = stacked ? "block" : "block lg:inline [@media(max-height:31.25rem)]:inline";
  const degreeBar = stacked ? "hidden" : "hidden lg:inline [@media(max-height:31.25rem)]:inline";
  return [
    { key: "years", mark: <ExperienceMark />, heading: "14+ Years", value: "of experience", order: "lg:order-1 [@media(max-height:31.25rem)]:order-1" },
    {
      key: "brands",
      mark: <BrandsMark />,
      heading: "50+ Brands",
      value: (
        <>
          worked with <span aria-hidden>·</span> <span className="font-bold text-neutral-900">7+</span> developed
        </>
      ),
      right: true,
      order: "lg:order-3 [@media(max-height:31.25rem)]:order-3",
    },
    {
      key: "education",
      mark: <EducationMark />,
      heading: "Education",
      // One line on `lg`, about 30.5em long; on a phone the two degrees one
      // under the other, each ~12.7em — the type size that kept the one line
      // to a phone's row keeps each to its half now.
      value: (
        <span className={`whitespace-nowrap ${stacked ? "text-[0.8rem]" : "text-[clamp(0.62rem,calc((100vw-2rem)/27.8),0.8rem)]"}`}>
          {EDUCATION_FULL.map(([degree, field], i) => (
            <span key={degree} className={degreeLine}>
              {i > 0 && (
                <span aria-hidden className={`type-light px-[0.55em] text-neutral-400 ${degreeBar}`}>
                  |
                </span>
              )}
              <span className="font-bold text-neutral-900">{degree}</span> <span className="type-light">({field})</span>
            </span>
          ))}
        </span>
      ),
      order: "lg:order-2 [@media(max-height:31.25rem)]:order-2",
    },
    {
      key: "film",
      mark: <FilmMark />,
      heading: "AI Film Making",
      value: (
        <>
          Upskilled <span aria-hidden>·</span>
          <button type="button" onClick={onCertificate} aria-haspopup="dialog" className={CHIP}>
            Certificate <span aria-hidden>↗</span>
          </button>
        </>
      ),
      right: true,
      order: "lg:order-4 [@media(max-height:31.25rem)]:order-4",
    },
  ];
}

/** One fact: its mark and heading, its value under; flush right on the right.
 *  `big`: the heading (and its mark) at TWICE the size — the columns under
 *  the code windows (owner, 2026-12-10: "i want the four headings to be of
 *  double the font size", then "keep b tech and mtech font size small. and
 *  further double the four headlines", then 2026-12-13, "bigger brain
 *  headings review: reduce by half"). The lines under them stay small.
 *  Full size from a screen ~875px tall; shorter, they ease down with the
 *  height (3svh), to the small size at the least, so a short laptop keeps
 *  room for the brain under them (HeroStage fits the brain under the
 *  columns). */
function FactItem({ f, className = "", big = false }: { f: Fact; className?: string; big?: boolean }) {
  return (
    <li className={`flex min-w-0 flex-col ${big ? "gap-1.5" : "gap-1"} ${className} ${f.right ? "items-end text-right" : ""}`}>
      <span className={`font-graff flex min-w-0 items-center gap-[0.45em] ${big ? "text-[clamp(0.82rem,3svh,1.64rem)]" : "text-[0.82rem]"} font-extrabold leading-none text-neutral-900 ${f.right ? "justify-end" : ""}`}>
        <span className={MARK}>{f.mark}</span>
        <span className="truncate">{f.heading}</span>
      </span>
      <span className={`font-graff flex min-w-0 items-center gap-[0.4em] whitespace-nowrap text-[0.8rem] leading-tight text-neutral-600 max-sm:text-[clamp(0.62rem,3.3vw,0.8rem)] ${f.right ? "justify-end" : ""}`}>
        {f.value}
      </span>
    </li>
  );
}

function GlanceRow({ onCertificate }: { onCertificate: () => void }) {
  const facts = glanceFacts(onCertificate);
  return (
    <div className="flex flex-col gap-2">
      <p className={`${META} [@media(max-height:31.25rem)]:hidden`}>At a glance</p>
      {/* The degrees take the widest column on `lg`. */}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:gap-x-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1.15fr)_minmax(0,1fr)] [@media(max-height:31.25rem)]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
        {facts.map((f) => (
          <FactItem key={f.key} f={f} className={f.order} />
        ))}
      </ul>
    </div>
  );
}

/** Where the code windows end (HeroStage: `top-5`, drawn at half size): the
 *  window full — its title and nine lines (CodeStream: 0.6rem and 0.58rem
 *  type at 1.55, the title 0.375rem clear of them) — halved, under 1.25rem.
 *  Fixed, not measured, so the facts never jump as lines come and go. */
const CODE_FOOT = "(1.25rem + (0.6rem * 1.55 + 0.375rem + 9 * 0.58rem * 1.55) / 2)";

/** THE GLANCE UNDER THE CODE WINDOWS, on a computer (owner, 2026-12-08:
 *  "these elements i want shifted up just below our code boxes on either
 *  sides"): where the code windows show (`lg`), the years and the degrees
 *  stand in a column under the left one, from its left edge, and the brands
 *  and the film making under the right one, flush with its right edge — the
 *  degrees one under the other. The label stays over the left column; the
 *  right one starts level with it. Below `lg` there are no windows, and the
 *  glance stays at the foot (GlanceRow). */
function GlanceColumns({ onCertificate, onBottom }: { onCertificate: () => void; onBottom?: (px: number) => void }) {
  const facts = glanceFacts(onCertificate, true);
  // Where the taller column ends, px from the slide's top (0 while hidden,
  // below `lg`): HeroStage keeps the brain under it since the headings went
  // to four times their size (2026-12-10; halved again 2026-12-13).
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const onBottomRef = useRef(onBottom);
  useEffect(() => {
    onBottomRef.current = onBottom;
  }, [onBottom]);
  useEffect(() => {
    const cols = [leftRef.current, rightRef.current].filter((c): c is HTMLDivElement => !!c);
    const report = () => onBottomRef.current?.(Math.max(0, ...cols.map((c) => (c.offsetHeight ? c.offsetTop + c.offsetHeight : 0))));
    const ro = new ResizeObserver(report);
    cols.forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, []);
  const column = (right: boolean) => (
    <div ref={right ? rightRef : leftRef} className={`absolute ${right ? "right-[8vw] items-end" : "left-[8vw]"} flex flex-col gap-2`} style={{ top: `calc(${CODE_FOOT} + 0.6rem)` }}>
      <p aria-hidden={right || undefined} className={`${META} ${right ? "invisible" : ""}`}>
        At a glance
      </p>
      {/* Kept close, so the column ends clear of the brain's doodles. */}
      <ul className={`flex flex-col gap-[clamp(0.5rem,1.1vh,0.7rem)] ${right ? "items-end" : ""}`}>
        {facts
          .filter((f) => !!f.right === right)
          .map((f) => (
            <FactItem key={f.key} f={f} big />
          ))}
      </ul>
    </div>
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden lg:block">
      {column(false)}
      {column(true)}
    </div>
  );
}

function FactsRow() {
  const facts: { key: string; heading: string; mark?: React.ReactNode; value: React.ReactNode }[] = [
    {
      key: "agents",
      heading: "AI Agents & Products",
      mark: <AgentMark />,
      value: (
        <>
          Upskilled <span aria-hidden>·</span>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("flythrough:go", { detail: { id: "ai-agents" } }))}
            className={CHIP}
          >
            See them <span aria-hidden>→</span>
          </button>
        </>
      ),
    },
    {
      key: "chess",
      heading: "Chess",
      value: (
        <>
          <span className="relative block size-[1.15em] shrink-0">
            <Image src="/content/icons/chess.png" alt="" fill sizes="24px" className="object-contain" />
          </span>
          <span className="font-bold text-neutral-900">{CHESS_RATING}</span>
          <span className="text-neutral-500">rapid</span>
        </>
      ),
    },
    {
      key: "parttime",
      heading: "Part-time",
      value: (
        <>
          <span className={MARK}>
            <PartTimeMark />
          </span>
          <Turning items={PART_TIME.map((label) => ({ label }))} ms={WORD_MS} />
        </>
      ),
    },
    { key: "hobbies", heading: "Hobbies", value: <Turning items={HOBBIES} ms={CYCLE_MS} /> },
  ];
  return (
    <div className="flex h-full flex-col justify-end gap-2">
      <p className={META}>Life &amp; Learning</p>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 short-phone:gap-y-1.5 lg:grid-cols-4 [@media(max-height:31.25rem)]:grid-cols-4">
        {facts.map((f) => (
          <li key={f.key} className="flex min-w-0 flex-col gap-1">
            <span className="font-graff flex items-center gap-[0.45em] text-[0.82rem] font-extrabold leading-none text-neutral-900">
              {f.mark && <span className={MARK}>{f.mark}</span>}
              {f.heading}
            </span>
            <span className="font-graff flex min-w-0 items-center gap-[0.4em] text-[0.8rem] leading-tight text-neutral-600">
              {f.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BrainFooter({
  active,
  onHeight,
  onGlance,
}: {
  active: boolean;
  /** Its height, px, as it changes (HeroStage places the brain by it). */
  onHeight?: (h: number) => void;
  /** On a computer, where the glance columns end, px from the top (HeroStage
   *  keeps the brain under them). */
  onGlance?: (bottom: number) => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  // Which face is up under the glance: the stack first, then life & learning.
  // It turns only while the brain slide is on screen, and holds while the
  // certificate is open.
  const [face, setFace] = useState<"stack" | "facts">("stack");
  const [certificate, setCertificate] = useState(false);
  useEffect(() => {
    if (!active || certificate) return;
    const id = window.setInterval(() => setFace((f) => (f === "stack" ? "facts" : "stack")), TURN_MS);
    return () => window.clearInterval(id);
  }, [active, certificate]);
  // Its whole height, published as --brain-foot on the page, so what stands
  // above it on a phone (LeftRightBrain's hint) clears it at any size — and,
  // since 2026-12-02, handed to HeroStage, which places the brain by it.
  const footRef = useRef<HTMLDivElement>(null);
  const onHeightRef = useRef(onHeight);
  useEffect(() => {
    onHeightRef.current = onHeight;
  }, [onHeight]);
  useEffect(() => {
    const el = footRef.current;
    if (!el) return;
    const root = document.documentElement;
    const ro = new ResizeObserver(() => {
      root.style.setProperty("--brain-foot", `${el.offsetHeight}px`);
      onHeightRef.current?.(el.offsetHeight);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--brain-foot");
    };
  }, []);
  const stackRef = usePixelPresence<HTMLDivElement>(face === "stack", { cell: 8, duration: 0.7, reduceMotion });
  const factsRef = usePixelPresence<HTMLDivElement>(face === "facts", { cell: 8, duration: 0.7, reduceMotion });

  return (
    <>
    {/* On a computer, the glance under the code windows (2026-12-08). */}
    <GlanceColumns onCertificate={() => setCertificate(true)} onBottom={onGlance} />
    <div ref={footRef} className="pointer-events-none absolute inset-x-0 bottom-[calc(7%+0.9rem)] z-20 px-4 short-phone:bottom-[calc(7%+0.45rem)] sm:px-8 lg:px-[5vw]">
      {/* At a glance — just under the brain, below `lg` (on a computer it
          stands under the code windows since 2026-12-08, GlanceColumns). */}
      {/* The line under the glance stands as far from the rows below as
          from the glance above (owner, 2026-10-26: "keep the current
          distance between line and text above it, equal to its distance
          from lower elements"). Roomier since 2026-12-02, when the brain
          went up to give the facts more space (HeroStage). */}
      <div className="mb-[clamp(0.6rem,2.4vh,1.4rem)] border-b border-neutral-900/10 pb-[clamp(0.6rem,2.4vh,1.4rem)] lg:hidden [@media(max-height:31.25rem)]:mb-1 [@media(max-height:31.25rem)]:pb-1 short-phone:mb-1.5 short-phone:pb-1.5">
        <GlanceRow onCertificate={() => setCertificate(true)} />
      </div>
      {/* The two faces in one grid cell: the cell is as tall as the taller
          (a box of fixed height stood here until 2026-10-26, some 3rem
          taller than either — the gap under the line). */}
      <div className="relative grid">
        <div ref={stackRef} className={`[grid-area:1/1] ${face === "stack" ? "" : "invisible"}`} aria-hidden={face !== "stack"}>
          <StackRow />
        </div>
        <div ref={factsRef} className={`[grid-area:1/1] ${face === "facts" ? "" : "invisible"}`} aria-hidden={face !== "facts"}>
          <FactsRow />
        </div>
      </div>
      <CertificateDialog open={certificate} onClose={() => setCertificate(false)} reduceMotion={reduceMotion} />
    </div>
    </>
  );
}
