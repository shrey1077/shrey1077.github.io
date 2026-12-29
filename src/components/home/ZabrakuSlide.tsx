"use client";

/**
 * ZabrakuSlide — Zabraku on the left side (owner, 2026-10-15: "I want the
 * interactive robot on the main page, but move it completely from zabraku
 * page to main page slide of zabraku. and it should rest on the right side of
 * screen in 75% screen height centered, with zabraku and full preview button
 * on left of slide").
 *
 * The robot is the Spline scene that stood behind the Zabraku page until
 * then (SplineScene — read its header: the scene is the TEMPLATE AUTHOR'S,
 * hosted on their Spline account, and should be replaced with one of the
 * owner's own). It follows the cursor across its box.
 *
 * LOADING (owner, same day: it "takes time to load, can it be made faster"):
 * the viewer's module and the scene are fetched AHEAD, as soon as the camera
 * is a step away (`soon`, preloadSpline), so arriving finds them in hand; the
 * scene itself starts once the camera has landed and the scrolling has gone
 * quiet (useQuietStart — its setting-up would stall a move), and stops when
 * the camera leaves. Until it is drawing, the box says so: "Sending Robot
 * from future…" (owner's words).
 *
 * THE POSTER (owner, 2026-12-28, over a day of notes; the last of them:
 * "remove pixel effect from robot, keep it aligned to lower band of copyright
 * info. make awesome half as smaller"; before it, ""has a new name all to
 * left" now, and zabraku logo group at bottom right corner , clients at left
 * corner"; and of the word, "do as you did first time, font i mean, thats the
 * best yet"):
 *  · "Awesome" at the top, in the middle, 45% of the slide wide (it was 90%),
 *    its "so" in the logo's yellow, drawn (constants/awesomeScript.ts), so it
 *    fills its width in any browser. Zabraku's own 2021 portfolio says the
 *    name is "universal slang for awesome";
 *  · "has a new name" under it, from its left;
 *  · the robot in the middle, IN FRONT OF EVERYTHING ("robot at the top most
 *    layer"), standing on the rights strip, whole; once it is drawing,
 *    "← Drag here" and "to interact →" at the two sides of its head;
 *  · lower right ONE GROUP as wide as the logo ("grouping zabraku, enhance
 *    ..line, and small text(3lines for small text always, in all screens), and
 *    the button and address as one"); lower left the clients.
 * The same poster in every window from 16:9 to square (owner, 2026-12-28, of
 * the near-square one, which had the group under the headline: "this view is
 * very different than 16:9, be uniform throughout please"): there the robot is
 * as big as leaves the group its corner, and the headline comes down to its
 * head. ⚠ Held upright (`towered:`, globals.css) there is no room at the
 * robot's side: the group stands between the headline and the robot, and the
 * clients keep the lower left. The arms never stop moving: they reach half
 * the box's height out, and down to the floor.
 * ⚠ The robot's box is half again as wide as it is tall: its hands reach out
 * past a square, which cut them off (owner, the same day: "left side is
 * getting cut"). The links stand above that box (z), or it would take their
 * clicks.
 *
 * THE ROBOT'S BOX KEEPS THE WHEEL AND THE FINGER (owner, 2026-11-17: "when
 * we move or scroll inside the bounded box it shud not scroll up or down to
 * respective slides, rather when scrolled outside the box thats when slide
 * transition shud occur. so on mobile view it ll be possible to inteact with
 * robot by dragging. include drag here to interact message in both views with
 * faint text and arrows on both sides of the robot"): the box is
 * `data-own-scroll` (the Flythrough leaves it alone), `touch-none` (a finger
 * drags the robot instead of panning the page) and cancels the wheel itself —
 * the page's own scroll is the camera, so an uncancelled wheel would still
 * move it. Outside the box the slides change as anywhere else. ⚠ The box,
 * not the plate: the plate fills nearly the whole screen, so on it nothing
 * would be left to change slides with.
 * ⚠ OFF since 2026-12-02 (owner: "now that we have hard scroll active,
 * disable the scroll lock in rounded boxes that we did for zabraku, abs and
 * others"): a light scroll no longer moves the slide anywhere, so the box
 * keeps neither the wheel nor the drag — a firm one over it moves the slide
 * as anywhere else (OWN_SCROLL, kept). The box is still `touch-none`, so a
 * finger still turns the robot; a long drag goes on to the next slide.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { MotionValue } from "framer-motion";
import { RoomImage as Image } from "@/components/home/nearness";
import { SplineScene, preloadSpline } from "@/components/client/SplineScene";
import { PixelButton } from "@/components/home/PixelButton";
import { BAND_SVH, RIGHTS_H } from "@/components/home/FootBand";
import { useQuietStart } from "@/components/home/quietStart";
import { COMPANY_ABOUT } from "@/constants/companyAbout";
import type { Showcase } from "@/constants/showcase";
import { typeVoiceClass } from "@/constants/typography";
import { AWESOME } from "@/constants/awesomeScript";
import { SLIDE_MESSAGES } from "@/constants/slideMessages";

const META = `${typeVoiceClass("logic", "meta")} text-[0.58rem] tracking-[0.28em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em]`;
/** The clients named under the button; ids are their sections' anchors on
 *  the Zabraku page (clientExperiences). */
