"use client";

/**
 * AboutFacts — the "about me" rotator (Phase L1). ONE section since 2026-10-03:
 * the owner asked for Chess, Education, Part-time and Hobbies together at the
 * landing's bottom right (HeroStage, `align="right"`, from `lg`). Below `lg`
 * that corner belongs to the brain's lines and the scroll cue, so the footer
 * carries it there instead. (Until that day it was two blocks — this one and
 * HobbiesRotator — in the lower corners, and briefly the footer.)
 *
 * Four facts, one at a time, each holding ~15s before the next fades in, looped:
 *   Chess     — highest Rapid rating, as the number and nothing else.
 *   Education — the degrees.
 *   Part-time — a small list whose words cycle one by one.
 *   Hobbies   — the same, each word with its own mark (HobbyWords).
 * (Tools was a fifth until the footer's logo row took its place.)
 *
 * Reduced motion holds the first fact.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import { leanSrc } from "@/constants/leanPngs";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/constants/motion";
import { EducationMark, PartTimeMark } from "@/components/home/HomeMarks";
import { HobbyWords } from "@/components/home/HobbiesRotator";

export const FACT_MS = 15000;
export const WORD_MS = 1400;

/** Part-time roles — words arrive one at a time, hold, and hand off. Extendable. */
export const PART_TIME = ["Reader", "Writer", "Researcher", "Birder", "Gamer"];

/** The degrees — without the colleges (owner, 2026-10-13). */
export const EDUCATION = ["B.Tech. (IT)", "M.Des. (Visual Comm.)"] as const;

/** The highest Rapid rating. */
export const CHESS_RATING = "1563";

function PartTimeWords() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => v + 1), WORD_MS);
    return () => window.clearInterval(id);
  }, []);
  const word = PART_TIME[i % PART_TIME.length];
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={word}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        // ⚠ `font-graff` matters here. This span carried no font class, so it
        // inherited the document's default sans while Tools and Education
        // beside it ran Juturu — and once the Hobbies rotator opposite was
        // unified onto Juturu too, this was the last thing on the stage still
        // speaking in the system face. `truncate` holds it to one line.
        className="font-graff block truncate text-[19px] leading-[1.4] text-neutral-500"
      >
        {word}
      </motion.span>
    </AnimatePresence>
  );
}

/** Juturu carries this corner now — extra-bold for the heading, regular for
 *  everything under it. The face is a variable 100–900, so 800 and 400 both
 *  come off the one file. The education entry runs long, so the body steps down
 *  from 19px to keep two full lines inside the column. */
const BODY = "font-graff text-[15px] font-normal leading-[1.45] text-neutral-500";

/** The chess mark — the owner's own board icon, replacing the knight that was
 *  drawn inline here. That knight existed only because the reference supplied
 *  at the time was a watermarked stock comp; with real artwork on disk there is
 *  nothing left to work around. Black art on transparency, so it reads on this
 *  corner's light ground without a plate.
 *
 *  ⚠ Stepped down from `size-9` (36px) to `size-6` (24px) on 2026-08-16, when
 *  every other item gained a mark: 36px was tuned to pair with the 34px rating
 *  number alone, and left alone it would have been half again the size of the
 *  ten marks beside it. This is the only real artwork in either corner — the
 *  rest are drawn (HomeMarks). */
function ChessMark() {
  return (
    <span className="relative block size-6 shrink-0">
      <Image
        src={leanSrc("/content/icons/chess.png")}
        alt=""
        fill
        sizes="24px"
        className="object-contain"
      />
    </span>
  );
}

const FACTS: {
  key: string;
  heading: string;
  mark: React.ReactNode;
  body: React.ReactNode;
}[] = [
  {
    key: "chess",
    heading: "Chess",
    mark: <ChessMark />,
    body: (
      <p className="text-[34px] font-bold leading-none tracking-tight text-neutral-800">
        {CHESS_RATING}
      </p>
    ),
  },
  // ⚠ The Tools fact left the rotation on 2026-10-02: this band moved into the
  // footer directly above the Tools logo row (ToolLogos), and cycling the same
  // nine marks a few pixels above themselves only repeated them.
  {
    key: "education",
    heading: "Education",
    mark: <EducationMark />,
    // ⚠ Shortened 2026-08-16 to hold the two-line cap. It used to carry both
    // degrees in full — "Jaypee University of Information Technology (JUIT),
    // Waknaghat, Solan, H.P." and "UID, Karnavati University, Ahmedabad,
    // Gujarat" — because "B.Tech · M.Des" said nothing about where or in what.
    // Each of those wrapped to two lines on its own, so the fact ran to four.
    // The institution and the field survive, which was the point of writing
    // them out; the town and state are what went. One `truncate`d line per
    // degree is a hard two-line guarantee, not a hope about string lengths.
    // ⚠ The colleges came off on 2026-10-13 (owner: "remove college names
    // from Education") — the degrees alone. They were "— JUIT, Waknaghat" and
    // "— UID, Karnavati".
    body: (
      <div className={BODY}>
        <p className="truncate">{EDUCATION[0]}</p>
        <p className="mt-1.5 truncate">{EDUCATION[1]}</p>
      </div>
    ),
  },
  {
    key: "parttime",
    heading: "Part-time",
    mark: <PartTimeMark />,
    body: <PartTimeWords />,
  },
];

export function AboutFacts({ align = "left" }: { align?: "left" | "right" | "center" }) {
  const reduceMotion = useReducedMotion();
  const right = align === "right";
  const center = align === "center";
  // Hobbies changes its mark with every word, so it brings its own row
  // (HobbyWords) rather than a fixed mark.
  const facts = [
    ...FACTS,
    { key: "hobbies", heading: "Hobbies", mark: null, body: <HobbyWords align={align} /> },
  ];
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setI((v) => v + 1), FACT_MS);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  const fact = facts[i % facts.length];

  return (
    <div className={`w-full max-w-[28rem] ${right ? "text-right" : center ? "text-center" : ""}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={fact.key}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <h3 className="font-graff text-[34px] font-extrabold leading-tight tracking-[-0.01em] text-neutral-800">
            {fact.heading}
          </h3>
          {/* Mark then body, the same row shape the right corner uses — except
              mirrored, since this column reads left-to-right. `min-w-0` so the
              body's `truncate` has a width to truncate against; without it the
              flex child sizes to its content and never clips. */}
          {/* Right- or centre-aligned, the body loses `flex-1` so the row
              packs to that edge (or the middle) with the mark beside the text,
              not stranded at the far left of the column. */}
          <div className={`mt-1 flex items-center gap-2.5 ${right ? "justify-end" : center ? "justify-center" : ""}`}>
            {fact.mark}
            <div className={right || center ? "min-w-0" : "min-w-0 flex-1"}>{fact.body}</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
