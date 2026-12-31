/**
 * The bold line on every slide of the home page from Tata IIS onwards (owner,
 * 2026-12-27: "All slide should have a 3-5 words heading the bold text message
 * about the project or design style, on main page from tata onwards") — the
 * first slide's own bold headline is SITE.headline.
 *
 * Three to five words each. `lead` is set in black (white on a dark slide);
 * `accent`, on the AI Design side, in the site's paint, as the first slide's
 * second half is. ⚠ Every line rests on what the site already says of the
 * work (constants/showcase.ts, the slides): nothing is claimed here that is
 * not there. Edit a line here and its slide follows.
 */
export const SLIDE_MESSAGES = {
  /** The owner's pick of ten (2026-12-31). Until then "One grid. 180+
   *  artifacts." — the count is still on the project page. */
  "tata-iis": { lead: "Designing India’s skill story." },
  /** The mark is a mycelial monogram; the company works in mushrooms. */
  "azoth-biotech": { lead: "Identity grown from mycelium." },
  /** ABS sells to shops, not to shoppers: its posts were made for retailers
   *  (owner, 2026-12-28). Until then "Three brands built from scratch." */
  abs: { lead: "B2B ads that sell." },
  /** "Formats built for the feed." */
  newsmobile: { lead: "News designed for the feed." },
  "ai-video-library": { lead: "Cinematic stories,", accent: "made with AI." },
  "ai-agents-apps": { lead: "AI that", accent: "works for me." },
  /** "By hand, away from the screen." */
  "arts-crafts": { lead: "Made by hand,", accent: "not prompts." },
  /** "An ongoing personal series on what we've lost." */
  "the-extincts-project": { lead: "Remembering", accent: "what we’ve lost." },
  "all-projects": { lead: "One designer, many voices." },
  /** The owner's own line (2026-12-28), set as a poster around the robot by
   *  the slide itself (ZabrakuSlide): `big` right across, the rest at the
   *  robot's two sides. The studio's 2021 portfolio: "Zabraku — universal
   *  slang for awesome". Until then "A wordmark built to move." */
  zabraku: { big: "Awesome", before: "has a", after: "new name" },
} as const satisfies Record<string, { lead: string; accent?: string } | { big: string; before: string; after: string }>;

export type SlideMessageId = Exclude<keyof typeof SLIDE_MESSAGES, "zabraku">;
