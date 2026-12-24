"use client";

/**
 * TataTabs — the Tata IIS slide as tabs (owner, 2026-12-02: "I think our best
 * work Tata IIS is hidden inside main page, so lets shift that page back to
 * main slide in form of tabs, so the current page will be in tab Overview
 * after that each section (01-08) of the full project page will come as a
 * tab, switch between tabs automatically in 5 seconds if no movement of mouse
 * is there. switching animation will be pixel dissolve like we have
 * everywhere").
 *
 *   [Overview] [01 Institute] [02 Brand] … [08 Digital]          [Menu]
 *   ┌──────────────────────────────────────────────────────────────────┐
 *   │  Overview: the slide as it was (TataSlide's own).                 │
 *   │  01–08: the Tata page's own bands (InstituteBand, SystemBand …),  │
 *   │  rendered on the server, each in a panel that scrolls on its own  │
 *   │  — a wheel or a finger scrolls the band first, and the slide only │
 *   │  once it is at its end (Flythrough).                              │
 *   └──────────────────────────────────────────────────────────────────┘
 *
 * THE SWITCH: the panel coming turns in over the panel going, square by
 * square — the slides' own squares (pixelDissolve) and glass tiles
 * (veilTiles) — the corners first one time, the middle first the next
 * (`alternator`). It waits, a moment at most (READY_MAX_MS), for the new
 * band's code and its first pictures, so it never dissolves to a blank.
 *
 * ON ITS OWN: while the slide is on screen, the tabs move on every AUTO_MS
 * that nothing has moved — the pointer, the wheel, a key, a finger — round
 * from 08 to the Overview; a thin line under the tab fills as the time runs.
 * It holds while a picture is open (data-modal), the slides are moving, or
 * the page is in the background. Reduced motion: no switching on its own,
 * and a tab cuts rather than dissolves.
 *
 * Only the Overview is on the page from the start; a band is built when its
 * tab is opened and taken down when another is, and its walls' code comes
 * only then (lazyWalls). Off the slide — once the slides have come to rest
 * elsewhere — it goes back to the Overview.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, useMotionValue, useMotionValueEvent, type MotionValue } from "framer-motion";
import { RoomImage as Image } from "@/components/home/nearness";
import { CELL, alternator, clipFor, gridFor, type Turn } from "@/components/home/pixelDissolve";
import { paintTurn } from "@/components/home/veilTiles";
import { preloadTataWalls } from "@/components/client/tata/lazyWalls";
import { useHydrated } from "@/hooks/useHydrated";

/** One of the Tata page's bands, as a tab (app/page.tsx builds them). */
export interface TataSection {
  id: string;
  /** "01" … "08". */
  num: string;
  label: string;
  /** The band, rendered on the server. */
  node: React.ReactNode;
}

/** The time with nothing moving before the next tab comes in, ms. */
const AUTO_MS = 5000;
/** One switch's dissolve, s. */
const TAB_S = 1.2;
/** The longest a switch waits for the new band's code and first pictures. */
const READY_MAX_MS = 1400;
/** The Tata page's grid wash (TATA_GRID), behind every band as on that page. */
const GRID = "/content/clients/tata-iis/brand/grid-2026.webp";

const OVERVIEW = { id: "overview", num: "", label: "Overview" };

