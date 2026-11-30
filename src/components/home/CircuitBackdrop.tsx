"use client";

/**
 * CircuitBackdrop — a faint circuit-board film behind the homepage.
 *
 * A fixed, full-viewport layer sitting behind everything on the page at 20%
 * opacity over the gallery wall, so the brain and panels read against a quiet
 * animated tech field rather than flat paper. Decorative and pointer-inert;
 * under reduced motion it holds on its poster frame instead of playing.
 *
 * ⚠ IT WAITS, AND IT PAUSES (speed fix 3, 2026-10-13). It autoplayed with
 * `preload="auto"`, so its 1.8MB downloaded alongside the first screen's
 * photo, and every copy kept playing wherever it was — the landing's behind
 * the rooms, so two at once in the logic column. Now the poster frame (the
 * film's own first frame) stands until the first screen is up (nearness),
 * the film then plays while its copy is on screen, and it pauses off screen. At 8% behind
 * a fade, the difference cannot be seen.
 */

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useInViewport } from "@/hooks/useInViewport";
import { useFirstScreenUp } from "@/components/home/nearness";

/** OFF since 2026-11-30 (owner: "lets remove the white video with sparks
 *  flowing from the bg, dont forget rather keep it, we can revert back"): the
 *  backdrop is the plain white wall, and neither the film nor its poster is
 *  fetched. It was also the phone's largest paint (Lighthouse: its 8%-faded
 *  poster, 6 s on a mid phone). Everything is kept — the film and poster in
 *  public/videos, the code below; set this to true to bring it back. */
const CIRCUIT_FILM = false;

export function CircuitBackdrop({ active = true }: { active?: boolean } = {}) {
  if (!CIRCUIT_FILM) return <div aria-hidden className="pointer-events-none absolute inset-0 z-0 bg-white" />;
  return <CircuitFilm active={active} />;
}

function CircuitFilm({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const { ref, inView } = useInViewport<HTMLDivElement>({ initial: false });
  const firstScreenUp = useFirstScreenUp();

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduceMotion || !firstScreenUp || !inView || !active) {
      v.pause();
      return;
    }
    v.preload = "auto";
    v.play().catch(() => {});
  }, [reduceMotion, firstScreenUp, inView, active]);

  // The footage has a bright chip "patch" that pulses dead-centre — right where
  // the brain sits. An inverted radial mask fades the centre out, so the patch
  // and its soft boundary hide behind the brain while the circuit texture keeps
  // to the edges.
  const holeMask =
    "radial-gradient(58% 52% at 50% 43%, transparent 0%, transparent 46%, #000 82%)";

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-0 bg-white">
      <video
        ref={videoRef}
        className="h-full w-full object-cover opacity-[0.08]"
        style={{ maskImage: holeMask, WebkitMaskImage: holeMask }}
        muted
        loop
        playsInline
        preload="none"
        poster="/videos/circuit-bg-poster.jpg"
      >
        <source src="/videos/circuit-bg.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
