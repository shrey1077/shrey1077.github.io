"use client";

/**
 * PageGuide — the page explained, as it opens, on a phone or a tablet (owner,
 * 2026-12-25: "have a page explainer in beginning as an overlay with dotted
 * twisted arrows, handwritten font, closed by a cross option on middle top
 * right"). It took the place of the suggestion to turn the phone sideways
 * (PortraitHint, unlinked the same day).
 *
 * A dark sheet over the first slide with the things it speaks of left clear —
 * the two buttons, the photo, "Scroll", the band — and beside each a note in
 * Caveat, the site's handwriting (already loaded by the layout), with a dotted
 * arrow that loops once on its way there.
 *
 *   · Everything is placed from the things themselves (`data-guide`, measured
 *     on the page), so it holds on every screen, and again as the phone turns.
 *   · It is not a trap: only the cross takes a finger. The rest goes through
 *     to the page — the photo can be dragged, a button pressed, the page
 *     swiped — and the guide goes as soon as a button is pressed or the page
 *     has left the first slide. Escape closes it too.
 *   · Once a visit (sessionStorage).
 *   · Reduced motion: it stands complete at once; nothing draws itself in.
 *
 * ON: which screens have it. For computers too, make it "all".
 */

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/constants/motion";

const ON = "(pointer: coarse)";
const KEY = "page-guide-seen";
/** After the photo has settled in. */
const DELAY_MS = 1600;

const NOTES = {
  about: "who I am",
  resume: "my resume",
  photo: "drag me sideways",
  // A phone on its side: the photo is whole on the screen, nothing to drag.
  me: "that's me",
  scroll: "swipe up for the next slide",
  band: "on the next slides, tap here to jump to a project",
} as const;
type Id = keyof typeof NOTES;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Pt {
  x: number;
  y: number;
}
interface Note {
  id: Id;
  /** The words' box: its anchor, width and side. */
  x: number;
  y: number;
  w: number;
  align: "left" | "right" | "center";
  from: Pt;
  to: Pt;
  /** Which way the arrow bows and loops. */
  turn: 1 | -1;
}
interface Plan {
  w: number;
  h: number;
  unit: number;
  holes: { box: Box; r: number }[];
  notes: Note[];
  cross: Pt;
}

const seen = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
const remember = () => {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* storage blocked: it opens again next load, nothing worse */
  }
};

const boxOf = (sel: string): Box | null => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width && r.height ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
};

