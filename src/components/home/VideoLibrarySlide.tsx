"use client";

/**
 * VideoLibrarySlide — AI Video Library, the right side's first slide (owner,
 * 2026-10-26: "First right slide will be for AI video library"). It was a
 * folder of the AI Projects slide (AiSlide) until then.
 *
 * The films come as YouTube links (owner, 2026-10-19: "dont make site heavier
 * i ll upload youtube links"): each stands as its YouTube still and loads the
 * player only when asked — nothing of YouTube's is fetched until then, and the
 * player is the privacy-enhanced one (youtube-nocookie). The names down the
 * left, the one chosen playing in the rest; on a portrait screen the names
 * across the top. Until the links come, the screen says the reel is coming.
 *
 * ADD A FILM: an entry in FILMS — its title, and the id from its link
 * (youtube.com/watch?v=ID or youtu.be/ID).
 *
 * OR ONE OF OUR OWN (owner, 2026-11-30: "I have one ready as "6" in rob.aep
 * folder, rename it as Bank Heist and upload and display"): the film in
 * public/content/videos/ai-films, encoded for the web (H.264, fast start —
 * it plays while it comes down), with a still of its own. Nothing of it is
 * fetched until it is asked for: the still waits until the slide is near,
 * and the film until play is pressed. A vertical film stands at its own shape
 * in the middle of the screen, black either side.
 */

import { useContext, useState } from "react";
import { PixelButton } from "@/components/home/PixelButton";
import { NearContext } from "@/components/home/nearness";
import { typeVoiceClass } from "@/constants/typography";
import { SlideMessage } from "@/components/home/SlideMessage";

const META = `${typeVoiceClass("logic", "meta")} text-[0.62rem] tracking-[0.22em] tall-screen:text-[0.75rem] tall-screen:tracking-[0.1em] phone-side:text-[0.78rem] phone-side:tracking-[0.12em] text-neutral-500`;

type Film = { title: string; note?: string } & ({ youtube: string } | { src: string; poster: string });

const AI_FILMS = "/content/videos/ai-films";
/** The films, in order. A YouTube one: { title, youtube: "ID" }; one of our
 *  own: { title, src, poster }. */
const FILMS: Film[] = [
  // D:/Shrey/AI filmmaking/rob1.aep_AME/6.mp4 — 72 s, 720 × 1280, from 91 MB to 16.8 MB.
  { title: "Bank Heist", src: `${AI_FILMS}/bank-heist.mp4`, poster: `${AI_FILMS}/bank-heist.webp`, note: "AI documentary short · 1 min 12 s" },
];
const keyOf = (f: Film) => ("youtube" in f ? f.youtube : f.src);

export function VideoLibrarySlide() {
  const near = useContext(NearContext);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const film = FILMS[i];
  return (
    <section aria-label="AI Video Library" data-side="creative" className="absolute inset-0 overflow-hidden">
      <div className="slide-frame phone-top absolute inset-0 flex flex-col">
        <div className="menu-clear mb-3 shrink-0 phone-side:mb-2 phone-side:pr-[9rem] [@media(max-height:31.25rem)]:sr-only">
          <p className={META}>AI Design · 01 / 04</p>
          {/* A phone held sideways: the two on one line, for the film's height. */}
          <div className="phone-side:flex phone-side:items-baseline phone-side:gap-5">
            <h2 className="face-creative mt-1.5 text-[clamp(1.6rem,3.6vw,3.4rem)] font-bold leading-none text-neutral-900">AI Video Library</h2>
            <SlideMessage id="ai-video-library" className="mt-2 phone-up:-mr-14" />
          </div>
        </div>
        <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-3 overflow-hidden rounded-2xl bg-white p-3 phone-up:gap-2 phone-up:p-2 phone-side:!p-2.5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)] ring-1 ring-neutral-900/[0.08] sm:p-5 landscape:grid-cols-[minmax(7rem,18%)_minmax(0,1fr)] landscape:grid-rows-1 landscape:gap-5">
          <div className="flex min-h-0 flex-wrap content-start gap-1.5 border-b border-neutral-900/10 pb-3 phone-up:pb-2 landscape:flex-col landscape:flex-nowrap landscape:border-b-0 landscape:border-r landscape:pb-0 landscape:pr-3">
            <p className={`${META} w-full portrait:sr-only`}>Films</p>
            {FILMS.length === 0 ? (
              <p className="font-helv text-[0.78rem] leading-snug text-neutral-500">Coming soon.</p>
            ) : (
              FILMS.map((f, k) => (
                <button
                  key={keyOf(f)}
                  type="button"
                  onClick={() => {
                    setI(k);
                    setPlaying(null);
                  }}
                  aria-current={k === i ? "true" : undefined}
                  className={`truncate rounded-full px-3 py-1.5 text-left text-[0.8rem] outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/40 ${
                    k === i ? "bg-neutral-900 text-white" : "text-neutral-800 hover:bg-neutral-900/5"
                  }`}
                >
                  <span className="face-creative font-bold">{f.title}</span>
                </button>
              ))
            )}
          </div>
          <div className="relative min-h-0 overflow-hidden rounded-xl bg-neutral-950">
            {film ? (
              playing === keyOf(film) ? (
                "youtube" in film ? (
                  <iframe
                    key={film.youtube}
                    src={`https://www.youtube-nocookie.com/embed/${film.youtube}?autoplay=1&rel=0&modestbranding=1`}
                    title={film.title}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                  />
                ) : (
                  <video
                    key={film.src}
                    src={film.src}
                    poster={film.poster}
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    aria-label={film.title}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                )
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(keyOf(film))}
                  aria-label={`Play ${film.title}`}
                  className="group absolute inset-0 grid place-items-center outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
                >
                  {"youtube" in film ? (
                    // eslint-disable-next-line @next/next/no-img-element -- YouTube's own still, only once there is a film
                    <img src={`https://i.ytimg.com/vi/${film.youtube}/hqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
                  ) : (
                    near && (
                      // eslint-disable-next-line @next/next/no-img-element -- the film's own still (25 KB), only once the slide is near
                      <img src={film.poster} alt="" className="absolute inset-0 h-full w-full object-contain opacity-90 transition-opacity group-hover:opacity-100" />
                    )
                  )}
                  {/* Above the middle: the poster's title begins there. */}
                  <span className="relative -top-[15%] grid size-16 place-items-center rounded-full bg-white/90 text-neutral-950 shadow-lg transition-transform group-hover:scale-105">
                    <span aria-hidden className="ml-1 text-xl">▶</span>
                  </span>
                  {film.note && <span className="font-helv absolute bottom-3 left-4 right-4 text-xs text-white/80 [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]">{film.note}</span>}
                </button>
              )
            ) : (
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <div>
                  <p className="face-creative text-[clamp(1.4rem,3vw,2.6rem)] font-bold leading-none text-white">Coming soon.</p>
                  <p className="font-helv mt-2 text-xs text-white/55">Films and motion made with AI. The reel is on its way.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="slide-corner-left absolute z-10">
        <PixelButton side="creative">Full Library — Coming Soon</PixelButton>
      </div>
    </section>
  );
}