const CLIENTS = [
  { id: "casa-playa", name: "Casa Playa", logo: "/content/clients/zabraku-media/clients/casa-playa-grey.png", aspect: 480 / 449 },
  { id: "rkb-entertainment", name: "RKB Entertainment", logo: "/content/clients/zabraku-media/clients/rkb-grey.png", aspect: 346 / 900 },
] as const;
/** The yellow of the logo's "RA" (read off zabraku-logo.png). */
const YELLOW = "#ffdb3b";
/** The top of the rights strip, from the slide's foot.
 *  ⚠ The slide's frame already ends the strip's height above the screen's foot
 *  (Flythrough), so what is left between them is the lower band's own height. */
const GROUND = `${BAND_SVH}svh`;
/** The headline: a word right across, and the line the robot breaks in two. */
const { big: BIG, before: BEFORE, after: AFTER } = SLIDE_MESSAGES.zabraku;
/** The poster's measures. --zb-word: the big word's width; --zb-top: where it
 *  begins; --zb-letters: the foot of its small letters; --zb-under: the foot of
 *  the line under it (all from the slide's top). --zb-logo: the logo's width,
 *  and the group's, whose type is sized by it. --zb-near: how far a window is
 *  from wide (nothing at 16:9 and 16:10); with it the word grows, the margins
 *  (--zb-side) close up and the headline comes down to the robot's head, so
 *  the poster is the same one in a window near to square. --zb-line: that line's size,
 *  short of the robot's head. --zb-from: what the robot's
 *  head may come up to: the small letters, or, held upright, the group's foot
 *  (its height, --zb-group, is measured). --zb-tall: the robot's box, its head
 *  5% down it and its foot on the rights strip; no taller than keeps its hands
 *  off the group, or on the screen. */
const MEASURES = [
  "[--zb-pad:clamp(0.6rem,1.7svh,1.5rem)] stacked:[--zb-pad:0.6rem]",
  "[--zb-near:max(0px,calc(100svh-64vw))]",
  "[--zb-side:max(1.25rem,calc(3.6vw-var(--zb-near)*0.05))] towered:[--zb-side:5vw]",
  "[--zb-logo:min(max(24vw,20.5rem),52svh)] stacked:[--zb-logo:max(14rem,24vw,min(20.5rem,26vw))] towered:[--zb-logo:19rem] tall-screen:![--zb-logo:52vw] phone-up:![--zb-logo:90vw] phone-side:![--zb-logo:17rem]",
  "[--zb-word:45vw] stacked:[--zb-word:min(66vw,calc(45vw+var(--zb-near)*0.9))] towered:[--zb-word:45vw] phone-side:[--zb-word:min(45vw,64svh)]",
  "[--zb-most:calc((50vw-var(--zb-side)-var(--zb-logo))/0.505)] stacked:[--zb-most:calc((50vw-var(--zb-side)-var(--zb-logo))/0.52)] towered:[--zb-most:104vw]",
  "[--zb-floor:calc(100svh-var(--zb-rights)-var(--zb-ground))]",
  "[--zb-top:max(1.4svh,0.6rem)] stacked:[--zb-top:max(0.6rem,calc(var(--zb-floor)-var(--zb-most)*0.95-var(--zb-word)*0.2374))] towered:[--zb-top:max(2.2svh,1.1rem)]",
  "[--zb-letters:calc(var(--zb-top)+var(--zb-word)*0.2674)]",
  "[--zb-line:min(calc(var(--zb-word)*0.055),calc((var(--zb-word)*0.5-var(--zb-tall)*0.1-0.6rem)/7.05))] towered:[--zb-line:max(calc(var(--zb-word)*0.055),1.15rem)]",
  "[--zb-under:calc(var(--zb-top)+var(--zb-word)*0.2907+min(1svh,0.6rem)+var(--zb-line)*0.95)]",
  "[--zb-from:calc(var(--zb-letters)-var(--zb-word)*0.03)] towered:[--zb-from:calc(var(--zb-under)+max(1.6svh,0.7rem)+var(--zb-group,15rem)+0.3rem)]",
  "[--zb-tall:min(calc((var(--zb-floor)-var(--zb-from))/0.95),var(--zb-most))]",
].join(" ");