export function TataTabs({
  live,
  reduceMotion,
  moving,
  sections,
  accent = "#14279B",
  overview,
}: {
  live: boolean;
  reduceMotion: boolean;
  /** 1 while the slides are moving. */
  moving?: MotionValue<number>;
  sections: readonly TataSection[];
  /** The Tata page's accent (its brand theme). */
  accent?: string;
  /** The Overview — the slide as it was; `on` while it is showing. */
  overview: (on: boolean) => React.ReactNode;
}) {
  const tabs = [OVERVIEW, ...sections];
  // Reduced motion has no time bar — but only once the page has hydrated: the
  // server sends it, and a missing element broke hydration (useHydrated,
  // 2026-12-02). It never runs in that moment; its effects hold on reduceMotion.
  const hydrated = useHydrated();
  const barless = reduceMotion && hydrated;
  // The tab showing, and the one coming in over it (null between switches).
  const [cur, setCur] = useState(0);
  const [next, setNext] = useState<number | null>(null);
  const still = useMotionValue(0);
  const slides = moving ?? still;
  const [movingNow, setMovingNow] = useState(() => slides.get() > 0);
  const [nextTurn] = useState<() => Turn>(alternator);

  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const anim = useRef<{ stop: () => void } | null>(null);
  const curRef = useRef(0);
  const nextRef = useRef<number | null>(null);
  /** When anything last moved — the auto-advance counts from it. */
  const lastRef = useRef(0);

  useMotionValueEvent(slides, "change", (v) => setMovingNow(v > 0));

  // Off the slide, once the slides have come to rest: back to the Overview.
  if (!live && !movingNow && (cur !== 0 || next !== null)) {
    setCur(0);
    setNext(null);
  }
  useLayoutEffect(() => {
    curRef.current = cur;
    nextRef.current = next;
  }, [cur, next]);

  // ── The line under the tab: empty when anything moves, full as the next
  //    tab comes in.
  const restartBar = useCallback(() => {
    const bar = barRef.current;
    if (!bar) return;
    bar.style.transition = "none";
    bar.style.transform = "scaleX(0)";
    void bar.offsetWidth;
    bar.style.transition = `transform ${AUTO_MS}ms linear`;
    bar.style.transform = "scaleX(1)";
  }, []);

  /** Clears what a switch wrote straight onto the panels and the veil. */
  const clearSwitch = useCallback(() => {
    anim.current?.stop();
    anim.current = null;
    boxRef.current?.querySelectorAll<HTMLElement>(":scope > [data-panel]").forEach((el) => {
      el.style.clipPath = "";
    });
    const c = canvasRef.current;
    if (c) c.style.visibility = "hidden";
  }, []);

  /** Shows tab `to`: at once with reduced motion, else in squares (the
   *  effect below runs the dissolve once the panel is in the page). */
  const request = useCallback(
    (to: number) => {
      if (to === (nextRef.current ?? curRef.current)) return;
      lastRef.current = performance.now();
      if (reduceMotion) {
        setCur(to);
        setNext(null);
        return;
      }
      // Mid-switch: the one coming lands at once, and the new one starts.
      if (nextRef.current !== null) {
        clearSwitch();
        const landed = nextRef.current;
        curRef.current = landed;
        setCur(landed);
      }
      if (to === curRef.current) {
        setNext(null);
        return;
      }
      nextRef.current = to;
      setNext(to);
    },
    [reduceMotion, clearSwitch],
  );

  // ── THE SWITCH, once the panel coming is in the page.
  useEffect(() => {
    if (next === null || reduceMotion) return;
    const from = cur;
    const to = next;
    const box = boxRef.current;
    const coming = box?.querySelector<HTMLElement>(`:scope > [data-panel="${to}"]`);
    const going = box?.querySelector<HTMLElement>(`:scope > [data-panel="${from}"]`);
    if (!box || !coming || !going) return;
    let cancelled = false;
    const turn = nextTurn();
    const begun = performance.now();

    // Ready: the band's code is in (no `data-tab-wait` left) and the
    // pictures in its first screen have come — or it has waited long enough.
    const ready = () => {
      if (performance.now() - begun > READY_MAX_MS) return true;
      if (coming.querySelector("[data-tab-wait]")) return false;
      const view = coming.getBoundingClientRect();
      return [...coming.querySelectorAll("img")].every((img) => {
        const r = img.getBoundingClientRect();
        const inView = r.bottom > view.top && r.top < view.bottom && r.right > view.left && r.left < view.right;
        return !inView || img.complete;
      });
    };

    const run = () => {
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      const grid = gridFor(w, h, CELL);
      const start = grid.start(turn);
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const paint = (g: number) => {
        going.style.clipPath = clipFor(grid, g, "out", turn) || "inset(50%)";
        coming.style.clipPath = clipFor(grid, g, "in", turn) || "inset(50%)";
        if (canvas && ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          paintTurn(ctx, grid, start, g, false);
          canvas.style.visibility = "visible";
        }
      };
      paint(0);
      coming.style.visibility = "visible";
      anim.current = animate(0, 1, {
        duration: TAB_S,
        ease: "linear",
        onUpdate: paint,
        onComplete: () => {
          anim.current = null;
          clearSwitch();
          lastRef.current = performance.now();
          curRef.current = to;
          nextRef.current = null;
          setCur(to);
          setNext(null);
        },
      });
    };

    const poll = () => {
      if (cancelled) return;
      if (ready()) run();
      else timer = window.setTimeout(poll, 80);
    };
    let timer = window.setTimeout(poll, 30);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      // Called off mid-way (the slide left, or another tab asked for): what
      // it wrote on the panels goes with it.
      if (anim.current) clearSwitch();
    };
  }, [next, cur, reduceMotion, clearSwitch, nextTurn]);

  useEffect(() => () => anim.current?.stop(), []);

  // ── ON ITS OWN: the next tab after AUTO_MS with nothing moving.
  useEffect(() => {
    if (!live || reduceMotion || tabs.length < 2) return;
    // The walls' code, while the visitor looks at the Overview.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const idleId = idle(preloadTataWalls, { timeout: 2000 });

    lastRef.current = performance.now();
    restartBar();
    let restarted = performance.now();
    const activity = () => {
      const now = performance.now();
      lastRef.current = now;
      // The line starts again — not on every event of a moving pointer.
      if (now - restarted > 120) {
        restarted = now;
        restartBar();
      }
    };
    let timer = 0;
    const check = () => {
      const now = performance.now();
      const held =
        document.hidden || nextRef.current !== null || slides.get() > 0 || !!document.documentElement.dataset.modal;
      if (held) {
        activity();
      } else if (now - lastRef.current >= AUTO_MS - 30) {
        request((curRef.current + 1) % tabs.length);
      }
      timer = window.setTimeout(check, Math.max(60, AUTO_MS - (performance.now() - lastRef.current)));
    };
    timer = window.setTimeout(check, AUTO_MS);
    const opts = { passive: true } as const;
    window.addEventListener("pointermove", activity, opts);
    window.addEventListener("pointerdown", activity, opts);
    window.addEventListener("wheel", activity, opts);
    window.addEventListener("touchstart", activity, opts);
    window.addEventListener("keydown", activity);
    return () => {
      cancelIdle(idleId);
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", activity);
      window.removeEventListener("pointerdown", activity);
      window.removeEventListener("wheel", activity);
      window.removeEventListener("touchstart", activity);
      window.removeEventListener("keydown", activity);
    };
  }, [live, reduceMotion, tabs.length, request, restartBar, slides]);

  // The tab showing, and its line, start again with each switch; the row
  // scrolls it into view where the tabs run wider than the screen.
  const shown = next ?? cur;
  useEffect(() => {
    restartBar();
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-tab="${shown}"]`);
    if (row && tab && row.scrollWidth > row.clientWidth) {
      row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [shown, restartBar, reduceMotion]);

  const overviewOn = cur === 0 || next === 0;

  return (
    <div ref={boxRef} className="absolute inset-0">
      {/* The Overview — always in the page; hidden while a band shows. */}
      <div
        data-panel={0}
        role={tabs.length > 1 ? "tabpanel" : undefined}
        id="tata-tab-overview"
        aria-labelledby={tabs.length > 1 ? "tata-tabbtn-overview" : undefined}
        className="absolute inset-0 bg-white"
        style={{ visibility: overviewOn ? "visible" : "hidden", zIndex: next === 0 ? 2 : 1 }}
      >
        {overview(live && overviewOn)}
      </div>

      {/* The band showing, and the one coming in over it. */}
      {sections.map((s, k) => {
        const i = k + 1;
        if (i !== cur && i !== next) return null;
        return (
          <div
            key={s.id}
            data-panel={i}
            role="tabpanel"
            id={`tata-tab-${s.id}`}
            aria-labelledby={`tata-tabbtn-${s.id}`}
            className="absolute inset-0 bg-gallery"
            // The one coming is hidden until its dissolve starts.
            style={{ visibility: i === next ? "hidden" : "visible", zIndex: i === next ? 2 : 1 }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <Image src={GRID} alt="" fill sizes="100vw" className="object-cover opacity-70" />
            </div>
            {/* Below the tabs, above the band along the foot; it scrolls on
                its own, and keeps its overscroll (the page never moves under
                it). */}
            <div
              className="tata-scope tata-body absolute inset-x-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
              style={{ top: "calc(max(2vh, 0.75rem) + var(--strip-h, 3.75rem))", bottom: "7svh", "--brand-accent": accent } as React.CSSProperties}
            >
              {s.node}
            </div>
          </div>
        );
      })}

      {/* The glass tiles over the squares as a switch turns them. */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[20] h-full w-full"
        style={{ visibility: "hidden" }}
      />

      {/* The tabs, along the top, clear of the Menu in the corner. */}
      {tabs.length > 1 && (
        <div
          ref={rowRef}
          role="tablist"
          aria-label="Tata IIS"
          // Where they run wider than the room (a phone), the row scrolls
          // sideways and its right edge fades, so it reads as more to come.
          className="absolute left-4 right-[4.5rem] top-[max(2vh,0.75rem)] z-[30] flex h-11 items-center gap-1.5 overflow-x-auto pr-8 [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)] [scrollbar-width:none] sm:left-8 sm:right-36 lg:left-[5vw] lg:right-[calc(5vw+9rem)] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t, i) => {
            const on = i === shown;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                data-tab={i}
                id={`tata-tabbtn-${t.id}`}
                aria-selected={on}
                aria-controls={`tata-tab-${t.id}`}
                onClick={() => request(i)}
                className={`relative flex h-9 shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-3.5 font-graff text-[0.6rem] uppercase leading-none tracking-[0.18em] tall-screen:h-10 tall-screen:text-[0.75rem] tall-screen:tracking-[0.08em] phone-side:text-[0.75rem] outline-none ring-1 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-neutral-900/50 ${
                  on ? "bg-neutral-950 text-white ring-neutral-950" : "bg-white text-neutral-900 ring-neutral-900/15 hover:bg-neutral-950 hover:text-white"
                }`}
              >
                {t.num && <span className={`tabular-nums ${on ? "text-white/55" : "text-neutral-400"}`}>{t.num}</span>}
                {t.label}
                {/* The time to the next tab, filling. */}
                {on && !barless && (
                  <span ref={barRef} aria-hidden className="absolute inset-x-3 bottom-[5px] h-px origin-left bg-white/60" style={{ transform: "scaleX(0)" }} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
