/**
 * SlideMessage — a slide's bold line of three to five words (owner,
 * 2026-12-27; the words are in constants/slideMessages.ts), in the face of the
 * first slide's headline: Helvetica, extra bold, set tight. Black on the
 * white slides, white on the dark ones (`light`); its `accent` in the site's
 * paint (.hero-headline-paint), or in `accentColor` where the ground is dark
 * and the paint's deeper colours would sink.
 */

import { SLIDE_MESSAGES, type SlideMessageId } from "@/constants/slideMessages";

/** The size on most slides. */
const SIZE = "text-[clamp(1.35rem,2.1vw,2.2rem)] phone-side:text-[1.55rem]";

export function SlideMessage({
  id,
  light = false,
  accentColor,
  size = SIZE,
  className = "",
}: {
  id: SlideMessageId;
  light?: boolean;
  accentColor?: string;
  /** Takes the place of the usual size. */
  size?: string;
  className?: string;
}) {
  const { lead, accent }: { lead: string; accent?: string } = SLIDE_MESSAGES[id];
  return (
    <p data-slide-message={id} className={`font-helv font-extrabold leading-[1.05] tracking-[-0.03em] [text-wrap:balance] ${light ? "text-white" : "text-neutral-950"} ${size} ${className}`}>
      {/* With an accent, a narrow column breaks between the two. */}
      {accent ? <span className="inline-block">{lead}</span> : lead}
      {accent && (
        <>
          {" "}
          <span className={`inline-block whitespace-nowrap ${accentColor ? "" : "hero-headline-paint"}`} style={accentColor ? { color: accentColor } : undefined}>
            {accent}
          </span>
        </>
      )}
    </p>
  );
}
