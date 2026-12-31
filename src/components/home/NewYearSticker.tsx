"use client";

/**
 * NewYearSticker — "Happy New Year 2027" in the first slide's bottom left
 * corner (owner, 2026-12-31: "add a happy new year sticker on bottom left
 * corner on main page"), until 7 January with the snow (constants/festive).
 *
 * In the page's own terms (owner, the same day: "the sticker should match the
 * website theme"): the words in Digibra, the name's face; the year in the
 * band's squares, black then rainbow, as the headline under the photo; on the
 * buttons' white with their black line. One small SVG
 * (scripts/make-new-year-sticker.cjs), fetched only while it is up.
 *
 * It stands on the band as the PORTFOLIO mark does, under About me's own left
 * edge; on a phone it is as wide as the corner beside the mark allows. It is
 * stuck on once the photo is there, and tips under the mouse.
 */

import Image from "next/image";
import { NEW_YEAR_ON } from "@/constants/festive";
import { useFestive } from "@/hooks/useFestive";

export function NewYearSticker() {
  const festive = useFestive();
  if (!festive || !NEW_YEAR_ON) return null;
  return (
    <div
      data-new-year
      className="absolute bottom-[calc(7%+14px)] left-8 w-[clamp(6.5rem,11vw,10.5rem)] lg:left-[8vw] phone-up:bottom-[calc(7%+8px)] phone-up:left-2 phone-up:w-[clamp(4rem,calc(50vw-7rem),6rem)] phone-side:bottom-[calc(7%+6px)] phone-side:left-3 phone-side:w-[5.75rem]"
    >
      <Image
        src="/content/festive/new-year-2027.svg"
        alt="Happy New Year 2027"
        width={650}
        height={522}
        unoptimized
        draggable={false}
        className="new-year-sticker pointer-events-auto h-auto w-full select-none"
      />
    </div>
  );
}