/** Where everything goes, off the page as it stands. */
function measure(): Plan | null {
  const about = boxOf('[data-guide="about"]');
  const resume = boxOf('[data-guide="resume"]');
  const photo = boxOf('[data-guide="photo"]');
  const scroll = boxOf('[data-guide="scroll"]');
  const band = boxOf('nav[aria-label="The two sides"]');
  if (!about || !resume || !photo || !scroll || !band) return null;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const sideways = w > h;
  // One unit of the handwriting: a phone's is 1; a tablet's, and the laptop
  // layout a sideways phone is drawn in, larger.
  const unit = sideways ? Math.min(1.5, Math.max(1.15, h / 420)) : Math.min(1.5, Math.max(0.86, w / 390));
  const pad = 5 * unit;
  const grow = (b: Box): Box => ({ x: b.x - pad, y: b.y - pad, w: b.w + 2 * pad, h: b.h + 2 * pad });
  const holes = [
    { box: grow(about), r: 999 },
    { box: grow(resume), r: 999 },
    { box: { x: photo.x - 2, y: photo.y - 2, w: photo.w + 4, h: photo.h + 4 }, r: 9999 },
    { box: grow(scroll), r: 14 * unit },
    { box: { x: 0, y: band.y, w, h: band.h + 2 }, r: 0 },
  ];
  const size = 48;
  const under = Math.max(about.y + about.h, resume.y + resume.h);
  const cross = { x: w - 16 - size / 2, y: under + 14 * unit + size / 2 };
  const notes: Note[] = [];
  const mid = (b: Box) => b.x + b.w / 2;
  if (sideways) {
    const left = photo.x + photo.w + 26 * unit;
    // Beside the photo where it comes down to the band (a phone); under it, at
    // the left, where it doesn't (a tablet).
    const low = band.y - (photo.y + photo.h) > 130 * unit ? w * 0.08 : left - 24 * unit;
    notes.push(
      { id: "about", x: about.x, y: under + 44 * unit, w: 100 * unit, align: "left", from: { x: about.x + 30 * unit, y: under + 44 * unit }, to: { x: mid(about) - 8 * unit, y: under + 8 * unit }, turn: 1 },
      { id: "resume", x: resume.x - 60 * unit, y: under + 44 * unit, w: 100 * unit, align: "left", from: { x: resume.x + 0 * unit, y: under + 44 * unit }, to: { x: resume.x + resume.w * 0.4, y: under + 8 * unit }, turn: 1 },
      { id: "me", x: left + 34 * unit, y: h * 0.33, w: 130 * unit, align: "left", from: { x: left + 30 * unit, y: h * 0.33 + 14 * unit }, to: { x: photo.x + photo.w - 4 * unit, y: photo.y + photo.h * 0.42 }, turn: -1 },
      { id: "scroll", x: Math.min(mid(scroll) - 150 * unit, w - 312 * unit), y: scroll.y - 74 * unit, w: 300 * unit, align: "center", from: { x: mid(scroll) + 6 * unit, y: scroll.y - 50 * unit }, to: { x: mid(scroll), y: scroll.y - 6 * unit }, turn: -1 },
      { id: "band", x: low, y: band.y - 92 * unit, w: 220 * unit, align: "left", from: { x: low + 64 * unit, y: band.y - 40 * unit }, to: { x: low + 44 * unit, y: band.y - 5 * unit }, turn: 1 },
    );
  } else {
    const foot = photo.y + photo.h;
    const room = band.y - foot;
    notes.push(
      { id: "about", x: 22 * unit, y: under + 42 * unit, w: 100 * unit, align: "left", from: { x: 50 * unit, y: under + 42 * unit }, to: { x: mid(about), y: under + 8 * unit }, turn: 1 },
      { id: "resume", x: cross.x - size / 2 - 112 * unit, y: under + 38 * unit, w: 96 * unit, align: "center", from: { x: cross.x - size / 2 - 60 * unit, y: under + 38 * unit }, to: { x: resume.x + resume.w * 0.42, y: under + 8 * unit }, turn: -1 },
      { id: "photo", x: 18 * unit, y: foot + room * 0.1, w: 150 * unit, align: "left", from: { x: 176 * unit, y: foot + room * 0.1 + 14 * unit }, to: { x: w * 0.6, y: foot + 5 * unit }, turn: -1 },
      { id: "scroll", x: w - 16 - 132 * unit, y: foot + room * 0.2 - 11 * unit, w: 132 * unit, align: "right", from: { x: mid(scroll) - 6 * unit, y: foot + room * 0.2 + 43 * unit }, to: { x: mid(scroll), y: scroll.y - 7 * unit }, turn: -1 },
      { id: "band", x: 18 * unit, y: foot + room * 0.44, w: 256 * unit, align: "left", from: { x: 74 * unit, y: foot + room * 0.44 + 52 * unit }, to: { x: 58 * unit, y: band.y - 5 * unit }, turn: 1 },
    );
  }
  return { w, h, unit, holes, notes, cross };
}

const box = (b: Box, r: number) => {
  const k = Math.min(r, b.w / 2, b.h / 2);
  const kx = r === 9999 ? b.w / 2 : k;
  const ky = r === 9999 ? b.h / 2 : k;
  return `M${b.x + kx} ${b.y}H${b.x + b.w - kx}A${kx} ${ky} 0 0 1 ${b.x + b.w} ${b.y + ky}V${b.y + b.h - ky}A${kx} ${ky} 0 0 1 ${b.x + b.w - kx} ${b.y + b.h}H${b.x + kx}A${kx} ${ky} 0 0 1 ${b.x} ${b.y + b.h - ky}V${b.y + ky}A${kx} ${ky} 0 0 1 ${b.x + kx} ${b.y}Z`;
};

/** An arrow's way there: a bow, with one loop in the middle of it; and its
 *  head, two strokes. */
