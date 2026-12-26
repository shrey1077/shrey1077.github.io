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
 * Where the words on the left run over the robot — a portrait screen; on a
 * landscape one they stand clear of it — they turn light (owner: "when grey
 * text overlaps with robot it should become white in affected area"): drawn
 * white in `difference` blending, at an opacity that comes out the usual grey
 * on white and near white over the robot's dark body. That blending needs the
 * slide's own white under it, so on a portrait screen this one slide is plain
 * white, without the drifting field behind.
 * ⚠ NO LONGER OVER THE ROBOT since 2026-12-02 (owner: "make the composition
 * of each slide perfect for mobile viewing, no overlaps"): held upright, the
 * robot stands in the room UNDER the words (their foot measured, as
 * --zb-words-end), and the clients stand beside the way in rather than
 * under it, so the robot keeps a good size. The light-over-dark blending is
 * kept, with nothing left to cross.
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
 * Once the robot is drawing, a faint
 * "← Drag here to interact →" runs along the box: over the head on a
 * landscape screen, under the feet on a portrait one (the words stand by the
 * head there, and the "Built with Spline" badge at the foot).
 *
 * Everything on the slide stands on one plate between the field of falling
 * nodes and the slide's own things (owner, 2026-10-18: "for better
 * visiblity"): since 2026-10-19 white at 80%, two corners square and two
 * round, its double rim in the logo's yellow within its black (BrandPlate).
 * Under the logo: where the studio is, and the years (owner, 2026-10-18);
 * then the company in a paragraph (owner, 2026-10-20 — COMPANY_ABOUT).
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { MotionValue } from "framer-motion";
import { RoomImage as Image } from "@/components/home/nearness";
import { SplineScene, preloadSpline } from "@/components/client/SplineScene";
import { PixelButton } from "@/components/home/PixelButton";
import { BrandPlate, PLATE_ART_RIGHT, PLATE_INSET } from "@/components/home/BrandPlate";
import { useQuietStart } from "@/components/home/quietStart";
import { COMPANY_ABOUT } from "@/constants/companyAbout";
import type { Showcase } from "@/constants/showcase";
import { typeVoiceClass } from "@/constants/typography";
import { SlideMessage } from "@/components/home/SlideMessage";

const META = `${typeVoiceClass("logic", "meta")} text-[0.58rem] tracking-[0.28em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em]`;
/** The clients named under the button; ids are their sections' anchors on
 *  the Zabraku page (clientExperiences). */
const CLIENTS = [
  { id: "casa-playa", name: "Casa Playa", logo: "/content/clients/zabraku-media/clients/casa-playa-grey.png", aspect: 480 / 449 },
  { id: "rkb-entertainment", name: "RKB Entertainment", logo: "/content/clients/zabraku-media/clients/rkb-grey.png", aspect: 346 / 900 },
] as const;
/** The logo's two colours (read off zabraku-logo.png): the yellow of its
 *  "RA", the black of the rest. */
const YELLOW = "#ffdb3b";
const INK = "#262626";
/** Where the studio is (owner, 2026-10-18: "Zabraku is based in Malviya
 *  Nagar, New Delhi"). */
const BASED = "Malviya Nagar, New Delhi";
/** The robot — the template author's scene; see SplineScene. */
/** The robot's box keeping the wheel and the finger to itself — off since
 *  2026-12-02 (see the head); true brings it back. */
const OWN_SCROLL = false;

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

  // Held upright, the robot stands under the words: their foot, on the
  // slide, as --zb-words-end (as NewsMobile places its globe).
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sec = sectionRef.current;
    const words = wordsRef.current;
    if (!sec || !words) return;
    const place = () => {
      // The last of the words' own boxes — the column itself is the slide's
      // full height.
      const last = words.lastElementChild as HTMLElement | null;
      const top = sec.getBoundingClientRect().top;
      const end = last ? last.getBoundingClientRect().bottom - top : words.offsetHeight;
      sec.style.setProperty("--zb-words-end", `${Math.round(end)}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(sec);
    ro.observe(words);
    // Each of the words' boxes too: the column keeps its size as a logo or a
    // font comes in and the words grow.
    for (const c of Array.from(words.children)) ro.observe(c);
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
    // ⚠ White under everything on a portrait screen: a slide is a layer of
    // its own, so the words' `difference` blending (below) can only meet what
    // is IN the slide — without this it met nothing, and white words on the
    // page's white came out invisible.
    <section ref={sectionRef} aria-label={item.name} data-side="logic" className="absolute inset-0 overflow-hidden portrait:bg-white">
      <h2 className="sr-only">{item.name}</h2>
      {/* The plate under it all, clear of the sections button above and the
          band below: the logo's yellow within its black. */}
      <BrandPlate inner={YELLOW} outer={INK} />
      {/* The robot: the right side, 75% of the screen's height, centred; on a
          portrait screen the lower part, under the words. */}
      <div
        ref={boxRef}
        data-own-scroll={OWN_SCROLL || undefined}
        className={`absolute top-1/2 h-[75svh] w-[min(62vw,75svh)] -translate-y-1/2 touch-none phone-side:h-[77svh] ${PLATE_ART_RIGHT} portrait:bottom-[calc(7svh+3.5rem)] portrait:top-[calc(var(--zb-words-end,48svh)+0.75rem)] portrait:h-auto portrait:w-[80vw] portrait:translate-y-0 phone-up:right-[1.1rem] phone-up:w-[calc(100vw-2.2rem)] phone-up:top-[calc(var(--zb-words-end,48svh)+0.35rem)]`}
      >
        {on && (
          <SplineScene
            url={SCENE}
            keep
            offsetX="0%"
            scale={1.12}
            opacity={0.85}
            filter="grayscale(1) brightness(1.55) contrast(0.85)"
            onReady={() => setReady(true)}
          />
        )}
        {live && !ready && (
          <p
            aria-live="polite"
            className="font-graff pointer-events-none absolute inset-0 grid place-items-center text-center text-[clamp(0.7rem,1.2vw,0.95rem)] uppercase tracking-[0.24em] text-neutral-500"
          >
            <span className="animate-pulse">Sending Robot from future…</span>
          </p>
        )}
        {ready && (
          <p
            aria-hidden
            className="font-graff pointer-events-none absolute inset-x-[11%] top-[2%] flex items-center justify-between gap-3 text-[clamp(0.56rem,0.85vw,0.72rem)] uppercase leading-none tracking-[0.24em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.12em] phone-side:whitespace-nowrap phone-side:text-[0.75rem] phone-side:tracking-[0.12em] phone-side:!left-[-8%] phone-side:!right-[36%] text-neutral-400/80 portrait:inset-x-0 portrait:top-full portrait:mt-1.5 portrait:px-[2%] [@media(min-aspect-ratio:19/10)]:inset-x-[16%] [@media(min-aspect-ratio:19/10)]:top-[5%]"
          >
            <span className="text-[1.6em] tracking-normal">←</span>
            <span>Drag here to interact</span>
            <span className="text-[1.6em] tracking-normal">→</span>
          </p>
        )}
      </div>
      {/* Zabraku, and the way in, on the left. ⚠ No transform and no
          z-index on this box: either would make it a layer of its own, and
          the words' `difference` blending would then meet only the empty box,
          never the robot. Centred by flex instead; above the robot by order. */}
      {/* Centred a little high, and closer set on a short screen: the
          clients at its foot must clear the plate's round lower-left corner.
          On a desktop screen (xl) an inch further in from the plate's edge
          (owner, 2026-10-26: "move all this a bit more like an inch for the
          desktop 16:9 22 inch screen" — ~96px at 1920). */}
      <div ref={wordsRef} className={`pointer-events-none absolute inset-y-0 ${PLATE_INSET} flex flex-col xl:left-[10vw] items-start justify-center gap-4 landscape:pb-[min(6svh,3rem)] phone-side:!gap-2.5 portrait:justify-start portrait:gap-3 portrait:pt-[calc(max(2vh,0.75rem)+var(--strip-h)+1.4rem)] phone-up:gap-2.5 phone-up:pt-[1.75rem] short-phone:gap-2 short-phone:pt-[1.35rem] [@media(max-height:45rem)]:gap-3`}>
        <p className={`${META} text-neutral-500 portrait:text-white/70 portrait:mix-blend-difference`}>{item.sector}</p>
        <span className="relative block aspect-[4/1] w-[min(36vw,26rem,55svh)] portrait:w-[58vw]">
          <Image src={item.mark ?? ""} alt="Zabraku" fill sizes="(orientation: portrait) 58vw, 36vw" className="object-contain object-left" />
        </span>
        <SlideMessage id="zabraku" className="portrait:text-white portrait:mix-blend-difference" />
        <p className="font-helv -mt-1 text-[0.86rem] leading-snug text-neutral-700 portrait:text-white/[0.72] portrait:mix-blend-difference">
          <span className="font-bold">{BASED}</span>
          {item.years && (
            <>
              <span aria-hidden className="px-2 text-neutral-400 portrait:text-inherit">
                ·
              </span>
              {item.years}
            </>
          )}
        </p>
        <p className="font-helv max-w-[min(30rem,34vw)] text-[0.86rem] xl:max-w-[min(36rem,40vw)] phone-side:!max-w-[46vw] leading-snug text-neutral-600 portrait:max-w-[calc(100vw-4.5rem)] portrait:text-white/[0.66] portrait:mix-blend-difference">
          {COMPANY_ABOUT.zabraku}
        </p>
        {/* The way in, and the clients — under it on a wide screen, beside it
            held upright (2026-12-02), so the robot under them keeps its size. */}
        <div className="flex flex-col items-start gap-4 phone-side:flex-row phone-side:items-end phone-side:!gap-6 portrait:flex-row portrait:items-end portrait:gap-5 [@media(max-height:45rem)]:gap-3">
        <span className="pointer-events-auto">
          <PixelButton side="logic" href={item.report.href}>
            {item.report.label} <span aria-hidden>→</span>
          </PixelButton>
        </span>
        {/* The clients, under the button (owner, 2026-10-17: "include
            Clients: Casa Playa and RKB dark grey logos"): the two marks in
            one dark grey (scripts/prepare-zabraku-clients.mjs), each a way to
            its section on the Zabraku page. On a portrait screen they sit
            over the robot, so they go light with the words. */}
        <div className="pointer-events-auto mt-[clamp(0.25rem,2vh,1.25rem)] flex flex-col gap-2 portrait:mt-0 portrait:gap-1.5 [@media(max-height:31.25rem)]:mt-0 [@media(max-height:31.25rem)]:gap-1">
          <p className={`${META} text-neutral-500 portrait:text-white/70 portrait:mix-blend-difference`}>Clients</p>
          <ul className="flex items-center gap-[clamp(1rem,2.5vw,1.75rem)]">
            {CLIENTS.map((c) => (
              <li key={c.id}>
                <Link
                  href={`${item.report.href ?? "/clients/zabraku-media"}#${c.id}`}
                  prefetch={false}
                  aria-label={`${c.name} — on the Zabraku page`}
                  className="block rounded-md opacity-90 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-neutral-900/40 portrait:invert portrait:mix-blend-difference"
                >
                  <span
                    className="relative block h-[clamp(2.75rem,8vh,4.5rem)] portrait:h-[clamp(2.25rem,5svh,3.25rem)] [@media(max-height:31.25rem)]:h-9"
                    style={{ aspectRatio: String(c.aspect) }}
                  >
                    <Image src={c.logo} alt="" fill sizes="10rem" className="object-contain" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
    </section>
  );
}