/** The words in three lines, on every screen: broken after a comma if
 *  that keeps them near even, else where the longest comes out shortest. */
const THREE_LINES = (() => {
  const w = COMPANY_ABOUT.zabraku.split(" ");
  let best: string[] = [];
  let least = Infinity;
  for (let i = 1; i < w.length - 1; i++)
    for (let j = i + 1; j < w.length; j++) {
      const lines = [w.slice(0, i), w.slice(i, j), w.slice(j)].map((l) => l.join(" "));
      const longest = Math.max(...lines.map((l) => l.length)) + 6 * lines.slice(0, 2).filter((l) => !l.endsWith(",")).length;
      if (longest < least) [best, least] = [lines, longest];
    }
  return best;
})();

/** Where the studio is (owner, 2026-10-18: "Zabraku is based in Malviya
 *  Nagar, New Delhi"). */
const BASED = "Malviya Nagar, New Delhi";
/** The small heading over the words (the owner's own line, 2026-12-28). */
const ENHANCE = "Enhance your brand experience with Zabraku.";
/** The robot's box keeping the wheel and the finger to itself — off since
 *  2026-12-02 (see the head); true brings it back. */
const OWN_SCROLL = false;

/** Grown and lowered in its box, so its head begins near the box's top. */
const ROBOT_X = "0%";
const ROBOT_Y = "2%";
const ROBOT_SCALE = 1.25;
/** The robot — the template author's scene; see SplineScene. */
const SCENE = "https://prod.spline.design/AqtlWJlNbO-ZMkvz/scene.splinecode";