function curl({ from, to, turn }: Note, unit: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const L = Math.hypot(dx, dy) || 1;
  const d = { x: dx / L, y: dy / L };
  const n = { x: -d.y * turn, y: d.x * turn };
  const r = Math.min(13 * unit, Math.max(6.5 * unit, L * 0.14));
  const bow = L * 0.16;
  const at = (t: number): Pt => {
    const k = Math.min(1, Math.max(0, (t - 0.2) / 0.5));
    const a = k * k * (3 - 2 * k) * Math.PI * 2;
    const along = t * L + r * Math.sin(a);
    const off = bow * Math.sin(Math.PI * t) + r * (1 - Math.cos(a));
    return { x: from.x + d.x * along + n.x * off, y: from.y + d.y * along + n.y * off };
  };
  const pts = Array.from({ length: 57 }, (_, i) => at(i / 56));
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
  const back = at(0.9);
  const ang = Math.atan2(to.y - back.y, to.x - back.x);
  const barb = (s: number) => `M${to.x.toFixed(1)} ${to.y.toFixed(1)}L${(to.x - 9 * unit * Math.cos(ang + s)).toFixed(1)} ${(to.y - 9 * unit * Math.sin(ang + s)).toFixed(1)}`;
  return { line, head: barb(0.55) + barb(-0.55) };
}

export function PageGuide() {
  const reduceMotion = useReducedMotion() ?? false;
  const [plan, setPlan] = useState<Plan | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => {
    remember();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (seen() || !window.matchMedia(ON).matches) return;
    // On the first slide only: a page reloaded further down goes without.
    const start = window.setTimeout(() => {
      if (window.scrollY > window.innerHeight * 0.2) return;
      const p = measure();
      if (!p) return;
      setPlan(p);
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(start);
  }, []);

  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const again = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = measure();
        if (p) setPlan(p);
      });
    };
    // The stage lays itself out anew after a turn: look once more, later.
    let late = 0;
    const onResize = () => {
      again();
      window.clearTimeout(late);
      late = window.setTimeout(again, 500);
    };
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a, button")) close();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    document.fonts?.ready.then(again);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(late);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && plan && (
        <motion.div
          key="guide"
          data-page-guide
          role="dialog"
          aria-modal="false"
          aria-label="How this page works"
          className="hand-note pointer-events-none fixed inset-0 text-white"
          style={{ zIndex: 60 }}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        >
          <svg aria-hidden width={plan.w} height={plan.h} viewBox={`0 0 ${plan.w} ${plan.h}`} className="absolute inset-0">
            <path fillRule="evenodd" fill="rgba(8,8,10,0.93)" d={`M0 0H${plan.w}V${plan.h}H0Z${plan.holes.map((o) => box(o.box, o.r)).join("")}`} />
            {plan.notes.map((note, i) => {
              const { line, head } = curl(note, plan.unit);
              const delay = 0.35 + i * 0.22;
              return (
                <g key={note.id} fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
                  {/* The dots, uncovered along the way by a mask that draws. */}
                  <mask id={`guide-${note.id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={plan.w} height={plan.h}>
                    <path d={line} pathLength={1} strokeWidth={8 * plan.unit} className="guide-draw" style={{ animationDelay: `${delay}s` }} />
                  </mask>
                  <path d={line} mask={`url(#guide-${note.id})`} strokeWidth={2.3 * plan.unit} strokeDasharray={`0.1 ${5.4 * plan.unit}`} />
                  <path d={head} pathLength={1} strokeWidth={2.3 * plan.unit} className="guide-draw" style={{ animationDelay: `${delay + 0.7}s` }} />
                </g>
              );
            })}
          </svg>
          {plan.notes.map((note) => (
            <p
              key={note.id}
              data-guide-note={note.id}
              className="absolute font-bold leading-[0.98]"
              style={{ left: note.x, top: note.y, width: note.w, textAlign: note.align, fontSize: 25 * plan.unit }}
            >
              {NOTES[note.id]}
            </p>
          ))}
          <button
            type="button"
            onClick={close}
            aria-label="Close the guide"
            className="pointer-events-auto absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-neutral-950 outline-none transition-colors hover:bg-white hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
            style={{ left: plan.cross.x, top: plan.cross.y }}
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M5 5.5C9.5 9.6 14 14.4 19 19M18.6 5C14.6 9 9.4 14.6 5.2 18.8" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
