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
 * THE POSTER (owner, 2026-12-28: "remove the binding box of yellow and black
 * strokes, and make robot final position align perfectly with the zabraku
 * media all rights reserved band, the heading should say "Awesome has a new
 * name" … awesome will occupy all width of screen with total 10 % margin,
 * center aligned. keep robot in middle horizontally, so will be zabraku logo,
 * 2x bigger above the robot, clients on lower right corner, small heading in
 * left lower corner just above small text"; then: ""SO" in between will be in
 * yellow like logo, and use a cursive font for awesome"): the logo over it
 * all; "Awesome" right across, 5% clear at either side, its "so" in the logo's
 * yellow; the robot in the middle, as tall as the room between the logo and
 * the rights strip, standing ON that strip, IN FRONT OF EVERYTHING (owner,
 * 2026-12-28: "zabraku one third smaller, and robot at the top most layer") —
 * so the word's small letters run at the height of its head, the narrowest of
 * it, and it hides as little of them as it can; "has a" and "new name" at the
 * robot's two sides; the words lower left, the clients lower right. The word
 * is drawn (constants/awesomeScript.ts), so it fills its width in any
 * browser. Zabraku's own 2021 portfolio says the name is "universal slang for
 * awesome". The plate behind it all (BrandPlate) is gone from this slide.
 * ⚠ On a phone held sideways the word is as wide as the height allows
 * (150svh), not 90% of the width: at that it would leave nothing for the
 * words under it.
 * ⚠ The robot's box is half again as wide as it is tall: its hands reach out
 * past a square, which cut them off (owner, the same day: "left side is
 * getting cut"). The links stand above that box (z), or it would take their
 * clicks; the words lower left keep clear of the hands.
 * Held upright, or in a window near to square (`stacked:`, globals.css),
 * there is no room beside the robot for the words: they stand
 * under the logo, and the poster — the robot, the word — takes the rest.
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
 * Once the robot is drawing, a faint "← Drag here / to interact →" stands at
 * its two sides.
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
/** The top of the rights strip, from the slide's foot: the robot's ground.
 *  ⚠ The slide's frame already ends the strip's height above the screen's foot
 *  (Flythrough), so what is left between them is the lower band's own height. */
const GROUND = `${BAND_SVH}svh`;
/** The headline: a word right across, and the line the robot breaks in two. */
const { big: BIG, before: BEFORE, after: AFTER } = SLIDE_MESSAGES.zabraku;
/** The poster's measures, all from these: --zb-ground, the rights strip's top;
 *  --zb-logo, the logo's width; --zb-top, where the robot's box begins (held
 *  upright, under the words — measured); --zb-tall, its height; --zb-word, the
 *  big word's width. On a wide screen the word begins beside the
 *  logo, held upright with the robot's box: its small letters pass behind the
 *  robot's head and neck. */
const MEASURES =
  "[--zb-logo:min(36vw,34.67rem,64svh)] [--zb-word:min(90vw,165svh)] [--zb-tall:calc(100svh-var(--zb-rights)-var(--zb-ground)-var(--zb-top))] abreast:[--zb-top:calc(max(2.4svh,0.9rem)+var(--zb-logo)*0.1275+1.2svh)] stacked:[--zb-top:calc(var(--zb-words-end,46svh)+0.5rem)] stacked:[--zb-logo:min(56vw,30.67rem)] phone-side:[--zb-logo:24vw] phone-side:[--zb-word:min(90vw,150svh)] abreast:[--zb-word-top:calc(var(--zb-top)-1.2svh-var(--zb-word)*0.015)] stacked:[--zb-word:min(90vw,calc(var(--zb-tall)*1.55))] stacked:[--zb-word-top:calc(var(--zb-top)+0.4rem)]";

/** Where the studio is (owner, 2026-10-18: "Zabraku is based in Malviya
 *  Nagar, New Delhi"). */
const BASED = "Malviya Nagar, New Delhi";
/** The small heading over the words (the owner's own line, 2026-12-28). */
const ENHANCE = "Enhance your brand experience with Zabraku.";
/** The robot's box keeping the wheel and the finger to itself — off since
 *  2026-12-02 (see the head); true brings it back. */
const OWN_SCROLL = false;

/** Grown and lowered in its box so its head begins at the box's top and the
 *  scene's own cut across the legs falls just BELOW the box's foot, which
 *  clips it: the robot meets the rights strip with no gap, however it sways. */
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

  // Held upright, the poster begins under the words: their foot, on the
  // slide, as --zb-words-end.
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sec = sectionRef.current;
    const words = wordsRef.current;
    if (!sec || !words) return;
    const place = () => {
      // Offsets, not the drawn boxes: the slide may be on its way in, moved.
      sec.style.setProperty("--zb-words-end", `${words.offsetTop + words.offsetHeight}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(words);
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
      {/* The robot: in the middle, its picture's foot on the rights strip. */}
      <div
        ref={boxRef}
        data-zabraku-robot
        data-own-scroll={OWN_SCROLL || undefined}
        className="absolute z-[5] bottom-[var(--zb-ground)] stacked:[--spline-badge-lift:68px] stacked:sm:[--spline-badge-lift:76px] left-1/2 h-[var(--zb-tall)] w-[min(100vw,calc(var(--zb-tall)*1.5))] abreast:[--spline-badge-in:20%] phone-side:[--spline-badge-in:3%] -translate-x-1/2 touch-none"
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
            className="font-graff pointer-events-none absolute inset-x-0 bottom-[14%] text-center text-[clamp(0.7rem,1.2vw,0.95rem)] uppercase tracking-[0.24em] text-neutral-500"
          >
            <span className="animate-pulse">Sending Robot from future…</span>
          </p>
        )}
        {ready && (
          <p
            aria-hidden
            className="font-graff pointer-events-none absolute inset-x-[25%] top-[11%] flex phone-side:-inset-x-[36%] items-center justify-between stacked:left-auto stacked:right-[5vw] stacked:top-0 stacked:flex-col stacked:items-end stacked:!gap-0.5 gap-3 whitespace-nowrap text-[clamp(0.56rem,0.85vw,0.72rem)] uppercase leading-none tracking-[0.2em] text-neutral-500 tall-screen:text-[0.75rem] tall-screen:tracking-[0.08em] phone-side:text-[0.7rem] phone-side:tracking-[0.08em]"
          >
            <span className="flex items-center gap-2">
              <span className="text-[1.6em] tracking-normal stacked:text-[1.15em]">←</span> Drag here
            </span>
            <span className="flex items-center gap-2">
              to interact <span className="text-[1.6em] tracking-normal stacked:text-[1.15em]">→</span>
            </span>
          </p>
        )}
      </div>
      {/* The headline, behind the robot: the word, and the line it breaks. */}
      <p aria-label={`${BIG} ${BEFORE} ${AFTER}`} className="font-helv pointer-events-none font-extrabold text-neutral-950">
        <svg
          aria-hidden
          viewBox={AWESOME.viewBox}
          className="absolute left-1/2 w-[var(--zb-word)] -translate-x-1/2"
          style={{ top: "var(--zb-word-top)" }}
        >
          <path d={AWESOME.awe} fill="currentColor" />
          <path d={AWESOME.me} fill="currentColor" />
          <path d={AWESOME.so} fill={YELLOW} />
        </svg>
        <span
          aria-hidden
          className="absolute left-[5vw] right-[5vw] flex items-end justify-between whitespace-nowrap text-[min(5vw,7.3svh)] leading-[0.8] tracking-[-0.045em] abreast:top-[var(--zb-line)] stacked:bottom-[calc(var(--zb-ground)+0.9rem)] stacked:text-[5.6vw] phone-up:!text-[6.6vw]"
          style={{ "--zb-line": `calc(var(--zb-word-top) + var(--zb-word) / ${AWESOME.ratio} * 0.97 + 1svh)` } as React.CSSProperties}
        >
          <span>{BEFORE}</span>
          {/* On a phone in two lines, clear of the robot's leg. */}
          <span className="phone-up:w-min phone-up:whitespace-normal phone-up:text-right phone-up:leading-[0.9]">{AFTER}</span>
        </span>
      </p>
      {/* The logo, a third larger than it was before the poster, and the words. On a wide screen each
          has its own corner; held upright they stand in one block on top. */}
      <div
        ref={wordsRef}
        className="pointer-events-none abreast:contents stacked:absolute stacked:inset-x-0 stacked:top-0 stacked:grid stacked:grid-cols-[auto_auto] stacked:items-end stacked:justify-between stacked:gap-x-4 stacked:px-[5vw] stacked:pt-[1.7rem]"
      >
        <span className="pointer-events-none block aspect-[1200/153] w-[var(--zb-logo)] abreast:absolute abreast:left-1/2 abreast:top-[max(2.4svh,0.9rem)] abreast:-translate-x-1/2 stacked:relative stacked:col-span-2 stacked:justify-self-center">
          <Image src={item.mark ?? ""} alt="Zabraku" fill sizes="(max-aspect-ratio: 7/5) 56vw, 48vw" className="object-contain" />
        </span>
        {/* Lower left: the small heading, the words, the way in. */}
        <div className="pointer-events-none flex abreast:max-w-[min(26rem,calc(45vw-var(--zb-tall)*0.49))] phone-side:!max-w-[30vw] flex-col items-start gap-[min(1.4svh,0.8rem)] abreast:absolute abreast:bottom-[calc(var(--zb-ground)+clamp(0.5rem,1.5svh,2rem))] abreast:left-[5vw] stacked:contents">
          <div className="flex flex-col gap-1.5 stacked:col-span-2 stacked:mt-[max(2.8svh,1.4rem)]">
            <p className="font-helv text-[clamp(0.92rem,1.05vw,1.5rem)] font-extrabold leading-[1.12] tracking-[-0.02em] text-neutral-950 [text-wrap:balance] tall-screen:text-[max(1.15rem,2.6vw)] phone-side:text-[0.85rem]">
              {ENHANCE}
            </p>
            <p className="font-helv text-[clamp(0.8rem,0.9vw,1.1rem)] leading-snug text-neutral-700 tall-screen:text-[max(0.82rem,1.9vw)]">{COMPANY_ABOUT.zabraku}</p>
          </div>
          <span className="pointer-events-auto relative z-[6] stacked:mt-[1.6svh]">
            <PixelButton side="logic" href={item.report.href}>
              {item.report.label} <span aria-hidden>→</span>
            </PixelButton>
          </span>
        </div>
        {/* Lower right: the clients (owner, 2026-10-17: "include Clients:
            Casa Playa and RKB dark grey logos"): the two marks in one dark
            grey (scripts/prepare-zabraku-clients.mjs), each a way to its
            section on the Zabraku page. */}
        <div
          className="pointer-events-none flex flex-col items-end gap-2 abreast:absolute abreast:bottom-[calc(var(--zb-ground)+clamp(0.5rem,1.5svh,2rem))] abreast:right-[5vw] stacked:mt-[1.6svh] stacked:gap-1.5"
        >
          <p className={`${META} text-neutral-500`}>Clients</p>
          <ul className="pointer-events-auto relative z-[6] flex items-center gap-[clamp(0.9rem,2vw,1.75rem)]">
            {CLIENTS.map((c) => (
              <li key={c.id}>
                <Link
                  href={`${item.report.href ?? "/clients/zabraku-media"}#${c.id}`}
                  prefetch={false}
                  aria-label={`${c.name} — on the Zabraku page`}
                  className="block rounded-md opacity-90 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-neutral-900/40"
                >
                  <span className="relative block h-[clamp(2.9rem,9svh,6.5rem)] stacked:h-[clamp(2.4rem,5svh,4rem)]" style={{ aspectRatio: String(c.aspect) }}>
                    <Image src={c.logo} alt="" fill sizes="10rem" className="object-contain" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {/* The sector, the place, the years. */}
          <p className="font-helv text-right text-[0.75rem] leading-snug text-neutral-500 stacked:hidden">
            {item.sector}
            <br />
            {[BASED, item.years].filter(Boolean).join(" · ")}
          </p>
        </div>
        <p className="font-helv text-[0.75rem] leading-snug text-neutral-500 abreast:hidden stacked:col-span-2 stacked:mt-2">
          {[item.sector, BASED, item.years].filter(Boolean).join(" · ")}
        </p>
      </div>
    </section>
  );
}