export function ZabrakuSlide({
  item,
  live,
  soon,
  moving,
}: {
  item: Showcase;
  live: boolean;
  /** The camera is here or a step away: fetch ahead. */
  soon: boolean;
  moving: MotionValue<number>;
}) {
  if (soon) preloadSpline(SCENE);
  const on = useQuietStart(live, moving);
  const [ready, setReady] = useState(false);
  if (!on && ready) setReady(false);

  // The wheel over the robot was the robot's: cancelled, so the page — whose
  // scroll is the camera — stayed put (the Flythrough skipped it already, by
  // `data-own-scroll`). A pinch-zoom (ctrl) was left to the browser. Off
  // since 2026-12-02 (OWN_SCROLL).
  const boxRef = useRef<HTMLDivElement>(null);

  // The group's height, as --zb-group: held upright, the robot begins under it.
  const sectionRef = useRef<HTMLElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sec = sectionRef.current;
    const group = groupRef.current;
    if (!sec || !group) return;
    // Offsets, not the drawn box: the slide may be on its way in, moved.
    const place = () => sec.style.setProperty("--zb-group", `${group.offsetHeight}px`);
    place();
    const ro = new ResizeObserver(place);
    ro.observe(group);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !OWN_SCROLL) return;
    const keep = (e: WheelEvent) => {
      if (!e.ctrlKey) e.preventDefault();
    };
    box.addEventListener("wheel", keep, { passive: false });
    return () => box.removeEventListener("wheel", keep);
  }, []);

  return (
    <section ref={sectionRef} aria-label={item.name} data-side="logic" className={`absolute inset-0 isolate overflow-hidden ${MEASURES}`} style={{ "--zb-ground": GROUND, "--zb-rights": RIGHTS_H } as React.CSSProperties}>
      <h2 className="sr-only">{item.name}</h2>
      {/* The robot, standing on the rights strip. */}
      <div
        ref={boxRef}
        data-zabraku-robot
        data-own-scroll={OWN_SCROLL || undefined}
        className="absolute z-[5] bottom-[var(--zb-ground)] left-1/2 h-[var(--zb-tall)] w-[min(100vw,calc(var(--zb-tall)*1.5))] -translate-x-1/2 motion-safe:touch-none [--spline-badge-in:2%] [--spline-badge-lift:60%] stacked:[--spline-badge-lift:55%] phone-side:[--spline-badge-lift:63%] towered:[--spline-badge-lift:69%] short-phone:![--spline-badge-lift:65%]"
      >
        {on && (
          <SplineScene
            url={SCENE}
            keep
            offsetX={ROBOT_X}
            offsetY={ROBOT_Y}
            badgeGap={10}
            scale={ROBOT_SCALE}
            opacity={1}
            filter="grayscale(1) brightness(1.55) contrast(0.85)"
            onReady={() => setReady(true)}
          />
        )}
        {live && !ready && (
          <p
            aria-live="polite"
            // It goes by itself if the scene's host never answers
            // (globals.css); the robot still comes if it does later.
            className="robot-waits font-graff pointer-events-none absolute inset-x-0 top-[45%] text-center motion-reduce:hidden text-[clamp(0.7rem,1.2vw,0.95rem)] uppercase tracking-[0.24em] text-neutral-500"
          >
            <span className="animate-pulse">Sending Robot from future…</span>
          </p>
        )}
      </div>
      {/* The headline, behind the robot, and the hint at the two sides of its
          head. */}
      <p aria-label={`${BIG} ${BEFORE} ${AFTER}`} className="font-helv pointer-events-none absolute left-1/2 top-[var(--zb-top)] w-[var(--zb-word)] -translate-x-1/2 font-extrabold text-neutral-950">
        <svg aria-hidden viewBox={AWESOME.viewBox} className="block w-full">
          <path d={AWESOME.awe} fill="currentColor" />
          <path d={AWESOME.me} fill="currentColor" />
          <path d={AWESOME.so} fill={YELLOW} />
        </svg>
        <span aria-hidden className="mt-[min(1svh,0.6rem)] block w-max text-[length:var(--zb-line)] leading-[0.92] tracking-[-0.045em]">
          {BEFORE} {AFTER}
        </span>
      </p>
      <p
        aria-hidden
        data-drag-hint
        className={`font-graff pointer-events-none absolute left-1/2 top-[max(calc(var(--zb-under)+0.35rem),calc(100svh-var(--zb-rights)-var(--zb-ground)-var(--zb-tall)*0.84))] towered:top-[calc(100svh-var(--zb-rights)-var(--zb-ground)-var(--zb-tall)*0.87)] short-phone:!top-[calc(100svh-var(--zb-rights)-var(--zb-ground)-var(--zb-tall)*0.93)] flex -translate-x-1/2 items-center gap-[calc(var(--zb-tall)*0.25)] whitespace-nowrap text-[clamp(0.6rem,0.85vw,0.8rem)] uppercase leading-none tracking-[0.2em] text-neutral-500 transition-opacity duration-500 tall-screen:text-[0.75rem] tall-screen:tracking-[0.08em] phone-side:text-[0.7rem] phone-side:tracking-[0.08em] ${ready ? "opacity-100" : "opacity-0"}`}
      >
        <span className="flex items-center gap-2">
          <span className="text-[1.6em] tracking-normal phone-up:text-[1.15em]">←</span> Drag here
        </span>
        <span className="flex items-center gap-2">
          to interact <span className="text-[1.6em] tracking-normal phone-up:text-[1.15em]">→</span>
        </span>
      </p>
      {/* The group, lower right (upright, under the headline): the logo, the
          line, the words, the way in and the address. */}
      <div
        ref={groupRef}
        className="font-helv pointer-events-none absolute bottom-[calc(var(--zb-ground)+var(--zb-pad))] right-[var(--zb-side)] flex w-[var(--zb-logo)] flex-col towered:bottom-auto towered:left-1/2 towered:right-auto towered:top-[calc(var(--zb-under)+max(1.6svh,0.7rem))] towered:z-[6] towered:-translate-x-1/2"
      >
        <span className="relative block aspect-[1200/153] w-full">
          <Image src={item.mark ?? ""} alt="Zabraku" fill sizes="(orientation: portrait) 90vw, 36vw" className="object-contain" />
        </span>
        <p className="mt-[calc(var(--zb-logo)*0.035)] whitespace-nowrap text-[length:calc(var(--zb-logo)*0.0472)] font-extrabold leading-[1.15] tracking-[-0.02em] text-neutral-950">
          {ENHANCE}
        </p>
        <p className="mt-[calc(var(--zb-logo)*0.012)] whitespace-nowrap text-[length:calc(var(--zb-logo)*0.0435)] leading-[1.3] text-neutral-700">
          {THREE_LINES.map((l, i) => (
            <span key={l} className="block">
              {l}
              {i < 2 && " "}
            </span>
          ))}
        </p>
        <div className="mt-[max(0.6rem,calc(var(--zb-logo)*0.03))] flex items-center gap-2.5 phone-up:mt-6 phone-up:justify-end">
          <span className="pointer-events-auto relative z-[6] shrink-0">
            {/* The small one where the group must stay under the hands. */}
            {(["md", "xs"] as const).map((size) => (
              <span key={size} className={size === "md" ? "stacked:hidden towered:!block" : "hidden stacked:block towered:!hidden"}>
                <PixelButton side="logic" size={size} href={item.report.href}>
                  {item.report.label} <span aria-hidden>→</span>
                </PixelButton>
              </span>
            ))}
          </span>
          {/* The sector, the place, the years. */}
          <p className="whitespace-nowrap text-[0.66rem] leading-[1.3] text-neutral-500 stacked:hidden towered:sm:!block phone-side:hidden">
            {item.sector}
            <br />
            {BASED}
            <br />
            {item.years}
          </p>
        </div>
        <p className="mt-2 hidden whitespace-nowrap phone-up:text-center text-[0.75rem] leading-none text-neutral-500 stacked:block stacked:whitespace-normal stacked:text-balance stacked:text-[0.66rem] stacked:leading-[1.25] towered:sm:hidden phone-up:!whitespace-nowrap phone-up:!text-[0.75rem] phone-up:!leading-none phone-side:block phone-side:whitespace-normal phone-side:text-right phone-side:leading-tight">
          {/* The years on one line. */}
          {[item.sector, BASED, item.years?.replace(/ /g, "\u00a0")].filter(Boolean).join(" · ")}
        </p>
      </div>
      {/* Lower left: the clients (owner, 2026-10-17: "include Clients: Casa
          Playa and RKB dark grey logos"): the two marks in one dark grey
          (scripts/prepare-zabraku-clients.mjs), each a way to its section on
          the Zabraku page. On a phone held upright, beside the group's
          button, over the robot's hands. */}
      <div className="pointer-events-none absolute bottom-[calc(var(--zb-ground)+var(--zb-pad))] left-[var(--zb-side)] z-[6] flex flex-col items-start gap-2 phone-up:gap-1 phone-up:bottom-auto phone-up:top-[calc(var(--zb-under)+max(1.6svh,0.7rem)+var(--zb-group,15rem)-1.25rem)] phone-up:-translate-y-full">
        <p className={`${META} text-neutral-500 phone-up:!text-[0.65rem]`}>Clients</p>
        <ul className="pointer-events-auto relative flex items-center gap-[clamp(0.9rem,2vw,1.75rem)]">
          {CLIENTS.map((c) => (
            <li key={c.id}>
              <Link
                href={`${item.report.href ?? "/clients/zabraku-media"}#${c.id}`}
                prefetch={false}
                aria-label={`${c.name} — on the Zabraku page`}
                className="block rounded-md opacity-90 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-neutral-900/40"
              >
                <span className="relative block h-[clamp(2.9rem,9svh,6.5rem)] phone-up:h-[2.4rem]" style={{ aspectRatio: String(c.aspect) }}>
                  <Image src={c.logo} alt="" fill sizes="10rem" className="object-contain" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
