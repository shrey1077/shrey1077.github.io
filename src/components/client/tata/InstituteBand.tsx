/**
 * InstituteBand — band 01 of the Tata page: who the institute is, its two
 * campuses side by side, each with its own film and photographs.
 *
 * It stood inline in TataExperience until 2026-12-02, and came out here
 * unchanged when the home page's Tata slide began showing the page's bands as
 * tabs (TataTabs; owner: "each section (01-08) of the full project page will
 * come as a tab"). `walls`: the campus films — the Tata page's own, or the
 * home page's stand-ins fetched when the tab is shown (walls.ts).
 *
 * ⚠ NOT a <Band>. Every other band is a head beside one piece of evidence;
 * this one is a head ABOVE two equal columns, because the owner asked on
 * 2026-09-26 for both campuses to introduce themselves side by side and
 * neither is the other's subordinate. The photographs are the client's own
 * buildings, supplied by the owner — Lab 1 at Ahmedabad, the Chunabhatti
 * frontage at Mumbai.
 *
 * Server Component; CampusTheme brings its own client boundary.
 */

import Image from "next/image";
import { CAMPUS_INK_AREA, inkBox } from "@/constants/tataExperience";
import { onTataPage } from "@/constants/tataCull";
import { TATA_CAMPUS_PROFILES, TATA_WHO, TATA_WHO_ART } from "@/constants/tataStory";
import type { TataWalls } from "@/components/client/tata/walls";

/** Every band shares one inset, so the numbers line up down the page. */
const SHELL = "mx-auto w-full max-w-7xl px-6 sm:px-10";
/** The small letterspaced caps the comp sets every label in. */
const KICKER = "tata-body text-[0.6rem] uppercase tracking-[0.2em] text-neutral-500";

/** The words set small down the right edge of a band. Desktop only: they are
 *  atmosphere, and on a phone they would be four more lines to scroll past. */
const Rail = ({ words }: { words: readonly string[] }) => (
  <p aria-hidden className={`${KICKER} hidden self-start leading-[2.2] xl:block`}>
    {words.map((w) => (
      <span key={w} className="block">
        {w}
      </span>
    ))}
  </p>
);

export function InstituteBand({ walls: { Theme } }: { walls: TataWalls }) {
  return (
    <section className="border-t border-neutral-200/70 bg-white/55">
      <div
        className={`${SHELL} grid grid-cols-1 items-start gap-y-8 pt-14 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-10 lg:pt-20`}
      >
        <p aria-hidden className="tata-display text-[clamp(2.6rem,5.5vw,4.5rem)] leading-[0.85] text-neutral-300">
          {TATA_WHO.number}
        </p>
        <div className="max-w-2xl">
          <span className={KICKER}>{TATA_WHO.kicker}</span>
          <h2 className="tata-display mt-4 text-[clamp(1.55rem,2.7vw,2.25rem)] leading-[1.12] text-neutral-900">
            {TATA_WHO.headline.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="tata-body mt-5 max-w-xl text-[0.9rem] leading-relaxed text-neutral-700">
            {TATA_WHO.body}
          </p>
        </div>
        {TATA_WHO.rail ? <Rail words={TATA_WHO.rail} /> : <span aria-hidden />}
      </div>

      <div className={`${SHELL} grid grid-cols-1 gap-10 pb-4 pt-8 md:grid-cols-2 md:gap-10 lg:pb-6 lg:pt-6`}>
        {TATA_CAMPUS_PROFILES.map((campus) => (
          <article key={campus.label}>
            {/* Each column runs its own film, then its own photographs.
                Ahmedabad has three, Mumbai one — see
                TATA_CAMPUS_PROFILES. CampusTheme handles both, and the
                box is the same either way. */}
            <Theme film={campus.film} photos={campus.photos} sizes="(max-width: 768px) 92vw, 45vw" />

            {/* The campus mark, sized so the two cover the same ink —
                see `inkBox`. The outer box is a fixed height for both;
                Mumbai's inner box overflows it with transparent padding,
                which is what makes the two marks weigh the same without a
                second copy of the file on disk. */}
            <span className="mt-6 flex h-14 w-full items-center justify-start">
              <span
                className="relative block"
                style={{
                  height: `${inkBox(campus.ink, CAMPUS_INK_AREA).height}px`,
                  width: `${inkBox(campus.ink, CAMPUS_INK_AREA).width}px`,
                }}
              >
                <Image src={campus.logo} alt={`${campus.label} logo`} fill sizes="180px" className="object-contain object-left" />
              </span>
            </span>

            <p className="tata-body mt-4 text-[0.88rem] leading-relaxed text-neutral-700">{campus.text}</p>
          </article>
        ))}
      </div>

      {/* The band's close: the owner's industrial artwork, edge to
          edge (2026-10-03). Decorative. Its foot fades out, so it
          dissolves into band 02 rather than ending on a hard edge.
          Off the page since the owner's cull (2026-10-17,
          constants/tataCull.ts) — kept here, shown if it comes back. */}
      {onTataPage(TATA_WHO_ART.src) && (
        <div
          aria-hidden
          className="pointer-events-none relative w-full"
          style={{
            aspectRatio: `${TATA_WHO_ART.w} / ${TATA_WHO_ART.h}`,
            maskImage: "linear-gradient(to bottom, #000 78%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, #000 78%, transparent 100%)",
          }}
        >
          <Image src={TATA_WHO_ART.src} alt="" fill sizes="100vw" className="object-cover" />
        </div>
      )}
    </section>
  );
}
